"use strict";

const router = require("express").Router();

const galleryController = require("../controllers/gallery-controller");
const {
  createGalleryItemSchema,
  updateGalleryItemSchema,
} = require("../../validations/gallery-validation");
const { idValidation } = require("../../validations/common-validation");

const {
  authentication,
  authorization,
} = require("../../middlewares/auth-middleware");

// Inline validator — replaces the missing validation.create/update
const validateBody = (schema) => (req, res, next) => {
  const { error } = schema.validate(req.body, { abortEarly: false });
  if (error) {
    return res.status(400).json({
      title: "Validation Error",
      message: error.details.map((d) => d.message).join(", "),
      data: [],
    });
  }
  next();
};

/* PUBLIC */
router.get("/", galleryController.getGallery);
router.get("/:id", idValidation, galleryController.getGalleryItem);

/* ADMIN */
router.post(
  "/",
  authentication,
  authorization,
  validateBody(createGalleryItemSchema),
  galleryController.createGalleryItem,
);

router.put(
  "/:id",
  authentication,
  authorization,
  idValidation,
  validateBody(updateGalleryItemSchema),
  galleryController.updateGalleryItem,
);

router.delete(
  "/:id",
  authentication,
  authorization,
  idValidation,
  galleryController.deleteGalleryItem,
);

module.exports = router;
