import { api } from "../store/api";

export interface Partner {
  id: number;
  name: string;
  logo: string | null;
  website: string | null;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

const partnerApi = api.injectEndpoints({
  endpoints: (builder) => ({
    // Create partner
    createPartner: builder.mutation({
      query: (body) => ({
        url: "partners",
        method: "POST",
        body,
      }),
      invalidatesTags: ["partners"],
    }),

    // Get all partners for admin
    listPartners: builder.query({
      query: () => "partners?all=true",
      providesTags: ["partners"],
    }),

    // Get partner by ID
    getPartnerById: builder.query({
      query: (id) => `partners/${id}`,
      providesTags: ["partners"],
    }),

    // Update partner
    updatePartner: builder.mutation({
      query: ({ id, body }) => ({
        url: `partners/${id}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: ["partners"],
    }),

    // Delete partner
    deletePartner: builder.mutation({
      query: (id) => ({
        url: `partners/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["partners"],
    }),

    // Activate / deactivate partner
    updatePartnerStatus: builder.mutation({
      query: ({ id, isActive }) => ({
        url: `partners/${id}`,
        method: "PUT",
        body: { isActive },
      }),
      invalidatesTags: ["partners"],
    }),
  }),
  overrideExisting: true,
});

export const {
  useCreatePartnerMutation,
  useListPartnersQuery,
  useGetPartnerByIdQuery,
  useUpdatePartnerMutation,
  useDeletePartnerMutation,
  useUpdatePartnerStatusMutation,
} = partnerApi;
