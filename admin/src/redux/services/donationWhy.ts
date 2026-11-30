import { api } from "../store/api";

export interface DonationWhyItem {
  id: number;
  tag: string;
  title: string;
  desc: string;
  points: string[];
  image?: string | null;
  alt?: string | null;
  isPublished: boolean;
  order: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface DonationWhyFormPayload {
  tag: string;
  title: string;
  desc: string;
  points: string[];
  image: string;
  alt: string;
  isPublished: boolean;
  order: number;
}

const donationWhyApi = api.injectEndpoints({
  endpoints: (builder) => ({
    // Create a new card
    createDonationWhy: builder.mutation<any, DonationWhyFormPayload>({
      query: (body) => ({
        url: "donation-why",
        method: "POST",
        body,
      }),
      invalidatesTags: ["donation-why"],
    }),

    // Get all cards for admin
    listDonationWhy: builder.query<any, any>({
      query: ({ page = 1, limit = 10, search, isPublished }) => {
        const params = new URLSearchParams();

        params.set("page", String(page));
        params.set("limit", String(limit));

        if (search) {
          params.set("search", search);
        }

        if (typeof isPublished !== "undefined" && isPublished !== "") {
          params.set("isPublished", String(isPublished));
        }

        return `donation-why/admin/list?${params.toString()}`;
      },
      providesTags: ["donation-why"],
    }),

    // Get one card by ID
    getDonationWhyById: builder.query<any, string | number>({
      query: (id) => `donation-why/${id}`,
      providesTags: ["donation-why"],
    }),

    // Update a card
    updateDonationWhy: builder.mutation<
      any,
      { id: string | number; body: DonationWhyFormPayload }
    >({
      query: ({ id, body }) => ({
        url: `donation-why/${id}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: ["donation-why"],
    }),

    // Delete a card
    deleteDonationWhy: builder.mutation<any, string | number>({
      query: (id) => ({
        url: `donation-why/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["donation-why"],
    }),

    // Publish or unpublish a card
    publishDonationWhy: builder.mutation<
      any,
      { id: string | number; isPublished: boolean }
    >({
      query: ({ id, isPublished }) => ({
        url: `donation-why/${id}`,
        method: "PATCH",
        body: { isPublished },
      }),
      invalidatesTags: ["donation-why"],
    }),
  }),

  overrideExisting: true,
});

export const {
  useCreateDonationWhyMutation,
  useListDonationWhyQuery,
  useGetDonationWhyByIdQuery,
  useUpdateDonationWhyMutation,
  useDeleteDonationWhyMutation,
  usePublishDonationWhyMutation,
} = donationWhyApi;
