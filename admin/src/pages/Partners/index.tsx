import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { MdAdd, MdDelete, MdEdit } from "react-icons/md";

import Button from "@/components/Button";
import Toast from "@/components/Toast";

import { handleError } from "@/utils/responseHandler";

import {
  useListPartnersQuery,
  useDeletePartnerMutation,
  useUpdatePartnerStatusMutation,
  type Partner,
} from "@/redux/services/partner";

import { PARTNERS_ADD_ROUTE, PARTNERS_EDIT_ROUTE } from "@/routes/routeNames";

import { IMAGE_BASE_URL } from "@/constants";

const PartnerList = () => {
  const navigate = useNavigate();

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const { data, isLoading, isFetching } = useListPartnersQuery(undefined);

  const [deletePartner] = useDeletePartnerMutation();
  const [updateStatus] = useUpdatePartnerStatusMutation();

  const partners: Partner[] = data?.data ?? [];

  // Search partners
  const filteredPartners = useMemo(() => {
    return partners.filter((partner) =>
      partner.name.toLowerCase().includes(search.toLowerCase()),
    );
  }, [partners, search]);

  // Pagination
  const totalPages = Math.max(1, Math.ceil(filteredPartners.length / limit));

  const paginatedPartners = filteredPartners.slice(
    (page - 1) * limit,
    page * limit,
  );

  // Delete partner
  const handleDelete = async (id: number) => {
    if (!window.confirm("Are you sure you want to delete this partner?")) {
      return;
    }

    try {
      const response = await deletePartner(id).unwrap();

      Toast(response?.message || "Partner deleted successfully", "success");
    } catch (error) {
      handleError({ error });
    }
  };

  // Change partner status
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

  return (
    <div className="w-full p-6">
      {/* Header */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Partners</h1>

          <p className="mt-1 text-sm text-gray-500">
            Manage partner names, logos, and website links.
          </p>
        </div>

        <Button
          handleClick={() => navigate(PARTNERS_ADD_ROUTE)}
          className="flex items-center gap-2 bg-primaryColor px-4 py-2 text-white"
        >
          <MdAdd size={20} />
          Add Partner
        </Button>
      </div>

      {/* Search and Limit */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <input
          type="text"
          placeholder="Search partner name..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          className="w-full max-w-sm rounded border px-3 py-2 outline-none focus:border-primary"
        />

        <select
          value={limit}
          onChange={(e) => {
            setLimit(Number(e.target.value));
            setPage(1);
          }}
          className="rounded border px-3 py-2"
        >
          <option value={10}>10 / page</option>
          <option value={25}>25 / page</option>
          <option value={50}>50 / page</option>
        </select>
      </div>

      {/* Partners Table */}
      <div className="overflow-x-auto rounded bg-white shadow">
        <table className="w-full text-sm">
          <thead className="bg-[#f3f7fa] text-left">
            <tr>
              <th className="p-3">Logo</th>
              <th className="p-3">Partner Name</th>
              <th className="p-3">Website</th>
              <th className="p-3">Status</th>
              <th className="p-3">Actions</th>
            </tr>
          </thead>

          <tbody>
            {isLoading || isFetching ? (
              <tr>
                <td colSpan={5} className="p-6 text-center">
                  Loading...
                </td>
              </tr>
            ) : paginatedPartners.length === 0 ? (
              <tr>
                <td colSpan={5} className="p-6 text-center">
                  No partners found.
                </td>
              </tr>
            ) : (
              paginatedPartners.map((partner) => (
                <tr key={partner.id} className="border-t">
                  {/* Logo - same handling as BATO Program */}
                  <td className="p-3">
                    {partner.logo ? (
                      <img
                        src={
                          partner.logo.startsWith("http")
                            ? partner.logo
                            : `${IMAGE_BASE_URL}${partner.logo}`
                        }
                        alt={partner.name}
                        className="h-12 w-12 rounded object-contain"
                      />
                    ) : (
                      <span className="text-gray-400">—</span>
                    )}
                  </td>

                  <td className="p-3 font-medium">{partner.name}</td>

                  <td className="p-3">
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
                  </td>

                  {/* Status */}
                  <td className="p-3">
                    <button
                      type="button"
                      onClick={() => handleStatusToggle(partner)}
                      className={`rounded px-3 py-1 text-xs ${
                        partner.isActive
                          ? "bg-green-100 text-green-700"
                          : "bg-gray-200 text-gray-700"
                      }`}
                    >
                      {partner.isActive ? "Active" : "Inactive"}
                    </button>
                  </td>

                  {/* Actions */}
                  <td className="p-3">
                    <div className="flex gap-2">
                      <button
                        type="button"
                        className="text-blue-600"
                        title="Edit Partner"
                        onClick={() =>
                          navigate(PARTNERS_EDIT_ROUTE(partner.id))
                        }
                      >
                        <MdEdit size={18} />
                      </button>

                      <button
                        type="button"
                        className="text-red-600"
                        title="Delete Partner"
                        onClick={() => handleDelete(partner.id)}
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
      <div className="mt-4 flex items-center justify-between">
        <span className="text-sm text-gray-600">
          Page {page} of {totalPages}
        </span>

        <div className="flex gap-2">
          <Button
            className="rounded border px-3 py-1"
            handleClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page <= 1}
          >
            Prev
          </Button>

          <Button
            className="rounded border px-3 py-1"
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

export default PartnerList;
