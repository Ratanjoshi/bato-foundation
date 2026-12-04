import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { MdEdit, MdDelete } from "react-icons/md";
import moment from "moment";

import Button from "@/components/Button";
import PageHeader from "@/components/PageHeader";
import Table from "@/components/Table";
import Model from "@/components/Model";
import Loader from "@/components/Loader";

import Toast from "@/components/Toast";
import { handleError } from "@/utils/responseHandler";
import { IMAGE_BASE_URL } from "@/constants";

import {
  useListGalleryQuery,
  useDeleteGalleryMutation,
  type GalleryItem,
} from "@/redux/services/gallery";

import { GALLERY_ADD_ROUTE } from "@/routes/routeNames";

// Resolve gallery image URL
const resolveImageSrc = (src?: string | null): string => {
  if (!src) return "";

  let cleaned = src.trim();

  // Fix accidental double origin
  cleaned = cleaned.replace(/^(https?:\/\/[^/]+)\/(https?:\/\/)/i, "$2");

  if (/^(https?:\/\/|blob:|data:)/i.test(cleaned)) {
    return cleaned;
  }

  const base = (IMAGE_BASE_URL || "").replace(/\/+$/, "");
  const path = cleaned.replace(/^\/+/, "");

  return base ? `${base}/${path}` : `/${path}`;
};

const GalleryList = () => {
  const navigate = useNavigate();

  // Filters and pagination
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [category, setCategory] = useState("");

  // Delete confirmation
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const { data, isLoading, isFetching, refetch } = useListGalleryQuery({
    page,
    limit,
    category,
  });

  const [deleteGallery, { isLoading: isDeleting }] = useDeleteGalleryMutation();

  const items: GalleryItem[] = data?.data?.items ?? data?.data?.rows ?? [];

  const totalPages = data?.data?.totalPages ?? 1;
  const total = data?.data?.total ?? items.length;

  // Delete gallery image
  const handleDelete = async () => {
    if (deleteId === null) return;

    try {
      const res = await deleteGallery(deleteId).unwrap();

      Toast(res?.message || "Deleted successfully", "success");
      setDeleteId(null);
    } catch (error) {
      handleError({ error });
    }
  };

  // Table headers
  const tableHeaders = ["Image", "Caption", "Category", "Created", "Actions"];

  // Table rows
  const tableData = items.map((item) => {
    const imgSrc = resolveImageSrc(item.src);

    return [
      imgSrc ? (
        <img
          src={imgSrc}
          alt={item.caption || "Gallery image"}
          crossOrigin="anonymous"
          className="h-12 w-12 rounded object-cover"
        />
      ) : (
        <span className="text-gray-400">—</span>
      ),

      <span className="font-medium text-gray-800">{item.caption || "—"}</span>,

      <span className="inline-flex rounded bg-blue-100 px-2 py-1 text-xs text-blue-800">
        {item.category || "—"}
      </span>,

      <span className="text-gray-500">
        {item.createdAt ? moment(item.createdAt).format("DD MMM YYYY") : "—"}
      </span>,

      <div className="flex items-center gap-3">
        <button
          type="button"
          title="Edit image"
          onClick={() => navigate(`/admin/gallery/${item.id}`)}
          className="text-blue-600 hover:text-blue-800"
        >
          <MdEdit size={19} />
        </button>

        <button
          type="button"
          title="Delete image"
          onClick={() => setDeleteId(item.id)}
          className="text-red-500 hover:text-red-700"
        >
          <MdDelete size={19} />
        </button>
      </div>,
    ];
  });

  const pagination = {
    page,
    limit,
    total,
    totalPages,
  };

  const handlePagination = (paginationData: {
    page: number;
    limit: number;
  }) => {
    setPage(paginationData.page);
    setLimit(paginationData.limit);
  };

  return (
    <div className="w-full">
      {/* Page Header */}
      <PageHeader
        hasAddButton
        newButtonText="Add Image"
        handleNewButton={() => navigate(GALLERY_ADD_ROUTE)}
        handleReloadButton={refetch}
      />

      {/* Filters */}
      <div className="mb-5 grid grid-cols-1 gap-3 rounded-md border border-gray-200 bg-white p-4 md:grid-cols-3">
        <select
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-primaryColor"
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All Categories</option>
          <option value="Education">Education</option>
          <option value="Health">Health</option>
          <option value="Community">Community</option>
          <option value="Water">Water</option>
          <option value="Relief">Relief</option>
        </select>

        <select
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-primaryColor"
          value={limit}
          onChange={(e) => {
            setLimit(Number(e.target.value));
            setPage(1);
          }}
        >
          <option value={10}>10 / page</option>
          <option value={25}>25 / page</option>
          <option value={50}>50 / page</option>
        </select>

        <div className="flex items-center text-sm text-gray-500">
          Total:
          <span className="ml-1 font-semibold text-gray-800">{total}</span>
        </div>
      </div>

      {/* Gallery Table */}
      {isLoading ? (
        <Loader />
      ) : (
        <div className={isFetching ? "opacity-60" : ""}>
          <Table
            isSN={false}
            headers={tableHeaders}
            data={tableData}
            pagination={pagination}
            handlePagination={handlePagination}
          />
        </div>
      )}

      {/* Delete Confirmation */}
      <Model
        title="Delete Gallery Image"
        isOpen={deleteId !== null}
        onClose={() => setDeleteId(null)}
      >
        <div className="p-4">
          <p className="text-sm text-gray-600">
            Are you sure you want to delete this gallery image? This action
            cannot be undone.
          </p>

          <div className="mt-6 flex justify-end gap-3">
            <Button
              className="border border-gray-300 px-4 py-2"
              handleClick={() => setDeleteId(null)}
            >
              Cancel
            </Button>

            <Button
              className="bg-red-600 px-4 py-2 text-white"
              handleClick={handleDelete}
              isLoading={isDeleting}
            >
              Delete
            </Button>
          </div>
        </div>
      </Model>
    </div>
  );
};

export default GalleryList;
