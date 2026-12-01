import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";

import Button from "@/components/Button";
import MediaComponent from "@/components/MediaComponent";
import ImageInputUIComponent from "@/components/ImageInputUIComponent";

import { useSingleImageHandler } from "@/hooks/useImageHandler";
import { handleError } from "@/utils/responseHandler";
import Toast from "@/components/Toast";

import {
  useCreatePartnerMutation,
  useGetPartnerByIdQuery,
  useUpdatePartnerMutation,
} from "@/redux/services/partner";

import { PARTNERS_LIST_ROUTE } from "@/routes/routeNames";

interface PartnerFormValues {
  name: string;
  logo: string;
  website: string;
  isActive: boolean;
}

const AddEditPartner = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();

  const isEdit = Boolean(id);

  const { data: partnerResponse, isLoading: isFetching } =
    useGetPartnerByIdQuery(id!, {
      skip: !isEdit,
    });

  const partner = partnerResponse?.data;

  const [createPartner, { isLoading: isCreating }] = useCreatePartnerMutation();

  const [updatePartner, { isLoading: isUpdating }] = useUpdatePartnerMutation();

  const {
    register,
    handleSubmit,
    setValue,
    getValues,
    reset,
    formState: { errors },
  } = useForm<PartnerFormValues>({
    defaultValues: {
      name: "",
      logo: "",
      website: "",
      isActive: true,
    },
  });

  // Logo selection - same as BATO Program
  const {
    imageUrl,
    handleConfirmImage,
    isImageModelOpen,
    setIsImageModelOpen,
  } = useSingleImageHandler(setValue, getValues, "logo");

  // Load existing partner details
  useEffect(() => {
    if (isEdit && partner) {
      reset({
        name: partner.name ?? "",
        logo: partner.logo ?? "",
        website: partner.website ?? "",
        isActive: partner.isActive ?? true,
      });
    }
  }, [partner, isEdit, reset]);

  // Submit form
  const onSubmit = async (values: PartnerFormValues) => {
    try {
      const body = {
        name: values.name.trim(),
        logo: values.logo || null,
        website: values.website.trim() || null,
        isActive: values.isActive,
      };

      if (isEdit && id) {
        const res = await updatePartner({
          id,
          body,
        }).unwrap();

        Toast(res?.message || "Partner updated successfully", "success");
      } else {
        const res = await createPartner(body).unwrap();

        Toast(res?.message || "Partner created successfully", "success");
      }

      navigate(PARTNERS_LIST_ROUTE);
    } catch (error) {
      handleError({ error });
    }
  };

  // Loading
  if (isEdit && isFetching) {
    return <div className="p-6">Loading partner details...</div>;
  }

  if (isEdit && !partner && partnerResponse) {
    return (
      <div className="p-6">
        <p className="text-red-600">Partner not found.</p>

        <button
          type="button"
          onClick={() => navigate(PARTNERS_LIST_ROUTE)}
          className="mt-4 rounded bg-gray-200 px-4 py-2"
        >
          Back to Partners
        </button>
      </div>
    );
  }

  return (
    <div className="w-full p-6">
      <h1 className="mb-4 text-xl font-semibold">
        {isEdit ? "Edit Partner" : "Add Partner"}
      </h1>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="max-w-3xl space-y-6 rounded bg-white p-6 shadow"
      >
        {/* Partner Name */}
        <div>
          <label className="input-label">
            Partner Name <span className="text-red-500">*</span>
          </label>

          <input
            {...register("name", {
              required: "Partner name is required",
              validate: (value) =>
                value.trim().length > 0 || "Partner name is required",
            })}
            type="text"
            placeholder="Enter partner name"
            className="w-full rounded-md border border-gray-300 px-4 py-3 outline-none focus:border-primary"
          />

          {errors.name && (
            <span className="input-error">{errors.name.message}</span>
          )}
        </div>

        {/* Partner Logo */}
        <div>
          <label className="input-label">Partner Logo</label>

          <input type="hidden" {...register("logo")} />

          <MediaComponent
            title={
              <ImageInputUIComponent
                type="large"
                error=""
                image={imageUrl || undefined}
              />
            }
            isMultiSelect={false}
            open={isImageModelOpen}
            setOpen={setIsImageModelOpen}
            handleConfirmImage={handleConfirmImage}
          />

          <p className="mt-2 text-xs text-gray-500">
            Select the partner logo from your media library.
          </p>
        </div>

        {/* Website */}
        <div>
          <label className="input-label">Website URL</label>

          <input
            {...register("website", {
              validate: (value) => {
                if (!value.trim()) return true;

                try {
                  const url = value.startsWith("http")
                    ? value
                    : `https://${value}`;

                  new URL(url);
                  return true;
                } catch {
                  return "Please enter a valid website URL";
                }
              },
            })}
            type="text"
            placeholder="https://example.com"
            className="w-full rounded-md border border-gray-300 px-4 py-3 outline-none focus:border-primary"
          />

          {errors.website && (
            <span className="input-error">{errors.website.message}</span>
          )}
        </div>

        {/* Active Status */}
        <div className="flex items-center gap-3">
          <input
            type="checkbox"
            id="isActive"
            {...register("isActive")}
            className="h-4 w-4 cursor-pointer"
          />

          <label htmlFor="isActive" className="cursor-pointer text-sm">
            Active partner
          </label>
        </div>

        {/* Buttons */}
        <div className="flex gap-3 border-t border-gray-100 pt-5">
          <Button
            type="submit"
            isLoading={isCreating || isUpdating}
            disabled={isCreating || isUpdating}
            className="bg-primaryColor px-6 py-2 text-white"
          >
            {isEdit ? "Update Partner" : "Create Partner"}
          </Button>

          <Button
            type="button"
            handleClick={() => navigate(PARTNERS_LIST_ROUTE)}
            className="border px-6 py-2"
          >
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
};

export default AddEditPartner;
