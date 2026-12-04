import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { MdEdit, MdDelete } from "react-icons/md";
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
  useListBatoProgramsQuery,
  useDeleteBatoProgramMutation,
  usePublishBatoProgramByIdMutation,
} from "@/redux/services/batoProgram";

import { BATO_PROGRAM_ADD_ROUTE } from "@/routes/routeNames";
import { IMAGE_BASE_URL } from "@/constants";

const BatoProgramList = () => {
  const navigate = useNavigate();

  // Filters and pagination
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [isPublished, setIsPublished] = useState<string>("");

  // Delete confirmation
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const { data, isLoading, isFetching, refetch } = useListBatoProgramsQuery({
    page,
    limit,
    search,
    status,
    isPublished: isPublished === "" ? undefined : isPublished,
  });

  const [deleteProgram, { isLoading: isDeleting }] =
    useDeleteBatoProgramMutation();

  const [publishProgram] = usePublishBatoProgramByIdMutation();

  const programs = data?.data?.rows ?? [];
  const totalPages = data?.data?.totalPages ?? 1;
  const total = data?.data?.total ?? 0;

  // Delete program
  const handleDelete = async () => {
    if (deleteId === null) return;

    try {
      const res = await deleteProgram(deleteId).unwrap();

      Toast(res?.msg || "Deleted successfully", "success");
      setDeleteId(null);
    } catch (error) {
      handleError({ error });
    }
  };

  // Publish / Unpublish program
  const handlePublishToggle = async (id: number, current: boolean) => {
    try {
      const res = await publishProgram({
        id,
        isPublished: !current,
      }).unwrap();

      Toast(res?.msg || "Updated successfully", "success");
    } catch (error) {
      handleError({ error });
    }
  };

  // Table headers
  const tableHeaders = [
    "Image",
    "Title",
    "Category",
    "Status",
    "Location",
    "Published",
    "Order",
    "Created",
    "Actions",
  ];

  // Table rows
  const tableData = programs.map((program: any) => [
    program.image ? (
      <img
        src={
          program.image.startsWith("http")
            ? program.image
            : `${IMAGE_BASE_URL}${program.image}`
        }
        alt={program.title}
        className="h-11 w-11 rounded object-cover"
      />
    ) : (
      <span className="text-gray-400">—</span>
    ),

    <span
      className="block max-w-[200px] truncate font-medium text-gray-800"
      title={program.title}
    >
      {program.title || "—"}
    </span>,

    program.category || "—",

    <span className="whitespace-nowrap">{program.status || "—"}</span>,

    <span className="block max-w-[160px] truncate" title={program.location}>
      {program.location || "—"}
    </span>,

    <button
      type="button"
      onClick={() => handlePublishToggle(program.id, program.isPublished)}
      className={`rounded px-3 py-1 text-xs font-medium ${
        program.isPublished
          ? "bg-green-100 text-green-700"
          : "bg-gray-100 text-gray-600"
      }`}
    >
      {program.isPublished ? "Published" : "Unpublished"}
    </button>,

    program.order ?? "—",

    program.createdAt ? moment(program.createdAt).format("DD MMM YYYY") : "—",

    <div className="flex items-center gap-3">
      <button
        type="button"
        title="Edit program"
        onClick={() => navigate(`/admin/bato-program/${program.id}`)}
        className="text-blue-600 hover:text-blue-800"
      >
        <MdEdit size={19} />
      </button>

      <button
        type="button"
        title="Delete program"
        onClick={() => setDeleteId(program.id)}
        className="text-red-500 hover:text-red-700"
      >
        <MdDelete size={19} />
      </button>
    </div>,
  ]);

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
        newButtonText="Add Program"
        handleNewButton={() => navigate(BATO_PROGRAM_ADD_ROUTE)}
        handleReloadButton={refetch}
      />

      {/* Filters */}
      <div className="mb-5 grid grid-cols-1 gap-3 rounded-md border border-gray-200 bg-white p-4 md:grid-cols-4">
        <Input
          placeholder="Search title, description, location..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />

        <select
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-primaryColor"
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All Status</option>
          <option value="Ongoing">Ongoing</option>
          <option value="Upcoming">Upcoming</option>
          <option value="Completed">Completed</option>
        </select>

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
      </div>

      {/* Programs Table */}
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
        title="Delete Program"
        isOpen={deleteId !== null}
        onClose={() => setDeleteId(null)}
      >
        <div className="p-4">
          <p className="text-sm text-gray-600">
            Are you sure you want to delete this program? This action cannot be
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

export default BatoProgramList;
