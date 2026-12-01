"use strict";

const { Partner } = require("../../models");

exports.getAllPartners = async (isAdmin = false) => {
  const where = isAdmin ? {} : { isActive: true };

  return await Partner.findAll({
    where,
    order: [["createdAt", "DESC"]],
  });
};

exports.createPartner = async (data) => {
  return await Partner.create({
    name: data.name,
    logo: data.logo || null,
    website: data.website || null,
    isActive: data.isActive ?? true,
  });
};

exports.updatePartner = async (id, data) => {
  const partner = await Partner.findByPk(id);

  if (!partner) return null;

  await partner.update(data);

  return partner;
};

exports.deletePartner = async (id) => {
  const partner = await Partner.findByPk(id);

  if (!partner) return null;

  await partner.destroy();

  return true;
};
