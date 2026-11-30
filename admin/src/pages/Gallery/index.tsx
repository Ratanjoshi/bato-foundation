import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { MdAdd, MdEdit, MdDelete } from "react-icons/md";
import moment from "moment";
import Button from "@/components/Button";
import Toast from "@/components/Toast";
import { handleError } from "@/utils/responseHandler";
import { IMAGE_BASE_URL } from "@/constants";
import {
  useListGalleryQuery,
  useDeleteGalleryMutation,
  type GalleryItem,
} from "@/redux/services/gallery";
import { GALLERY_ADD_ROUTE } from "@/routes/routeNames";

const resolveImageSrc = (src?: string | null): string => {
  if (!src) return "";
  let cleaned = src.trim();

  // Fix accidental double origin like "http://localhost:8080/http://localhost:8080/..."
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
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [category, setCategory] = useState("");

  const { data, isLoading, isFetching } = useListGalleryQuery({
    page,
    limit,
    category,
  });

  const [deleteGallery] = useDeleteGalleryMutation();

  const items: GalleryItem[] = data?.data?.items ?? data?.data?.rows ?? [];
  const totalPages = data?.data?.totalPages ?? 1;

  const handleDelete = async (id: number) => {
    if (!window.confirm("Delete this gallery image?")) return;
    try {
      const res = await deleteGallery(id).unwrap();
      Toast(res?.message || "Deleted successfully", "success");
    } catch (error) {
      handleError({ error });
    }
  };

  return (
    <div className="w-full">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-xl font-semibold">Donation Gallery</h1>
        <Button
          className="bg-primaryColor text-white px-4 py-2 rounded flex items-center gap-2"
          leftSection={<MdAdd />}
          handleClick={() => navigate(GALLERY_ADD_ROUTE)}
        >
          Add Image
        </Button>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-4">
        <select
          className="border rounded px-3 py-2"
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
          className="border rounded px-3 py-2"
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
      </div>

      {/* Table */}
      <div className="overflow-x-auto bg-white rounded shadow">
        <table className="w-full text-sm">
          <thead className="bg-[#f3f7fa] text-left">
            <tr>
              <th className="p-3">Image</th>
              <th className="p-3">Caption</th>
              <th className="p-3">Category</th>
              <th className="p-3">Created</th>
              <th className="p-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading || isFetching ? (
              <tr>
                <td colSpan={5} className="text-center p-6">
                  Loading...
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={5} className="text-center p-6">
                  No gallery items found.
                </td>
              </tr>
            ) : (
              items.map((item) => {
                const imgSrc = resolveImageSrc(item.src);
                return (
                  <tr key={item.id} className="border-t">
                    <td className="p-3">
                      {imgSrc ? (
                        <img
                          src={imgSrc}
                          alt={item.caption}
                          crossOrigin="anonymous"
                          className="h-12 w-12 object-cover rounded"
                        />
                      ) : (
                        <span className="text-gray-400">—</span>
                      )}
                    </td>
                    <td className="p-3 font-medium">{item.caption}</td>
                    <td className="p-3">
                      <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded">
                        {item.category}
                      </span>
                    </td>
                    <td className="p-3">
                      {item.createdAt
                        ? moment(item.createdAt).format("DD MMM YYYY")
                        : "—"}
                    </td>
                    <td className="p-3">
                      <div className="flex gap-2">
                        <button
                          type="button"
                          className="text-blue-600"
                          onClick={() => navigate(`/admin/gallery/${item.id}`)}
                        >
                          <MdEdit size={18} />
                        </button>
                        <button
                          type="button"
                          className="text-red-600"
                          onClick={() => handleDelete(item.id)}
                        >
                          <MdDelete size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex justify-between items-center mt-4">
        <span className="text-sm text-gray-600">
          Page {page} of {totalPages}
        </span>
        <div className="flex gap-2">
          <Button
            type="button"
            className="px-3 py-1 border rounded"
            handleClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page <= 1}
          >
            Prev
          </Button>
          <Button
            type="button"
            className="px-3 py-1 border rounded"
            handleClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page >= totalPages}
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  );
};

export default GalleryList;
