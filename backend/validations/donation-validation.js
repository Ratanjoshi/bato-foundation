const Joi = require("joi");
const responseHelper = require("../helpers/response-helper");

const report = (res, error) =>
  responseHelper.sendResponse(
    res,
    400,
    false,
    null,
    error.details.map(({ message }) => message),
    "Invalid donation input",
    null,
  );

const validateBody = (schema) => (req, res, next) => {
  const { error, value } = schema.validate(req.body, {
    abortEarly: false,
    convert: true,
    stripUnknown: true,
  });

  if (error) {
    return report(res, error);
  }

  req.body = value;
  return next();
};

// Validate donation form information
const create = validateBody(
  Joi.object({
    name: Joi.string().trim().min(2).max(100).required(),

    email: Joi.string().trim().email().max(150).required(),

    phone: Joi.string().trim().allow("", null).optional(),

    amount: Joi.number().integer().positive().required(),

    message: Joi.string().trim().max(1000).allow("", null).optional(),

    isAnonymous: Joi.boolean().default(false),
  }),
);

// Ensure the request contains JSON
const json = (req, res, next) => {
  if (req.is("application/json")) {
    return next();
  }

  return responseHelper.sendResponse(
    res,
    400,
    false,
    null,
    ["Content-Type must be application/json"],
    "Invalid request format",
    null,
  );
};

module.exports = {
  create,
  json,
};
