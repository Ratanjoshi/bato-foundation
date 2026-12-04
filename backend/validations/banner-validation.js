const joi = require("joi");
const httpStatus = require("http-status");
const responseHelper = require("../helpers/response-helper");
const messageConstant = require("../constants/message-constant");
const isEmpty = require("../helpers/is-empty-helper");

const { validateRequestBody } = require("../helpers/validator-helper");

const bannerPostValidation = async (req, res, next) => {
  let joiModel = joi.object({
    name: joi.string().min(1).required().messages({
      "string.empty": "Name is Required",
    }),

    video_url: joi.string().allow(null).optional(),

    bannerItems: joi
      .array()
      .items(
        joi.object({
          image: joi.string().min(1).required().messages({
            "string.empty": "Image is Required",
          }),

          caption: joi.string().allow("", null).optional(),

          title: joi.string().min(1).required().messages({
            "string.empty": "Title is Required",
          }),

          subTitle: joi.string().min(1).required().messages({
            "string.empty": "Sub Title is Required",
          }),

          primaryButton: joi.string().allow("", null).optional(),
          primaryButtonUrl: joi.string().allow("", null).optional(),

          secondaryButton: joi.string().allow("", null).optional(),
          secondaryButtonUrl: joi.string().allow("", null).optional(),
        }),
      )
      .required(),
  });

  const errors = await validateRequestBody(req, res, joiModel);

  if (!isEmpty(errors)) {
    return responseHelper.sendResponse(
      res,
      httpStatus.BAD_REQUEST,
      false,
      null,
      errors,
      messageConstant.EN.INPUT_ERROR,
      null,
    );
  }

  return next();
};

const bannerPutValidation = async (req, res, next) => {
  let joiModel = joi.object({
    name: joi.string().min(1).optional().messages({
      "string.empty": "Name is Required",
    }),

    video_url: joi.string().allow(null).optional(),

    bannerItems: joi
      .array()
      .items(
        joi.object({
          image: joi.optional(),
          caption: joi.string().allow("", null).optional(),
          title: joi.string().allow("", null).optional(),
          subTitle: joi.string().allow("", null).optional(),

          // Optional primary button fields
          primaryButton: joi.string().allow("", null).optional(),
          primaryButtonUrl: joi.string().allow("", null).optional(),

          // Optional secondary button fields
          secondaryButton: joi.string().allow("", null).optional(),
          secondaryButtonUrl: joi.string().allow("", null).optional(),
        }),
      )
      .required(),
  });

  const errors = await validateRequestBody(req, res, joiModel);

  if (!isEmpty(errors)) {
    return responseHelper.sendResponse(
      res,
      httpStatus.BAD_REQUEST,
      false,
      null,
      errors,
      messageConstant.EN.INPUT_ERROR,
      null,
    );
  }

  return next();
};

module.exports = {
  bannerPostValidation,
  bannerPutValidation,
};
