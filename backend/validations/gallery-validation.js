const Joi = require("joi");

const createGalleryItemSchema = Joi.object({
  // ✅ Allow strings that are either valid URLs OR relative paths starting with resources/
  src: Joi.string()
    .required()
    .pattern(/^(https?:\/\/|\/?resources\/)/)
    .messages({
      "string.pattern.base":
        "Source must be a valid URL or a relative path starting with 'resources/'",
      "any.required": "Source URL is required",
    }),
  caption: Joi.string().min(3).max(255).required(),
  category: Joi.string().min(2).max(100).required(),
});

const updateGalleryItemSchema = Joi.object({
  src: Joi.string().pattern(/^(https?:\/\/|\/?resources\/)/),
  caption: Joi.string().min(3).max(255),
  category: Joi.string().min(2).max(100),
});

module.exports = {
  createGalleryItemSchema,
  updateGalleryItemSchema,
};
