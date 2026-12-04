import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaEdit, FaTrash, FaEye, FaEyeSlash } from "react-icons/fa";

import {
  useListPartnersQuery,
  useDeletePartnerMutation,
  useUpdatePartnerStatusMutation,
  type Partner,
} from "@/redux/services/partner";

import { handleError } from "@/utils/responseHandler";
import { IMAGE_BASE_URL } from "@/constants";
import { PARTNERS_ADD_ROUTE, PARTNERS_EDIT_ROUTE } from "@/routes/routeNames";

import PageHeader from "@/components/PageHeader";
import Table from "@/components/Table";
import Model from "@/components/Model";
import Button from "@/components/Button";
import Loader from "@/components/Loader";
import Toast from "@/components/Toast";

const PartnerList = () => {
  const navigate = useNavigate();

  // States
  const [query, setQuery] = useState({
    page: 1,
    limit: 10,
  });

  const [search, setSearch] = useState("");
  const [deleteId, setDeleteId] = useState<number | null>(null);

  // API
  const {
    data: response,
    isLoading,
    refetch,
  } = useListPartnersQuery(undefined);

  const [deletePartner, { isLoading: isDeleting }] = useDeletePartnerMutation();

  const [updateStatus] = useUpdatePartnerStatusMutation();

  const partners: Partner[] = response?.data ?? [];

  // Search partners
  const filteredPartners = useMemo(() => {
    return partners.filter((partner) =>
      partner.name.toLowerCase().includes(search.toLowerCase()),
    );
  }, [partners, search]);

  // Pagination
  const totalPages = Math.max(
    1,
    Math.ceil(filteredPartners.length / query.limit),
  );

  const pagination = {
    total: filteredPartners.length,
    page: query.page,
    limit: query.limit,
    totalPages,
  };

  const paginatedPartners = filteredPartners.slice(
    (query.page - 1) * query.limit,
    query.page * query.limit,
  );

  const handlePagination = (p: Partial<typeof pagination>) => {
    setQuery((prev) => ({
      page: Math.min(
        p.page ?? prev.page,
        Math.max(
          1,
          Math.ceil(filteredPartners.length / (p.limit ?? prev.limit)),
        ),
      ),
      limit: p.limit ?? prev.limit,
    }));
  };

  // Delete partner
  const handleDelete = async () => {
    if (deleteId === null) return;

    try {
      const res = await deletePartner(deleteId).unwrap();

      Toast(res?.message || "Partner deleted successfully", "success");

      setDeleteId(null);

      // Return to a valid page after deletion
      setQuery((prev) => ({
        ...prev,
        page: Math.min(
          prev.page,
          Math.max(1, Math.ceil((filteredPartners.length - 1) / prev.limit)),
        ),
      }));
    } catch (error) {
      handleError({ error });
    }
  };

  // Toggle partner status
  const handleStatusToggle = async (partner: Partner) => {
    try {
      await updateStatus({
        id: partner.id,
        isActive: !partner.isActive,
      }).unwrap();

      Toast("Partner status updated successfully", "success");
    } catch (error) {
      handleError({ error });
    }
  };

  // Table headers
  const headers = [
    "S.N.",
    "Logo",
    "Partner Name",
    "Website",
    "Status",
    "Actions",
  ];

  // Table data
  const tableData = paginatedPartners.map((partner, idx) => [
    <span key={`n-${partner.id}`}>
      {(query.page - 1) * query.limit + idx + 1}
    </span>,

    <div key={`logo-${partner.id}`}>
      {partner.logo ? (
        <img
          src={
            partner.logo.startsWith("http")
              ? partner.logo
              : `${IMAGE_BASE_URL}${partner.logo}`
          }
          alt={partner.name}
          className="w-[60px] h-[45px] object-contain rounded mx-auto"
        />
      ) : (
        <span className="text-gray-400">—</span>
      )}
    </div>,

    <div key={`name-${partner.id}`} className="font-medium">
      {partner.name}
    </div>,

    <div key={`website-${partner.id}`} className="text-xs">
      {partner.website ? (
        <a
          href={
            partner.website.startsWith("http")
              ? partner.website
              : `https://${partner.website}`
          }
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-600 hover:underline"
        >
          {partner.website}
        </a>
      ) : (
        <span className="text-gray-400">—</span>
      )}
    </div>,

    <button
      key={`status-${partner.id}`}
      type="button"
      onClick={() => handleStatusToggle(partner)}
      className={partner.isActive ? "text-green-600" : "text-gray-400"}
      title={partner.isActive ? "Active" : "Inactive"}
    >
      {partner.isActive ? <FaEye /> : <FaEyeSlash />}
    </button>,

    <div
      key={`actions-${partner.id}`}
      className="flex items-center justify-center gap-[10px]"
    >
      <FaEdit
        className="text-primaryColor cursor-pointer"
        title="Edit Partner"
        onClick={() => navigate(PARTNERS_EDIT_ROUTE(partner.id))}
      />

      <FaTrash
        className="text-red-500 cursor-pointer"
        title="Delete Partner"
        onClick={() => setDeleteId(partner.id)}
      />
    </div>,
  ]);

  return (
    <div className="p-[2rem]">
      {/* Page Header */}
      <PageHeader
        hasAddButton
        newButtonText="Add Partner"
        handleNewButton={() => navigate(PARTNERS_ADD_ROUTE)}
        handleReloadButton={() => refetch()}
      />

      {/* Search */}
      <div className="mb-[1rem] flex justify-end">
        <input
          type="text"
          placeholder="Search partner name..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setQuery((prev) => ({
              ...prev,
              page: 1,
            }));
          }}
          className="border border-gray-300 rounded px-3 py-2 w-[20rem] bg-white"
        />
      </div>

      {/* Partners Table */}
      {isLoading ? (
        <Loader />
      ) : (
        <Table
          isSN={false}
          headers={headers}
          data={tableData}
          pagination={pagination}
          handlePagination={handlePagination}
        />
      )}

      {/* Delete Confirmation Modal */}
      <Model
        title="Delete Partner"
        isOpen={deleteId !== null}
        onClose={() => setDeleteId(null)}
      >
        <div className="p-[1rem]">
          <p className="mb-[1.5rem]">
            Are you sure you want to delete this partner? This action cannot be
            undone.
          </p>

          <div className="flex justify-end gap-[1rem]">
            <Button
              className="bg-gray-300 text-black rounded"
              handleClick={() => setDeleteId(null)}
            >
              Cancel
            </Button>

            <Button
              className="bg-red-500 text-white rounded"
              isLoading={isDeleting}
              handleClick={handleDelete}
            >
              Delete
            </Button>
          </div>
        </div>
      </Model>
    </div>
  );
};

export default PartnerList;
