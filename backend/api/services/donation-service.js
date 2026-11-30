"use strict";

const crypto = require("crypto");
const { Donation, DonationPayment } = require("../../models");

// ==========================================
// KHALTI CONFIGURATION
// ==========================================

const getKhaltiConfig = () => {
  const baseUrl = (
    process.env.KHALTI_BASE_URL || "https://dev.khalti.com/api/v2"
  ).replace(/\/+$/, "");

  const secretKey = process.env.KHALTI_SECRET_KEY;

  if (!secretKey) {
    throw new Error("Khalti secret key is missing");
  }

  const frontendUrl = (
    process.env.FRONTEND_URL || "http://localhost:3000"
  ).replace(/\/+$/, "");

  const backendUrl = process.env.BACKEND_PUBLIC_URL;

  if (!backendUrl) {
    throw new Error("Backend public URL is missing");
  }

  return {
    baseUrl,
    secretKey,
    frontendUrl,
    backendUrl: backendUrl.replace(/\/+$/, ""),
  };
};

// ==========================================
// 1. INITIATE KHALTI PAYMENT
// ==========================================

const initiate = async (req) => {
  const { name, email, phone, amount, message, isAnonymous } = req.body;

  const numericAmount = Number(amount);

  if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
    throw new Error("Invalid donation amount");
  }

  // Khalti accepts amount in paisa.
  const amountPaisa = Math.round(numericAmount * 100);

  const donationCode = `BATO-${crypto.randomUUID()}`;
  const purchaseOrderId = `BATO-PAY-${crypto.randomUUID()}`;

  const { baseUrl, secretKey, frontendUrl, backendUrl } = getKhaltiConfig();

  // IMPORTANT:
  // This must match your actual Express router mount path.
  const callbackUrl = `${backendUrl}/api/v1/donation/khalti/callback`;

  // Create donation in database.
  const donation = await Donation.create({
    donationCode,
    donorName: name,
    email,
    phone: phone || null,
    amountPaisa,
    message: message || null,
    isAnonymous: Boolean(isAnonymous),
    status: "pending",
  });

  // Create payment record.
  const payment = await DonationPayment.create({
    donationId: donation.id,
    provider: "khalti",
    purchaseOrderId,
    amountPaisa,
    status: "initiated",
  });

  try {
    const khaltiResponse = await fetch(`${baseUrl}/epayment/initiate/`, {
      method: "POST",
      headers: {
        Authorization: `Key ${secretKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        return_url: callbackUrl,
        website_url: frontendUrl,
        amount: amountPaisa,
        purchase_order_id: purchaseOrderId,
        purchase_order_name: "Donation to BATO Foundation",

        customer_info: {
          name,
          email,
          phone: phone || "",
        },
      }),
      signal: AbortSignal.timeout(15000),
    });

    const khaltiData = await khaltiResponse.json();

    if (!khaltiResponse.ok) {
      console.error("Khalti initiation failed:", khaltiData);

      await payment.update({
        status: "failed",
        gatewayResponse: khaltiData,
      });

      throw new Error(khaltiData.detail || "Unable to initiate Khalti payment");
    }

    if (!khaltiData.pidx || !khaltiData.payment_url) {
      await payment.update({
        status: "failed",
        gatewayResponse: khaltiData,
      });

      throw new Error("Khalti returned an invalid payment response");
    }

    // Save Khalti payment reference.
    await payment.update({
      pidx: khaltiData.pidx,
      status: "pending",
      gatewayResponse: khaltiData,
    });

    return {
      status: 200,
      success: true,
      data: {
        donationId: donation.id,
        donationCode: donation.donationCode,
        paymentUrl: khaltiData.payment_url,
        pidx: khaltiData.pidx,
      },
      errors: null,
      message: "Khalti payment initiated successfully",
    };
  } catch (error) {
    // Do not mark uncertain network failures as failed.
    // Khalti may have received the request even if our request timed out.
    console.error("Donation payment initiation error:", error.message);
    throw error;
  }
};

// ==========================================
// 2. COMMON KHALTI PAYMENT VERIFICATION
// ==========================================

const verifyPayment = async (pidx) => {
  if (!pidx) {
    throw new Error("Khalti pidx is missing");
  }

  // Find payment using Khalti reference.
  const payment = await DonationPayment.findOne({
    where: { pidx },
  });

  if (!payment) {
    throw new Error("Payment record not found");
  }

  const donation = await Donation.findByPk(payment.donationId);

  if (!donation) {
    throw new Error("Donation record not found");
  }

  // Never downgrade an already completed payment.
  if (payment.status === "completed") {
    return {
      status: 200,
      success: true,
      data: {
        donationCode: donation.donationCode,
        paymentStatus: "completed",
        donationStatus: "completed",
        khaltiStatus: "Completed",
      },
      errors: null,
      message: "Donation payment was already verified",
    };
  }

  const { baseUrl, secretKey } = getKhaltiConfig();

  // Ask Khalti for the actual payment status.
  const response = await fetch(`${baseUrl}/epayment/lookup/`, {
    method: "POST",
    headers: {
      Authorization: `Key ${secretKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ pidx }),
    signal: AbortSignal.timeout(15000),
  });

  const khaltiData = await response.json();

  if (!response.ok) {
    console.error("Khalti lookup failed:", khaltiData);
    throw new Error("Unable to verify Khalti payment");
  }

  // Verify payment reference and amount.
  if (
    khaltiData.pidx !== payment.pidx ||
    Number(khaltiData.total_amount) !== Number(payment.amountPaisa)
  ) {
    throw new Error("Khalti payment details do not match our records");
  }

  // Verify purchase order ID.
  if (
    khaltiData.purchase_order_id &&
    khaltiData.purchase_order_id !== payment.purchaseOrderId
  ) {
    throw new Error("Khalti purchase order does not match our records");
  }

  let paymentStatus = "pending";
  let donationStatus = "pending";

  switch (khaltiData.status) {
    case "Completed":
      paymentStatus = "completed";
      donationStatus = "completed";
      break;

    case "Expired":
      paymentStatus = "expired";
      donationStatus = "failed";
      break;

    case "User canceled":
      paymentStatus = "cancelled";
      donationStatus = "failed";
      break;

    case "Refunded":
    case "Partially Refunded":
      paymentStatus = "failed";
      donationStatus = "failed";
      break;

    case "Pending":
    case "Initiated":
    default:
      paymentStatus = "pending";
      donationStatus = "pending";
      break;
  }

  // Update payment record.
  await payment.update({
    status: paymentStatus,
    transactionId: khaltiData.transaction_id || null,
    verifiedAt: khaltiData.status === "Completed" ? new Date() : null,
    gatewayResponse: khaltiData,
  });

  // Check whether another payment attempt was completed.
  const completedPayment = await DonationPayment.findOne({
    where: {
      donationId: donation.id,
      status: "completed",
    },
  });

  // Update donation record.
  const finalDonationStatus = completedPayment ? "completed" : donationStatus;

  await donation.update({
    status: finalDonationStatus,
  });

  return {
    status: 200,
    success: true,
    data: {
      donationCode: donation.donationCode,
      paymentStatus,
      donationStatus: finalDonationStatus,
      khaltiStatus: khaltiData.status,
    },
    errors: null,
    message:
      paymentStatus === "completed"
        ? "Donation payment verified successfully"
        : "Payment verification completed",
  };
};

// ==========================================
// 3. VERIFY KHALTI CALLBACK
// ==========================================

const verify = async (req) => {
  const { pidx } = req.query;

  console.log("Khalti callback received. pidx present:", Boolean(pidx));

  return verifyPayment(pidx);
};

// ==========================================
// 4. RE-VERIFY PAYMENT USING DONATION CODE
// ==========================================

const reverify = async (req) => {
  const { donationCode } = req.params;

  const donation = await Donation.findOne({
    where: { donationCode },
  });

  if (!donation) {
    return {
      status: 404,
      success: false,
      data: null,
      errors: ["Donation not found"],
      message: "Donation record not found",
    };
  }

  // Check if any payment attempt is already completed.
  const completedPayment = await DonationPayment.findOne({
    where: {
      donationId: donation.id,
      status: "completed",
    },
    order: [["createdAt", "DESC"]],
  });

  if (completedPayment) {
    return {
      status: 200,
      success: true,
      data: {
        donationCode: donation.donationCode,
        donationStatus: "completed",
        paymentStatus: "completed",
      },
      errors: null,
      message: "Donation payment is already completed",
    };
  }

  // Find latest Khalti payment attempt.
  const payment = await DonationPayment.findOne({
    where: {
      donationId: donation.id,
      provider: "khalti",
    },
    order: [["createdAt", "DESC"]],
  });

  if (!payment || !payment.pidx) {
    return {
      status: 409,
      success: false,
      data: {
        donationCode: donation.donationCode,
        paymentStatus: payment ? payment.status : "not_started",
      },
      errors: ["No Khalti payment reference is available"],
      message: "This donation does not have a verifiable Khalti payment",
    };
  }

  // Verify directly with Khalti.
  const result = await verifyPayment(payment.pidx);

  const updatedDonation = await Donation.findByPk(donation.id);

  return {
    ...result,
    data: {
      ...result.data,
      donationStatus: updatedDonation.status,
    },
  };
};

// ==========================================
// 5. GET DONATION PAYMENT STATUS
// ==========================================

const getStatus = async (req) => {
  const { donationCode } = req.params;

  const donation = await Donation.findOne({
    where: { donationCode },
  });

  if (!donation) {
    return {
      status: 404,
      success: false,
      data: null,
      errors: ["Donation not found"],
      message: "Donation record not found",
    };
  }

  // Prefer a completed payment if available.
  const completedPayment = await DonationPayment.findOne({
    where: {
      donationId: donation.id,
      status: "completed",
    },
    order: [["createdAt", "DESC"]],
  });

  const payment =
    completedPayment ||
    (await DonationPayment.findOne({
      where: {
        donationId: donation.id,
      },
      order: [["createdAt", "DESC"]],
    }));

  return {
    status: 200,
    success: true,
    data: {
      donationCode: donation.donationCode,
      donationStatus: completedPayment ? "completed" : donation.status,
      paymentStatus: payment ? payment.status : "not_started",
      amountPaisa: donation.amountPaisa,
    },
    errors: null,
    message: "Donation status fetched successfully",
  };
};

// ==========================================
// 6. EXPORT SERVICES
// ==========================================

module.exports = {
  initiate,
  verify,
  reverify,
  getStatus,
};
