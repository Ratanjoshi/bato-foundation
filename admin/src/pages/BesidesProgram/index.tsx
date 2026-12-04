import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { MdEdit, MdDelete } from "react-icons/md";
import { Eye, EyeOff } from "lucide-react";
import moment from "moment";

import Button from "@/components/Button";
import Input from "@/components/Input";
import Toast from "@/components/Toast";
import PageHeader from "@/components/PageHeader";
import Table from "@/components/Table";
import Model from "@/components/Model";
import Loader from "@/components/Loader";

import { handleError } from "@/utils/responseHandler";

import {
  useListBesidesProgramsQuery,
  useDeleteBesidesProgramMutation,
  usePublishBesidesProgramByIdMutation,
} from "@/redux/services/besidesProgram";

import { BESIDES_PROGRAM_ADD_ROUTE } from "@/routes/routeNames";
import { ICONS } from "./IconPicker";

const BesidesProgramList = () => {
  const navigate = useNavigate();

  // Filters and pagination
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [search, setSearch] = useState("");
  const [isPublished, setIsPublished] = useState<string>("");

  // Delete confirmation
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const { data, isLoading, isFetching, refetch } = useListBesidesProgramsQuery({
    page,
    limit,
    search,
    isPublished,
  });

  const [deleteItem, { isLoading: isDeleting }] =
    useDeleteBesidesProgramMutation();

  const [publishItem] = usePublishBesidesProgramByIdMutation();

  const items = data?.data ?? [];
  const totalPages = data?.meta?.totalPages ?? 1;
  const total = data?.meta?.total ?? 0;

  // Delete item
  const handleDelete = async () => {
    if (deleteId === null) return;

    try {
      const res = await deleteItem(deleteId).unwrap();

      Toast(res?.message || "Deleted successfully", "success");
      setDeleteId(null);
    } catch (error) {
      handleError({ error });
    }
  };

  // Publish / Unpublish item
  const handlePublishToggle = async (id: number) => {
    try {
      const res = await publishItem(id).unwrap();

      Toast(res?.message || "Updated successfully", "success");
    } catch (error) {
      handleError({ error });
    }
  };

  // Table headers
  const tableHeaders = [
    "Icon",
    "Title",
    "Description",
    "Order",
    "Published",
    "Created",
    "Actions",
  ];

  // Table rows
  const tableData = items.map((item: any) => {
    const Icon = ICONS[item.icon] || ICONS.Sparkles;

    return [
      <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-primaryColor text-white">
        <Icon size={16} />
      </span>,

      <span className="font-medium text-gray-800">{item.title || "—"}</span>,

      <span
        className="block max-w-[280px] truncate text-gray-600"
        title={item.description}
      >
        {item.description || "—"}
      </span>,

      <span className="text-center">{item.order ?? "—"}</span>,

      <button
        type="button"
        onClick={() => handlePublishToggle(item.id)}
        className={`inline-flex items-center gap-1 rounded px-3 py-1 text-xs font-medium ${
          item.isPublished
            ? "bg-green-100 text-green-700"
            : "bg-gray-100 text-gray-600"
        }`}
      >
        {item.isPublished ? (
          <>
            <Eye size={13} />
            Published
          </>
        ) : (
          <>
            <EyeOff size={13} />
            Draft
          </>
        )}
      </button>,

      <span className="text-gray-500">
        {item.createdAt ? moment(item.createdAt).format("DD MMM YYYY") : "—"}
      </span>,

      <div className="flex items-center gap-3">
        <button
          type="button"
          title="Edit item"
          onClick={() => navigate(`/admin/besides-program/${item.id}`)}
          className="text-blue-600 hover:text-blue-800"
        >
          <MdEdit size={19} />
        </button>

        <button
          type="button"
          title="Delete item"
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
        newButtonText="Add Item"
        handleNewButton={() => navigate(BESIDES_PROGRAM_ADD_ROUTE)}
        handleReloadButton={refetch}
      />

      {/* Filters */}
      <div className="mb-5 grid grid-cols-1 gap-3 rounded-md border border-gray-200 bg-white p-4 md:grid-cols-4">
        <Input
          placeholder="Search title or description..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />

        <select
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-primaryColor"
          value={isPublished}
          onChange={(e) => {
            setIsPublished(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All</option>
          <option value="true">Published</option>
          <option value="false">Unpublished</option>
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
          Total:{" "}
          <span className="ml-1 font-semibold text-gray-800">{total}</span>
        </div>
      </div>

      {/* Besides Programs Table */}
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
        title="Delete Besides Program"
        isOpen={deleteId !== null}
        onClose={() => setDeleteId(null)}
      >
        <div className="p-4">
          <p className="text-sm text-gray-600">
            Are you sure you want to delete this item? This action cannot be
            undone.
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

export default BesidesProgramList;
