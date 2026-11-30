import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  MdSearch,
  MdRefresh,
  MdVisibility,
  MdVolunteerActivism,
  MdCheckCircle,
  MdPending,
  MdCancel,
  MdCurrencyRupee,
  MdEmail,
  MdPhone,
} from "react-icons/md";

import {
  useGetDonationStatsQuery,
  useListDonationsQuery,
} from "@/redux/services/donationManagement";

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

const formatDate = (date?: string) => {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getPaymentStatus = (donation: any) => {
  const payments = donation.payments || [];

  if (payments.some((payment: any) => payment.status === "completed")) {
    return "completed";
  }

  return payments[0]?.status || donation.status || "pending";
};

const statusStyles: Record<string, string> = {
  completed: "bg-green-100 text-green-700",
  pending: "bg-yellow-100 text-yellow-700",
  initiated: "bg-blue-100 text-blue-700",
  failed: "bg-red-100 text-red-700",
  expired: "bg-gray-100 text-gray-700",
  cancelled: "bg-gray-100 text-gray-700",
};

// ==========================================
// Main Component
// ==========================================

const DonationList = () => {
  const navigate = useNavigate();

  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");

  const {
    data: donationResponse,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useListDonationsQuery({
    page,
    limit,
    search,
    status,
  });

  const { data: statsResponse, isLoading: statsLoading } =
    useGetDonationStatsQuery();

  const donations = donationResponse?.data?.donations || [];
  const pagination = donationResponse?.data?.pagination || {};

  const stats = statsResponse?.data || {
    totalDonations: 0,
    completedDonations: 0,
    pendingDonations: 0,
    failedDonations: 0,
    totalCollectedPaisa: 0,
  };

  const totalPages = pagination.totalPages || 1;

  const summaryCards = [
    {
      title: "Total Donations",
      value: stats.totalDonations,
      icon: <MdVolunteerActivism />,
      color: "bg-blue-50 text-blue-600",
    },
    {
      title: "Total Collected",
      value: formatAmount(stats.totalCollectedPaisa),
      icon: <MdCurrencyRupee />,
      color: "bg-green-50 text-green-600",
    },
    {
      title: "Completed",
      value: stats.completedDonations,
      icon: <MdCheckCircle />,
      color: "bg-emerald-50 text-emerald-600",
    },
    {
      title: "Pending",
      value: stats.pendingDonations,
      icon: <MdPending />,
      color: "bg-yellow-50 text-yellow-600",
    },
    {
      title: "Failed",
      value: stats.failedDonations,
      icon: <MdCancel />,
      color: "bg-red-50 text-red-600",
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6">
      {/* Header */}
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-1 flex items-center gap-2 text-sm text-gray-500">
            <span>Dashboard</span>
            <span>/</span>
            <span>Donation Management</span>
          </div>

          <h1 className="text-2xl font-bold text-gray-800">
            Donation Management
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            View and manage donor records and payment information.
          </p>
        </div>

        <button
          type="button"
          onClick={() => refetch()}
          disabled={isFetching}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 shadow-sm transition hover:bg-gray-100 disabled:opacity-50"
        >
          <MdRefresh className={isFetching ? "animate-spin" : ""} size={19} />
          Refresh
        </button>
      </div>

      {/* Summary Cards */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {summaryCards.map((card) => (
          <div
            key={card.title}
            className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-gray-500">{card.title}</p>

              <div
                className={`flex h-10 w-10 items-center justify-center rounded-lg text-xl ${card.color}`}
              >
                {card.icon}
              </div>
            </div>

            <h2 className="mt-4 text-2xl font-bold text-gray-800">
              {statsLoading ? "..." : card.value}
            </h2>
          </div>
        ))}
      </div>

      {/* Donation Table */}
      <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
        {/* Search and Filters */}
        <div className="flex flex-col gap-3 border-b border-gray-100 p-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-800">
              Donation Records
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              {pagination.total || 0} records found
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative">
              <MdSearch
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                size={20}
              />

              <input
                type="text"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
                placeholder="Search name, email or code..."
                className="w-full rounded-lg border border-gray-200 py-2.5 pl-10 pr-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 sm:w-72"
              />
            </div>

            <select
              value={status}
              onChange={(event) => {
                setStatus(event.target.value);
                setPage(1);
              }}
              className="rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-700 outline-none focus:border-blue-500"
            >
              <option value="">All Statuses</option>
              <option value="completed">Completed</option>
              <option value="pending">Pending</option>
              <option value="failed">Failed</option>
              <option value="initiated">Initiated</option>
              <option value="expired">Expired</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
        </div>

        {/* Loading */}
        {isLoading && (
          <div className="p-12 text-center text-sm text-gray-500">
            Loading donation records...
          </div>
        )}

        {/* Error */}
        {isError && !isLoading && (
          <div className="p-10 text-center">
            <p className="font-medium text-red-600">
              Failed to load donation records.
            </p>

            <button
              onClick={() => refetch()}
              className="mt-3 rounded-lg bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Table */}
        {!isLoading && !isError && (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1050px] text-left">
                <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                  <tr>
                    <th className="px-5 py-4">Donor</th>
                    <th className="px-5 py-4">Contact</th>
                    <th className="px-5 py-4">Donation Code</th>
                    <th className="px-5 py-4">Amount</th>
                    <th className="px-5 py-4">Payment Status</th>
                    <th className="px-5 py-4">Date</th>
                    <th className="px-5 py-4 text-center">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {donations.map((donation: any) => {
                    const paymentStatus = getPaymentStatus(donation);

                    return (
                      <tr
                        key={donation.id}
                        className="transition hover:bg-gray-50"
                      >
                        <td className="px-5 py-4">
                          <p className="font-semibold text-gray-800">
                            {donation.isAnonymous
                              ? "Anonymous Donor"
                              : donation.donorName}
                          </p>

                          <p className="mt-1 max-w-[220px] truncate text-xs text-gray-500">
                            {donation.message || "No message"}
                          </p>
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2 text-sm text-gray-600">
                            <MdEmail className="text-gray-400" />
                            {donation.email || "—"}
                          </div>

                          <div className="mt-2 flex items-center gap-2 text-sm text-gray-500">
                            <MdPhone className="text-gray-400" />
                            {donation.phone || "Not provided"}
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          <span className="font-mono text-xs text-gray-600">
                            {donation.donationCode}
                          </span>
                        </td>

                        <td className="px-5 py-4 font-semibold text-gray-800">
                          {formatAmount(donation.amountPaisa)}
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                              statusStyles[paymentStatus] ||
                              "bg-gray-100 text-gray-600"
                            }`}
                          >
                            {paymentStatus}
                          </span>
                        </td>

                        <td className="px-5 py-4 text-sm text-gray-500">
                          {formatDate(donation.createdAt)}
                        </td>

                        <td className="px-5 py-4 text-center">
                          <button
                            type="button"
                            onClick={() =>
                              navigate(
                                `/admin/donation-management/${donation.id}`,
                              )
                            }
                            className="inline-flex items-center gap-1 rounded-lg border border-blue-100 bg-blue-50 px-3 py-2 text-sm font-medium text-blue-600 transition hover:bg-blue-100"
                          >
                            <MdVisibility size={18} />
                            View
                          </button>
                        </td>
                      </tr>
                    );
                  })}

                  {donations.length === 0 && (
                    <tr>
                      <td colSpan={7} className="px-5 py-16 text-center">
                        <MdVolunteerActivism
                          className="mx-auto text-gray-300"
                          size={42}
                        />

                        <p className="mt-3 font-medium text-gray-700">
                          No donation records found
                        </p>

                        <p className="mt-1 text-sm text-gray-400">
                          Donations will appear here after donors submit
                          payments.
                        </p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex flex-col gap-3 border-t border-gray-100 p-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-gray-500">
                Page {page} of {totalPages}
              </p>

              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((current) => current - 1)}
                  className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Previous
                </button>

                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((current) => current + 1)}
                  className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default DonationList;
