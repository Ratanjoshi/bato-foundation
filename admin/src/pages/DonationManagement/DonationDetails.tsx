import { useNavigate, useParams } from "react-router-dom";
import {
  MdArrowBack,
  MdEmail,
  MdPhone,
  MdCalendarToday,
  MdVolunteerActivism,
  MdReceiptLong,
  MdPayment,
  MdMessage,
} from "react-icons/md";

import { useGetDonationByIdQuery } from "@/redux/services/donationManagement";

// ==========================================
// Helpers
// ==========================================

const formatAmount = (amountPaisa: number) => {
  return new Intl.NumberFormat("en-NP", {
    style: "currency",
    currency: "NPR",
    maximumFractionDigits: 2,
  }).format((amountPaisa || 0) / 100);
};

const formatDateTime = (date?: string | null) => {
  if (!date) return "—";

  return new Date(date).toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const getStatusStyle = (status?: string) => {
  const styles: Record<string, string> = {
    completed: "bg-green-100 text-green-700",
    pending: "bg-yellow-100 text-yellow-700",
    initiated: "bg-blue-100 text-blue-700",
    failed: "bg-red-100 text-red-700",
    expired: "bg-gray-100 text-gray-700",
    cancelled: "bg-gray-100 text-gray-700",
  };

  return styles[status || ""] || "bg-gray-100 text-gray-600";
};

// ==========================================
// Reusable Information Item
// ==========================================

const InfoItem = ({
  label,
  value,
}: {
  label: string;
  value: string | number;
}) => (
  <div>
    <p className="text-sm text-gray-500">{label}</p>
    <p className="mt-1 break-words font-medium text-gray-800">{value || "—"}</p>
  </div>
);

// ==========================================
// Main Component
// ==========================================

const DonationDetails = () => {
  const navigate = useNavigate();
  const { id } = useParams();

  const {
    data: response,
    isLoading,
    isError,
    refetch,
  } = useGetDonationByIdQuery(id || "", {
    skip: !id,
  });

  const donation = response?.data;
  const payments = donation?.payments || [];

  if (isLoading) {
    return (
      <div className="p-8 text-center text-gray-500">
        Loading donation details...
      </div>
    );
  }

  if (isError || !donation) {
    return (
      <div className="p-8 text-center">
        <p className="font-medium text-red-600">
          Unable to load donation details.
        </p>

        <div className="mt-4 flex justify-center gap-3">
          <button
            onClick={() => refetch()}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm text-white"
          >
            Try Again
          </button>

          <button
            onClick={() => navigate("/admin/donation-management")}
            className="rounded-lg border px-4 py-2 text-sm text-gray-600"
          >
            Back to Donations
          </button>
        </div>
      </div>
    );
  }

  const completedPayment = payments.find(
    (payment: any) => payment.status === "completed",
  );

  const latestPayment = completedPayment || payments[0];

  const paymentStatus = latestPayment?.status || donation.status || "pending";

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6">
      {/* Header */}
      <div className="mb-6">
        <button
          type="button"
          onClick={() => navigate("/admin/donation-management")}
          className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-blue-600"
        >
          <MdArrowBack size={20} />
          Back to Donations
        </button>

        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">
              Donation Details
            </h1>

            <p className="mt-1 text-sm text-gray-500">
              Complete donor and payment information.
            </p>
          </div>

          <span
            className={`w-fit rounded-full px-4 py-2 text-sm font-semibold capitalize ${getStatusStyle(
              paymentStatus,
            )}`}
          >
            {paymentStatus}
          </span>
        </div>
      </div>

      {/* Donation Summary */}
      <div className="mb-6 rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-2xl text-blue-600">
              <MdVolunteerActivism />
            </div>

            <div>
              <p className="text-sm text-gray-500">Donation Amount</p>

              <h2 className="mt-1 text-3xl font-bold text-gray-800">
                {formatAmount(donation.amountPaisa)}
              </h2>
            </div>
          </div>

          <div>
            <p className="text-sm text-gray-500">Donation Code</p>

            <p className="mt-1 break-all font-mono text-sm font-semibold text-gray-800">
              {donation.donationCode}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {/* Donor Information */}
        <section className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-center gap-2 border-b border-gray-100 pb-4">
            <MdVolunteerActivism className="text-xl text-blue-600" />

            <h2 className="text-lg font-semibold text-gray-800">
              Donor Information
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <InfoItem
              label="Donor Name"
              value={
                donation.isAnonymous ? "Anonymous Donor" : donation.donorName
              }
            />

            <InfoItem label="Email Address" value={donation.email} />

            <InfoItem
              label="Phone Number"
              value={donation.phone || "Not provided"}
            />

            <InfoItem
              label="Anonymous Donation"
              value={donation.isAnonymous ? "Yes" : "No"}
            />

            <InfoItem label="Donation Status" value={donation.status} />

            <InfoItem
              label="Donation Date"
              value={formatDateTime(donation.createdAt)}
            />
          </div>

          <div className="mt-6 border-t border-gray-100 pt-5">
            <div className="mb-2 flex items-center gap-2">
              <MdMessage className="text-lg text-gray-400" />

              <p className="text-sm font-semibold text-gray-700">
                Donor Message
              </p>
            </div>

            <div className="rounded-lg bg-gray-50 p-4 text-sm leading-6 text-gray-600">
              {donation.message || "The donor did not leave a message."}
            </div>
          </div>
        </section>

        {/* Payment Information */}
        <section className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-center gap-2 border-b border-gray-100 pb-4">
            <MdPayment className="text-xl text-blue-600" />

            <h2 className="text-lg font-semibold text-gray-800">
              Payment Information
            </h2>
          </div>

          {latestPayment ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <InfoItem
                label="Payment Provider"
                value={latestPayment.provider || "Khalti"}
              />

              <InfoItem label="Payment Status" value={latestPayment.status} />

              <InfoItem
                label="Transaction ID"
                value={latestPayment.transactionId || "Not available"}
              />

              <InfoItem
                label="Khalti PIDX"
                value={latestPayment.pidx || "Not available"}
              />

              <InfoItem
                label="Purchase Order ID"
                value={latestPayment.purchaseOrderId}
              />

              <InfoItem
                label="Verified At"
                value={formatDateTime(latestPayment.verifiedAt)}
              />

              <InfoItem
                label="Payment Created"
                value={formatDateTime(latestPayment.createdAt)}
              />

              <InfoItem
                label="Payment Amount"
                value={formatAmount(latestPayment.amountPaisa)}
              />
            </div>
          ) : (
            <div className="rounded-lg bg-gray-50 p-5 text-center text-sm text-gray-500">
              No payment attempt information found.
            </div>
          )}
        </section>
      </div>

      {/* Payment Attempts */}
      <section className="mt-6 overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
        <div className="flex items-center gap-2 border-b border-gray-100 p-5">
          <MdReceiptLong className="text-xl text-blue-600" />

          <h2 className="text-lg font-semibold text-gray-800">
            Payment History
          </h2>
        </div>

        {payments.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[750px] text-left">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-5 py-4">Provider</th>
                  <th className="px-5 py-4">Transaction ID</th>
                  <th className="px-5 py-4">Amount</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Created At</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {payments.map((payment: any) => (
                  <tr key={payment.id}>
                    <td className="px-5 py-4 text-sm font-medium text-gray-700">
                      {payment.provider || "Khalti"}
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-600">
                      {payment.transactionId || "—"}
                    </td>

                    <td className="px-5 py-4 text-sm font-semibold text-gray-800">
                      {formatAmount(payment.amountPaisa)}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${getStatusStyle(
                          payment.status,
                        )}`}
                      >
                        {payment.status}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-500">
                      {formatDateTime(payment.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="p-8 text-center text-sm text-gray-500">
            No payment history available.
          </p>
        )}
      </section>
    </div>
  );
};

export default DonationDetails;
