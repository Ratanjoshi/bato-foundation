"use strict";

const router = require("express").Router();

const controller = require("../controllers/donation-controller");
const adminController = require("../controllers/donation-admin-controller");

const validation = require("../../validations/donation-validation");
const authMiddleware = require("../../middlewares/auth-middleware");

// ==========================================
// PUBLIC DONATION PAYMENT ROUTES
// ==========================================

// Initiate Khalti payment
router.post(
  "/khalti/initiate",
  validation.json,
  validation.create,
  controller.initiate,
);

// Khalti payment callback
router.get("/khalti/callback", controller.callback);

// Check donation payment status
router.get("/status/:donationCode", controller.getStatus);

// Re-verify donation payment directly with Khalti
router.post("/khalti/reverify/:donationCode", controller.reverify);

// ==========================================
// PROTECTED ADMIN DONATION ROUTES
// ==========================================

// Get donation statistics
router.get(
  "/admin/stats",
  authMiddleware.authentication,
  adminController.getStats,
);

// Get all donations
router.get(
  "/admin/list",
  authMiddleware.authentication,
  adminController.getList,
);

// Get one donation by ID
router.get(
  "/admin/:id",
  authMiddleware.authentication,
  adminController.getById,
);

module.exports = router;
