"use strict";
require("dotenv").config();
require("./utils/media/deleteMediaTimer");
require("./helpers/passport-helper");

// package
const express = require("express");
const device = require("express-device");
const helmet = require("helmet");
const path = require("path");
const bodyParser = require("body-parser");
const passport = require("passport");
const cors = require("cors");
const crypto = require("crypto");
const ip = require("ip");
const session = require("express-session");
const morgan = require("morgan");
const fs = require("fs");

// path
const messageConstants = require("./constants/message-constant");
const setupPath = require("./configs/setup");
const { Sequelize } = require("./models");
const logger = require("./configs/logger");
const { apiRateLimiter } = require("./utils/loginRateLimit");

// websocket
const { initWebSocket } = require("./websocket");
const { sendNotification } = require("./helpers/send-notification");
const { authenticate } = require("passport");
const { authentication } = require("./middlewares/auth-middleware");

const morganFormat = ":method :url :status :response-time ms";
const baseUrl = "";

const app = express();
const server = require("http").createServer(app);

// Allowed frontend origins
const allowedOrigins = [
  "https://bato.yourshousing.com",
  "https://bato-foundation.vercel.app",
  "http://localhost:2004",
];

// General CORS configuration
app.use(
  cors({
    origin: function (origin, callback) {
      // Allow requests without an origin (curl, mobile apps, etc.)
      if (
        !origin ||
        allowedOrigins.includes(origin) ||
        /^http:\/\/localhost:\d+$/.test(origin)
      ) {
        return callback(null, true);
      }

      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
  }),
);

// Helmet configuration
// Allow images and other static resources to load cross-origin.
app.use(
  helmet({
    crossOriginResourcePolicy: {
      policy: "cross-origin",
    },
  }),
);

// Serve resources from the resources folder
app.use(
  "/resources",
  cors({
    origin: function (origin, callback) {
      if (
        !origin ||
        allowedOrigins.includes(origin) ||
        /^http:\/\/localhost:\d+$/.test(origin)
      ) {
        return callback(null, true);
      }

      return callback(new Error("Not allowed by CORS"));
    },
    credentials: false,
    methods: ["GET", "OPTIONS"],
    allowedHeaders: ["Content-Type"],
  }),
  express.static(path.join(__dirname, "resources")),
);

app.use(
  morgan(morganFormat, {
    stream: {
      write: (message) => {
        const logObject = {
          method: message.split(" ")[0],
          url: message.split(" ")[1],
          status: message.split(" ")[2],
          responseTime: message.split(" ")[3],
        };

        logger.info(JSON.stringify(logObject));
      },
    },
  }),
);

app.set("trust proxy", 1);

app.use((req, res, next) => {
  const userAgent = req.headers["user-agent"] || "";
  const acceptLanguage = req.headers["accept-language"] || "";
  const connection = req.headers["connection"] || "";
  const ipAddress =
    req.headers["x-forwarded-for"] || req.connection.remoteAddress || "";

  const fingerprint = crypto
    .createHash("sha256")
    .update(userAgent + acceptLanguage + connection + ipAddress)
    .digest("hex");

  req.deviceFingerprint = fingerprint;

  next();
});

app.use(device.capture());

app.use(bodyParser.json({ limit: "50mb" }));

app.use(
  bodyParser.urlencoded({
    limit: "50mb",
    extended: false,
  }),
);

// Redis session storage
app.use(
  session({
    secret: process.env.SESSION_SECRET || "nirvana",
    resave: false,
    saveUninitialized: false,
    // cookie: {
    //   maxAge: 1 * 60 * 60 * 1000,
    //   httpOnly: true,
    //   secure: process.env.NODE_ENV === "production",
    //   sameSite: "lax",
    // },
  }),
);

app.use(passport.initialize());
app.use(passport.session());

// Main API
app.use(baseUrl + "/api/v1", apiRateLimiter, require("./api"));

app.use("/setup/", setupPath);

// Public static files
app.use("/public", express.static(path.join(__dirname, "public")));

// Serve uploaded files
app.use("/resources", express.static(path.join(__dirname, "uploads")));

console.log("Static path:", path.join(__dirname, "../admin/web"));

// Admin frontend fallback
app.use((req, res, next) => {
  if (/(.ico|.js|.css|.jpg|.svg|.png|.map)$/i.test(req.path)) {
    return next();
  }

  res.header("Cache-Control", "private, no-cache, no-store, must-revalidate");
  res.header("Expires", "-1");
  res.header("Pragma", "no-cache");

  res.sendFile(path.join(__dirname, "../admin/web", "index.html"));
});

app.use("/", express.static(path.join(__dirname, "../admin/web")));

const MAX_CHUNK_SIZE = 5 * 1024 * 1024; // 5MB cap

app.get("/video/:filepath", (req, res) => {
  const { filepath } = req.params;
  const videoPath = path.join(__dirname, "videos", filepath);

  if (!fs.existsSync(videoPath)) {
    return res.status(404).send("Video not found");
  }

  const stat = fs.statSync(videoPath);
  const fileSize = stat.size;
  const range = req.headers.range;

  console.log(range);

  if (!range) {
    console.warn(`Full file request rejected for ${videoPath}`);

    return res.status(416).json({
      error:
        "Range header required for streaming. Full file downloads are not allowed.",
    });
  }

  const parts = range.replace(/bytes=/, "").split("-");
  const start = parseInt(parts[0], 10);
  let end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;

  // Cap the chunk size
  const requestedChunkSize = end - start + 1;

  if (requestedChunkSize > MAX_CHUNK_SIZE) {
    end = start + MAX_CHUNK_SIZE - 1;

    if (end >= fileSize) {
      end = fileSize - 1;
    }
  }

  const chunkSize = end - start + 1;

  console.log(chunkSize, start, end);

  const file = fs.createReadStream(videoPath, { start, end });

  res.writeHead(206, {
    "Content-Range": `bytes ${start}-${end}/${fileSize}`,
    "Accept-Ranges": "bytes",
    "Content-Length": chunkSize,
    "Content-Type": "video/mp4",
  });

  file.pipe(res);
});

// 404 handler
app.use((req, res, next) => {
  const err = new Error("Not Found");
  err.status = 404;
  next(err);
});

// Error handler
app.use((err, req, res, next) => {
  const { message, title } =
    err instanceof Sequelize.ValidationError
      ? {
          message: err.errors?.[0]?.message || "Validation error occurred.",
          title: "Validation Error",
        }
      : {
          message: err.message || "An unknown error occurred.",
          title: err.title || messageConstants.EN.INTERNAL_SERVER_ERROR,
        };

  logger.error(message);

  res.status(err.status || 500).json({
    title,
    message,
    data: [],
  });
});

initWebSocket(server);

module.exports = { app, server };
