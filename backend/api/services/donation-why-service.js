"use strict";

const { Op } = require("sequelize");
const { DonationWhy } = require("../../models");

const response = (
  status,
  success,
  data = null,
  message = "",
  errors = null,
) => ({
  status,
  success,
  data,
  errors,
  message,
  token: null,
});

// GET LIST
const list = async (req, isPublic = false) => {
  const query = req.validatedQuery || {};

  const where = {};

  // Public website only receives published records.
  if (isPublic) {
    where.isPublished = true;
  } else if (query.isPublished !== undefined) {
    where.isPublished = query.isPublished;
  }

  // Search by title, tag or description.
  if (query.search) {
    where[Op.or] = [
      { title: { [Op.like]: `%${query.search}%` } },
      { tag: { [Op.like]: `%${query.search}%` } },
      { desc: { [Op.like]: `%${query.search}%` } },
    ];
  }

  const order = [
    ["order", "ASC"],
    ["createdAt", "DESC"],
  ];

  // Public website: return a simple array.
  if (isPublic) {
    const data = await DonationWhy.findAll({
      where,
      order,
    });

    return response(200, true, data, "Donation Why items fetched successfully");
  }

  // Admin: return paginated records.
  const page = query.page || 1;
  const limit = query.limit || 10;
  const offset = (page - 1) * limit;

  const { count, rows } = await DonationWhy.findAndCountAll({
    where,
    order,
    limit,
    offset,
  });

  return response(
    200,
    true,
    {
      items: rows,
      pagination: {
        totalItems: count,
        totalPages: Math.ceil(count / limit),
        currentPage: page,
        limit,
      },
    },
    "Donation Why items fetched successfully",
  );
};

// GET SINGLE RECORD
const getById = async (req) => {
  const data = await DonationWhy.findByPk(req.params.id);

  if (!data) {
    return response(404, false, null, "Donation Why item not found");
  }

  return response(200, true, data, "Donation Why item fetched successfully");
};

// CREATE
const create = async (req) => {
  const data = await DonationWhy.create(req.body);

  return response(201, true, data, "Donation Why item created successfully");
};

// UPDATE
const update = async (req) => {
  const data = await DonationWhy.findByPk(req.params.id);

  if (!data) {
    return response(404, false, null, "Donation Why item not found");
  }

  await data.update(req.body);

  return response(200, true, data, "Donation Why item updated successfully");
};

// DELETE
const deleteById = async (req) => {
  const data = await DonationWhy.findByPk(req.params.id);

  if (!data) {
    return response(404, false, null, "Donation Why item not found");
  }

  await data.destroy();

  return response(200, true, null, "Donation Why item deleted successfully");
};

module.exports = {
  list,
  getById,
  create,
  update,
  deleteById,
};
