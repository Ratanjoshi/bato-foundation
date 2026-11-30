import { api } from "../store/api";

export interface GalleryItem {
  id: number;
  src: string;
  caption: string;
  category: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface GalleryFormPayload {
  src: string;
  caption: string;
  category: string;
}

const galleryApi = api.injectEndpoints({
  endpoints: (builder) => ({
    /*
    |--------------------------------------------------------------------------
    | Create
    |--------------------------------------------------------------------------
    */
    createGallery: builder.mutation({
      query: (body: GalleryFormPayload) => ({
        url: "gallery",
        method: "POST",
        body,
      }),
      invalidatesTags: ["gallery"],
    }),

    /*
    |--------------------------------------------------------------------------
    | List
    |--------------------------------------------------------------------------
    */
    listGallery: builder.query({
      query: ({ page = 1, limit = 10, category } = {}) => {
        const params = new URLSearchParams();
        params.set("page", String(page));
        params.set("limit", String(limit));

        if (category) {
          params.set("category", category);
        }

        return `gallery?${params.toString()}`;
      },
      providesTags: ["gallery"],
    }),

    /*
    |--------------------------------------------------------------------------
    | Get By ID
    |--------------------------------------------------------------------------
    */
    getGalleryById: builder.query({
      query: (id: string | number) => `gallery/${id}`,
      providesTags: ["gallery"],
    }),

    /*
    |--------------------------------------------------------------------------
    | Update
    |--------------------------------------------------------------------------
    */
    updateGallery: builder.mutation({
      query: ({
        id,
        body,
      }: {
        id: string | number;
        body: Partial<GalleryFormPayload>;
      }) => ({
        url: `gallery/${id}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: ["gallery"],
    }),

    /*
    |--------------------------------------------------------------------------
    | Delete
    |--------------------------------------------------------------------------
    */
    deleteGallery: builder.mutation({
      query: (id: number | string) => ({
        url: `gallery/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["gallery"],
    }),
  }),

  overrideExisting: true,
});

export const {
  useCreateGalleryMutation,
  useListGalleryQuery,
  useGetGalleryByIdQuery,
  useUpdateGalleryMutation,
  useDeleteGalleryMutation,
} = galleryApi;
