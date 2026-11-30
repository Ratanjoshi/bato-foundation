"use strict";

const service = require("../services/donation-service");
const responseHelper = require("../../helpers/response-helper");
const logger = require("../../configs/logger");

// Common handler for normal API responses.
const handle = (method) => async (req, res, next) => {
  try {
    const result = await method(req);

    return responseHelper.sendResponse(
      res,
      result.status,
      result.success,
      result.data,
      result.errors,
      result.message,
      result.token,
    );
  } catch (error) {
    logger.error(error);
    return next(error);
  }
};

// Handle Khalti callback and redirect donor.
const callback = async (req, res) => {
  const frontendUrl = (
    process.env.FRONTEND_URL || "http://localhost:3000"
  ).replace(/\/+$/, "");

  try {
    // Verify payment directly with Khalti.
    const result = await service.verify(req);

    const { donationCode, paymentStatus } = result.data;

    let redirectPath = "/donation/pending";

    if (paymentStatus === "completed") {
      redirectPath = "/donation/success";
    } else if (["failed", "expired", "cancelled"].includes(paymentStatus)) {
      redirectPath = "/donation/failed";
    }

    const redirectUrl = new URL(redirectPath, frontendUrl);

    if (donationCode) {
      redirectUrl.searchParams.set("donationCode", donationCode);
    }

    return res.redirect(302, redirectUrl.toString());
  } catch (error) {
    logger.error(error);

    // Verification errors do not necessarily mean payment failed.
    const redirectUrl = new URL("/donation/pending", frontendUrl);

    redirectUrl.searchParams.set("reason", "verification");

    return res.redirect(302, redirectUrl.toString());
  }
};

module.exports = {
  initiate: handle(service.initiate),
  callback,
  getStatus: handle(service.getStatus),
  reverify: handle(service.reverify),
};
