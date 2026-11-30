"use strict";

const { Op } = require("sequelize");
const { Donation, DonationPayment } = require("../../models");

// ==========================================
// Common API response
// ==========================================

const successResponse = (data, message) => ({
  status: 200,
  success: true,
  data,
  errors: null,
  message,
});

// ==========================================
// 1. GET DONATION STATISTICS
// ==========================================

const getStats = async () => {
  const [
    totalDonations,
    completedDonations,
    pendingDonations,
    failedDonations,
    totalCollectedPaisa,
  ] = await Promise.all([
    Donation.count(),

    Donation.count({
      where: { status: "completed" },
    }),

    Donation.count({
      where: { status: "pending" },
    }),

    Donation.count({
      where: { status: "failed" },
    }),

    Donation.sum("amountPaisa", {
      where: { status: "completed" },
    }),
  ]);

  return successResponse(
    {
      totalDonations,
      completedDonations,
      pendingDonations,
      failedDonations,
      totalCollectedPaisa: Number(totalCollectedPaisa || 0),
    },
    "Donation statistics fetched successfully",
  );
};

// ==========================================
// 2. GET ALL DONATIONS
// ==========================================

const getList = async (req) => {
  const page = Math.max(Number(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(req.query.limit) || 10, 1), 100);

  const search = String(req.query.search || "").trim();
  const status = String(req.query.status || "").trim();

  const where = {};

  // Search donor name, email, phone and donation code
  if (search) {
    where[Op.or] = [
      { donorName: { [Op.like]: `%${search}%` } },
      { email: { [Op.like]: `%${search}%` } },
      { phone: { [Op.like]: `%${search}%` } },
      { donationCode: { [Op.like]: `%${search}%` } },
    ];
  }

  const validStatuses = [
    "pending",
    "completed",
    "failed",
    "initiated",
    "expired",
    "cancelled",
  ];

  const paymentWhere = {};

  if (status && validStatuses.includes(status)) {
    if (["pending", "completed", "failed"].includes(status)) {
      where.status = status;
    } else {
      paymentWhere.status = status;
    }
  }

  const result = await Donation.findAndCountAll({
    where,
    include: [
      {
        model: DonationPayment,
        as: "payments",
        required: Boolean(status && paymentWhere.status),
        where: Object.keys(paymentWhere).length ? paymentWhere : undefined,
      },
    ],
    distinct: true,
    order: [["createdAt", "DESC"]],
    limit,
    offset: (page - 1) * limit,
  });

  return successResponse(
    {
      donations: result.rows,
      pagination: {
        total: result.count,
        page,
        limit,
        totalPages: Math.ceil(result.count / limit),
      },
    },
    "Donation records fetched successfully",
  );
};

// ==========================================
// 3. GET DONATION DETAILS
// ==========================================

const getById = async (req) => {
  const { id } = req.params;

  const donation = await Donation.findByPk(id, {
    include: [
      {
        model: DonationPayment,
        as: "payments",
        separate: true,
        order: [["createdAt", "DESC"]],
      },
    ],
  });

  if (!donation) {
    const error = new Error("Donation record not found");
    error.status = 404;
    throw error;
  }

  return successResponse(donation, "Donation details fetched successfully");
};

module.exports = {
  getStats,
  getList,
  getById,
};
