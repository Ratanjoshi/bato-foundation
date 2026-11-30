"use strict";

const Joi = require("joi");
const responseHelper = require("../helpers/response-helper");

const fields = {
  tag: Joi.string().trim().min(1).max(100),

  title: Joi.string().trim().min(1).max(255),

  desc: Joi.string().trim().min(1).max(5000),

  points: Joi.array().items(Joi.string().trim().min(1).max(500)).min(1).max(20),

  image: Joi.string()
    .trim()
    .max(2048)
    .pattern(/^\/?resources\/.+$/)
    .allow("", null),

  alt: Joi.string().trim().max(255).allow("", null),

  isPublished: Joi.boolean(),

  order: Joi.number().integer().min(0),
};

const report = (res, error) =>
  responseHelper.sendResponse(
    res,
    400,
    false,
    null,
    error.details.map(({ message }) => message),
    "Invalid Donation Why input",
    null,
  );

const validateBody = (schema) => (req, res, next) => {
  const { error, value } = schema.validate(req.body, {
    abortEarly: false,
    convert: true,
    stripUnknown: true,
  });

  if (error) return report(res, error);

  req.body = value;
  return next();
};

const validateQuery = (schema) => (req, res, next) => {
  const { error, value } = schema.validate(req.query, {
    abortEarly: false,
    convert: true,
    stripUnknown: true,
  });

  if (error) return report(res, error);

  req.validatedQuery = value;
  return next();
};

// CREATE
const create = validateBody(
  Joi.object({
    tag: fields.tag.required(),
    title: fields.title.required(),
    desc: fields.desc.required(),
    points: fields.points.required(),
    image: fields.image,
    alt: fields.alt,
    isPublished: fields.isPublished.default(false),
    order: fields.order.default(0),
  }),
);

// UPDATE
const update = validateBody(Joi.object(fields).min(1));

// PUBLISH / UNPUBLISH
const publish = validateBody(
  Joi.object({
    isPublished: fields.isPublished.required(),
  }),
);

// LIST
const list = validateQuery(
  Joi.object({
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(10),
    search: Joi.string().trim().max(200).allow(""),
    isPublished: fields.isPublished,
  }),
);

// ID VALIDATION
const validateId = (req, res, next) => {
  const { error, value } = Joi.object({
    id: Joi.number().integer().positive().required(),
  }).validate(req.params, { convert: true });

  if (error) return report(res, error);

  req.params.id = value.id;
  return next();
};

// JSON CONTENT TYPE
const json = (req, res, next) => {
  if (req.is("application/json")) return next();

  return responseHelper.sendResponse(
    res,
    400,
    false,
    null,
    null,
    "Content-Type must be application/json",
    null,
  );
};

module.exports = {
  create,
  update,
  publish,
  list,
  validateId,
  json,
};
