"use strict";

const router = require("express").Router();

const controller = require("../controllers/donation-why-controller");

const {
  authentication,
  authorization,
} = require("../../middlewares/auth-middleware");

const validation = require("../../validations/donation-why-validation");

// PUBLIC WEBSITE
router.get("/list", validation.list, controller.listPublic);

// ADMIN LIST
router.get(
  "/admin/list",
  authentication,
  authorization,
  validation.list,
  controller.listAdmin,
);

// CREATE
router.post(
  "/",
  authentication,
  authorization,
  validation.json,
  validation.create,
  controller.create,
);

// GET SINGLE
router.get(
  "/:id",
  authentication,
  authorization,
  validation.validateId,
  controller.getById,
);

// UPDATE
router.put(
  "/:id",
  authentication,
  authorization,
  validation.json,
  validation.validateId,
  validation.update,
  controller.update,
);

// PUBLISH / UNPUBLISH
router.patch(
  "/:id",
  authentication,
  authorization,
  validation.json,
  validation.validateId,
  validation.publish,
  controller.publish,
);

// DELETE
router.delete(
  "/:id",
  authentication,
  authorization,
  validation.validateId,
  controller.remove,
);

module.exports = router;
