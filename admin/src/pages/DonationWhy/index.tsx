import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { MdAdd, MdEdit, MdDelete } from "react-icons/md";
import moment from "moment";

import Button from "@/components/Button";
import Input from "@/components/Input";
import Toast from "@/components/Toast";

import { handleError } from "@/utils/responseHandler";
import { IMAGE_BASE_URL } from "@/constants";

import {
  useListDonationWhyQuery,
  useDeleteDonationWhyMutation,
  usePublishDonationWhyMutation,
} from "@/redux/services/donationWhy";

import { DONATION_WHY_ADD_ROUTE } from "@/routes/routeNames";

const DonationWhyList = () => {
  const navigate = useNavigate();

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [search, setSearch] = useState("");
  const [isPublished, setIsPublished] = useState("");

  const { data, isLoading, isFetching } = useListDonationWhyQuery({
    page,
    limit,
    search,
    isPublished: isPublished === "" ? undefined : isPublished,
  });

  const [deleteDonationWhy] = useDeleteDonationWhyMutation();
  const [publishDonationWhy] = usePublishDonationWhyMutation();

  // Support the items/pagination response from the Donation Why service.
  const donationItems = data?.data?.items ?? data?.data?.rows ?? [];

  const totalPages =
    data?.data?.pagination?.totalPages ?? data?.data?.totalPages ?? 1;

  const handleDelete = async (id: number) => {
    if (!window.confirm("Are you sure you want to delete this card?")) {
      return;
    }

    try {
      const res = await deleteDonationWhy(id).unwrap();

      Toast(res?.msg || "Deleted successfully", "success");
    } catch (error) {
      handleError({ error });
    }
  };

  const handlePublishToggle = async (id: number, current: boolean) => {
    try {
      const res = await publishDonationWhy({
        id,
        isPublished: !current,
      }).unwrap();

      Toast(res?.msg || "Publication status updated", "success");
    } catch (error) {
      handleError({ error });
    }
  };

  const getImageUrl = (image?: string | null) => {
    if (!image) return "";

    if (image.startsWith("http")) {
      return image;
    }

    return `${IMAGE_BASE_URL.replace(/\/+$/, "")}/${image.replace(/^\/+/, "")}`;
  };

  return (
    <div className="w-full">
      {/* Heading */}
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-xl font-semibold">Why Donate Cards</h1>

        <Button
          className="bg-primaryColor text-white px-4 py-2 rounded"
          leftSection={<MdAdd />}
          handleClick={() => navigate(DONATION_WHY_ADD_ROUTE)}
        >
          Add Card
        </Button>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
        <Input
          placeholder="Search by title, tag or description"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />

        <select
          className="border rounded px-3 py-2"
          value={isPublished}
          onChange={(e) => {
            setIsPublished(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All Cards</option>
          <option value="true">Published</option>
          <option value="false">Unpublished</option>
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
              <th className="p-3">Tag</th>
              <th className="p-3">Title</th>
              <th className="p-3">Description</th>
              <th className="p-3">Order</th>
              <th className="p-3">Published</th>
              <th className="p-3">Created</th>
              <th className="p-3">Actions</th>
            </tr>
          </thead>

          <tbody>
            {isLoading || isFetching ? (
              <tr>
                <td colSpan={8} className="text-center p-6">
                  Loading...
                </td>
              </tr>
            ) : donationItems.length === 0 ? (
              <tr>
                <td colSpan={8} className="text-center p-6">
                  No Donation Why cards found.
                </td>
              </tr>
            ) : (
              donationItems.map((item: any) => (
                <tr key={item.id} className="border-t">
                  <td className="p-3">
                    {item.image ? (
                      <img
                        src={getImageUrl(item.image)}
                        alt={item.alt || item.title}
                        className="h-12 w-12 object-cover rounded"
                      />
                    ) : (
                      <span className="text-gray-400">No image</span>
                    )}
                  </td>

                  <td className="p-3">{item.tag}</td>

                  <td className="p-3 font-medium">{item.title}</td>

                  <td className="p-3 max-w-[250px]">
                    <p className="line-clamp-2">{item.desc}</p>
                  </td>

                  <td className="p-3">{item.order}</td>

                  <td className="p-3">
                    <button
                      onClick={() =>
                        handlePublishToggle(item.id, item.isPublished)
                      }
                      className={`px-2 py-1 rounded text-xs ${
                        item.isPublished
                          ? "bg-green-100 text-green-700"
                          : "bg-gray-200 text-gray-700"
                      }`}
                    >
                      {item.isPublished ? "Published" : "Unpublished"}
                    </button>
                  </td>

                  <td className="p-3">
                    {item.createdAt
                      ? moment(item.createdAt).format("DD MMM YYYY")
                      : "—"}
                  </td>

                  <td className="p-3">
                    <div className="flex gap-2">
                      <button
                        className="text-blue-600"
                        title="Edit"
                        onClick={() =>
                          navigate(`/admin/donation-why/${item.id}`)
                        }
                      >
                        <MdEdit size={18} />
                      </button>

                      <button
                        className="text-red-600"
                        title="Delete"
                        onClick={() => handleDelete(item.id)}
                      >
                        <MdDelete size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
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
            className="px-3 py-1 border rounded"
            handleClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page <= 1}
          >
            Prev
          </Button>

          <Button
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

export default DonationWhyList;
