import { api } from "../store/api";

// ==========================================
// Donation Types
// ==========================================

export interface DonationPayment {
  id: number;
  provider: string;
  purchaseOrderId: string;
  pidx: string | null;
  amountPaisa: number;
  transactionId: string | null;
  status:
    | "initiated"
    | "pending"
    | "completed"
    | "failed"
    | "expired"
    | "cancelled";
  verifiedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface DonationRecord {
  id: number;
  donationCode: string;
  donorName: string;
  email: string;
  phone: string | null;
  amountPaisa: number;
  message: string | null;
  isAnonymous: boolean;
  status: "pending" | "completed" | "failed";
  createdAt: string;
  updatedAt: string;
  payments?: DonationPayment[];
}

export interface DonationListParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
}

export interface DonationStats {
  totalDonations: number;
  totalCollectedPaisa: number;
  completedDonations: number;
  pendingDonations: number;
  failedDonations: number;
}

// ==========================================
// Donation Management API
// ==========================================

export const donationManagementApi = api.injectEndpoints({
  endpoints: (builder) => ({
    // Get donation statistics
    getDonationStats: builder.query<any, void>({
      query: () => ({
        url: "/donation/admin/stats",
        method: "GET",
      }),
      providesTags: ["DonationManagement"],
    }),

    // Get all donation records
    listDonations: builder.query<any, DonationListParams>({
      query: ({ page = 1, limit = 10, search = "", status = "" }) => {
        const params = new URLSearchParams();

        params.set("page", String(page));
        params.set("limit", String(limit));

        if (search.trim()) {
          params.set("search", search.trim());
        }

        if (status) {
          params.set("status", status);
        }

        return {
          url: `/donation/admin/list?${params.toString()}`,
          method: "GET",
        };
      },
      providesTags: ["DonationManagement"],
    }),

    // Get a single donation with payment details
    getDonationById: builder.query<any, string | number>({
      query: (id) => ({
        url: `/donation/admin/${id}`,
        method: "GET",
      }),
      providesTags: ["DonationManagement"],
    }),
  }),

  overrideExisting: true,
});

// ==========================================
// Export Hooks
// ==========================================

export const {
  useGetDonationStatsQuery,
  useListDonationsQuery,
  useGetDonationByIdQuery,
} = donationManagementApi;
