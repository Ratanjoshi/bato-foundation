"use strict";

const service = require("../services/donation-admin-service");
const responseHelper = require("../../helpers/response-helper");
const logger = require("../../configs/logger");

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

module.exports = {
  getStats: handle(service.getStats),
  getList: handle(service.getList),
  getById: handle(service.getById),
};
