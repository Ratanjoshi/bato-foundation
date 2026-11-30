"use strict";

const router = require("express").Router();

const controller = require("../controllers/donation-cta.controller");
const authMiddleware = require("../../middlewares/auth-middleware");
const { uploadDonationImage } = require("../../middlewares/upload.middleware");

// --------------------------- PUBLIC ------------------------------------

// Get public donation CTA content
router.get("/public", controller.getPublic);

// ---------------------------- AUTH -------------------------------------

// Admin login
router.post("/auth/login", controller.login);

// --------------------------- ADMIN ------------------------------------

// Get donation CTA content for admin
router.get("/admin", authMiddleware.authentication, controller.getAdmin);

// Create or update donation CTA content
router.put(
  "/admin",
  authMiddleware.authentication,
  uploadDonationImage,
  controller.upsert,
);

// Delete donation CTA content
router.delete("/admin/:id", authMiddleware.authentication, controller.remove);

module.exports = router;
