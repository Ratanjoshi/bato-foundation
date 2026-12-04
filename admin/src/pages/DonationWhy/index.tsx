import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { MdEdit, MdDelete } from "react-icons/md";
import moment from "moment";

import Button from "@/components/Button";
import Input from "@/components/Input";
import PageHeader from "@/components/PageHeader";
import Table from "@/components/Table";
import Model from "@/components/Model";
import Loader from "@/components/Loader";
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
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const { data, isLoading, isFetching } = useListDonationWhyQuery({
    page,
    limit,
    search,
    isPublished: isPublished === "" ? undefined : isPublished,
  });

  const [deleteDonationWhy, { isLoading: isDeleting }] =
    useDeleteDonationWhyMutation();

  const [publishDonationWhy] = usePublishDonationWhyMutation();

  const donationItems = data?.data?.items ?? data?.data?.rows ?? [];

  const totalPages =
    data?.data?.pagination?.totalPages ?? data?.data?.totalPages ?? 1;

  const total =
    data?.data?.pagination?.total ?? data?.data?.total ?? donationItems.length;

  const getImageUrl = (image?: string | null) => {
    if (!image) return "";

    if (image.startsWith("http")) {
      return image;
    }

    return `${IMAGE_BASE_URL.replace(/\/+$/, "")}/${image.replace(/^\/+/, "")}`;
  };

  const handleDelete = async () => {
    if (!deleteId) return;

    try {
      const res = await deleteDonationWhy(deleteId).unwrap();

      Toast(res?.msg || "Deleted successfully", "success");
      setDeleteId(null);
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

  const tableData = donationItems.map((item: any) => [
    <div key="image">
      {item.image ? (
        <img
          src={getImageUrl(item.image)}
          alt={item.alt || item.title}
          className="h-12 w-12 rounded object-cover"
        />
      ) : (
        <span className="text-gray-400">No image</span>
      )}
    </div>,

    item.tag || "—",

    <span key="title" className="font-medium">
      {item.title || "—"}
    </span>,

    <p key="description" className="max-w-[250px] line-clamp-2">
      {item.desc || "—"}
    </p>,

    item.order ?? "—",

    <button
      key="published"
      type="button"
      onClick={() => handlePublishToggle(item.id, item.isPublished)}
      className={`rounded px-2 py-1 text-xs ${
        item.isPublished
          ? "bg-green-100 text-green-700"
          : "bg-gray-200 text-gray-700"
      }`}
    >
      {item.isPublished ? "Published" : "Unpublished"}
    </button>,

    item.createdAt ? moment(item.createdAt).format("DD MMM YYYY") : "—",

    <div key="actions" className="flex items-center gap-2">
      <button
        type="button"
        title="Edit"
        className="text-blue-600"
        onClick={() => navigate(`/admin/donation-why/${item.id}`)}
      >
        <MdEdit size={18} />
      </button>

      <button
        type="button"
        title="Delete"
        className="text-red-600"
        onClick={() => setDeleteId(item.id)}
      >
        <MdDelete size={18} />
      </button>
    </div>,
  ]);

  return (
    <div className="w-full">
      <PageHeader
        title="Why Donate Cards"
        hasAddButton
        newButtonText="Add Card"
        handleNewButton={() => navigate(DONATION_WHY_ADD_ROUTE)}
        handleReloadButton={() => {
          setPage(1);
        }}
      />

      {/* Filters */}
      <div className="mb-4 grid grid-cols-1 gap-3 md:grid-cols-3">
        <Input
          placeholder="Search by title, tag or description"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />

        <select
          className="rounded border px-3 py-2"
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
          className="rounded border px-3 py-2"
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
      {isLoading ? (
        <Loader />
      ) : (
        <div className={isFetching ? "opacity-60" : ""}>
          <Table
            isSN={false}
            headers={[
              "Image",
              "Tag",
              "Title",
              "Description",
              "Order",
              "Published",
              "Created",
              "Actions",
            ]}
            data={tableData}
            pagination={{
              page,
              limit,
              total,
              totalPages,
            }}
            handlePagination={({ page, limit }) => {
              setPage(page);
              setLimit(limit);
            }}
          />
        </div>
      )}

      {/* Delete Confirmation */}
      <Model
        title="Delete Donation Why Card"
        isOpen={deleteId !== null}
        onClose={() => setDeleteId(null)}
      >
        <div className="space-y-4">
          <p className="text-sm text-gray-600">
            Are you sure you want to delete this card? This action cannot be
            undone.
          </p>

          <div className="flex justify-end gap-2">
            <Button
              className="rounded border px-4 py-2"
              handleClick={() => setDeleteId(null)}
              disabled={isDeleting}
            >
              Cancel
            </Button>

            <Button
              className="rounded bg-red-600 px-4 py-2 text-white"
              handleClick={handleDelete}
              isLoading={isDeleting}
              disabled={isDeleting}
            >
              Delete
            </Button>
          </div>
        </div>
      </Model>
    </div>
  );
};

export default DonationWhyList;
