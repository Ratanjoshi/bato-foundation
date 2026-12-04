import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { MdEdit, MdDelete } from "react-icons/md";
import moment from "moment";

import Input from "@/components/Input";
import Button from "@/components/Button";
import Toast from "@/components/Toast";
import PageHeader from "@/components/PageHeader";
import Table from "@/components/Table";
import Model from "@/components/Model";
import Loader from "@/components/Loader";

import { handleError } from "@/utils/responseHandler";

import {
  useListTimelinesQuery,
  useDeleteTimelineMutation,
  usePublishTimelineByIdMutation,
} from "@/redux/store/api";

import { TIMELINE_ADD_ROUTE, TIMELINE_EDIT_ROUTE } from "@/routes/routeNames";

import { IMAGE_BASE_URL } from "@/constants";

const TimelineList = () => {
  const navigate = useNavigate();

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [search, setSearch] = useState("");
  const [isPublished, setIsPublished] = useState<string>("");

  // Delete confirmation modal
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const { data, isLoading, isFetching, refetch } = useListTimelinesQuery({
    page,
    limit,
    search,
    isPublished: isPublished === "" ? undefined : isPublished,
  });

  const [deleteTimeline, { isLoading: isDeleting }] =
    useDeleteTimelineMutation();

  const [publishTimeline] = usePublishTimelineByIdMutation();

  const timelines = data?.data?.rows ?? [];
  const totalPages = data?.data?.totalPages ?? 1;
  const total = data?.data?.total ?? 0;

  // Delete timeline entry
  const handleDelete = async () => {
    if (deleteId === null) return;

    try {
      const res = await deleteTimeline(deleteId).unwrap();

      Toast(res?.msg || "Deleted successfully", "success");
      setDeleteId(null);
    } catch (error) {
      handleError({ error });
    }
  };

  // Publish / Unpublish timeline entry
  const handlePublishToggle = async (id: number, current: boolean) => {
    try {
      const res = await publishTimeline({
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
    "Year",
    "Title",
    "Order",
    "Published",
    "Created",
    "Actions",
  ];

  // Table rows
  const tableData = timelines.map((timeline: any) => [
    timeline.image ? (
      <img
        src={
          timeline.image.startsWith("http")
            ? timeline.image
            : `${IMAGE_BASE_URL}${timeline.image}`
        }
        alt={timeline.title}
        className="h-11 w-11 rounded object-cover"
      />
    ) : (
      <span className="text-gray-400">—</span>
    ),

    <span className="font-semibold text-accent">{timeline.year || "—"}</span>,

    <span className="block max-w-[220px] truncate" title={timeline.title}>
      {timeline.title || "—"}
    </span>,

    timeline.order ?? "—",

    <button
      type="button"
      onClick={() => handlePublishToggle(timeline.id, timeline.isPublished)}
      className={`rounded px-3 py-1 text-xs font-medium ${
        timeline.isPublished
          ? "bg-green-100 text-green-700"
          : "bg-gray-100 text-gray-600"
      }`}
    >
      {timeline.isPublished ? "Published" : "Unpublished"}
    </button>,

    timeline.createdAt ? moment(timeline.createdAt).format("DD MMM YYYY") : "—",

    <div className="flex items-center gap-3">
      <button
        type="button"
        title="Edit timeline"
        onClick={() => navigate(TIMELINE_EDIT_ROUTE(timeline.id))}
        className="text-blue-600 hover:text-blue-800"
      >
        <MdEdit size={19} />
      </button>

      <button
        type="button"
        title="Delete timeline"
        onClick={() => setDeleteId(timeline.id)}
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
        newButtonText="Add Milestone"
        handleNewButton={() => navigate(TIMELINE_ADD_ROUTE)}
        handleReloadButton={refetch}
      />

      {/* Filters */}
      <div className="mb-5 grid grid-cols-1 gap-3 rounded-md border border-gray-200 bg-white p-4 md:grid-cols-3">
        <Input
          placeholder="Search title, year, description..."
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
          <option value="">All Status</option>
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

      {/* Timeline Table */}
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
        title="Delete Timeline Entry"
        isOpen={deleteId !== null}
        onClose={() => setDeleteId(null)}
      >
        <div className="p-4">
          <p className="text-sm text-gray-600">
            Are you sure you want to delete this timeline entry? This action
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

export default TimelineList;
