import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { useNavigate, useParams } from "react-router-dom";
import { MdPhotoLibrary, MdClose } from "react-icons/md";

import Button from "@/components/Button";
import Input from "@/components/Input";
import MediaComponent from "@/components/MediaComponent";
import { useSingleImageHandler } from "@/hooks/useImageHandler";

import { handleError, handleResponse } from "@/utils/responseHandler";
import { IMAGE_BASE_URL } from "@/constants";

import {
  useCreateGalleryMutation,
  useGetGalleryByIdQuery,
  useUpdateGalleryMutation,
  type GalleryFormPayload,
} from "@/redux/services/gallery";

import { GALLERY_LIST_ROUTE } from "@/routes/routeNames";

const normalizeMediaPath = (value?: string | null): string => {
  if (!value) return "";
  let cleaned = value.trim();

  // Fix accidental double origin like "http://localhost:8080/http://localhost:8080/..."
  cleaned = cleaned.replace(/^(https?:\/\/[^/]+)\/(https?:\/\/)/i, "$2");

  const base = (IMAGE_BASE_URL || "").replace(/\/+$/, "");
  if (base && cleaned.startsWith(base)) {
    cleaned = cleaned.slice(base.length);
  }

  return cleaned.replace(/^\/+/, "");
};

const resolveMediaSrc = (value?: string | null): string => {
  if (!value) return "";
  let cleaned = value.trim();

  cleaned = cleaned.replace(/^(https?:\/\/[^/]+)\/(https?:\/\/)/i, "$2");

  if (/^(https?:\/\/|blob:|data:)/i.test(cleaned)) {
    return cleaned;
  }

  const base = (IMAGE_BASE_URL || "").replace(/\/+$/, "");
  const path = cleaned.replace(/^\/+/, "");
  return base ? `${base}/${path}` : `/${path}`;
};

const AddEditGallery = () => {
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const { data: detail, isLoading: isLoadingDetail } = useGetGalleryByIdQuery(
    id!,
    { skip: !isEdit },
  );

  const [createGallery, { isLoading: isCreating }] = useCreateGalleryMutation();
  const [updateGallery, { isLoading: isUpdating }] = useUpdateGalleryMutation();

  const isSubmitting = isCreating || isUpdating;

  const {
    register,
    handleSubmit,
    setValue,
    getValues,
    watch,
    reset,
    formState: { errors },
  } = useForm<GalleryFormPayload>({
    defaultValues: {
      src: "",
      caption: "",
      category: "",
    },
  });

  const watchedSrc = watch("src");

  const {
    imageUrl,
    handleConfirmImage,
    isImageModelOpen,
    setIsImageModelOpen,
  } = useSingleImageHandler(setValue, getValues, "src");

  const onConfirmMedia = () => {
    handleConfirmImage();
    const current = normalizeMediaPath(getValues("src"));
    setValue("src", current, { shouldValidate: true });
  };

  useEffect(() => {
    if (isEdit && detail?.data) {
      const d = detail.data;
      reset({
        src: normalizeMediaPath(d.src),
        caption: d.caption ?? "",
        category: d.category ?? "",
      });
    }
  }, [detail, isEdit, reset]);

  const onSubmit = async (values: GalleryFormPayload) => {
    if (isSubmitting) return;

    try {
      const payload: GalleryFormPayload = {
        ...values,
        caption: values.caption.trim(),
        category: values.category.trim(),
        src: normalizeMediaPath(values.src),
      };

      const res =
        isEdit && id
          ? await updateGallery({ id, body: payload }).unwrap()
          : await createGallery(payload).unwrap();

      // Backend returns 201 Created with { title, message, data: { id, ... } }
      const normalizedRes = {
        ...res,
        success: res?.success ?? Boolean(res?.data),
      };

      handleResponse({
        res: normalizedRes,
        onSuccess: () => navigate(GALLERY_LIST_ROUTE, { replace: true }),
      });
    } catch (error) {
      console.error("Gallery save failed:", error);
      handleError({ error });
    }
  };

  if (isEdit && isLoadingDetail) {
    return <div className="p-6">Loading...</div>;
  }

  const activeRawSrc = imageUrl || watchedSrc;
  const previewSrc = resolveMediaSrc(activeRawSrc);

  return (
    <div className="w-full">
      <h1 className="text-xl font-semibold mb-4">
        {isEdit ? "Edit Gallery Image" : "Add Gallery Image"}
      </h1>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="bg-white p-6 rounded shadow space-y-6"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="Caption"
            isRequired
            placeholder="e.g. Building a school in Nepal"
            {...register("caption", {
              required: "Caption is required",
              validate: (v) => v.trim().length > 0 || "Caption cannot be empty",
            })}
            error={errors.caption}
          />

          <Input
            label="Category"
            isRequired
            placeholder="e.g. Education, Health"
            {...register("category", {
              required: "Category is required",
              validate: (v) =>
                v.trim().length > 0 || "Category cannot be empty",
            })}
            error={errors.category}
          />
        </div>

        <div>
          <label className="input-label block mb-2">
            Gallery Image <span className="text-red-500">*</span>
          </label>
          <input
            type="hidden"
            {...register("src", { required: "Image is required" })}
          />

          <div className="flex flex-wrap items-center gap-3 mb-3">
            <MediaComponent
              title={
                <span className="inline-flex items-center gap-2 px-4 py-2 rounded bg-primaryColor text-white text-sm font-medium cursor-pointer">
                  <MdPhotoLibrary size={18} />
                  {previewSrc ? "Change Image" : "Choose from Media"}
                </span>
              }
              isMultiSelect={false}
              open={isImageModelOpen}
              setOpen={setIsImageModelOpen}
              handleConfirmImage={onConfirmMedia}
            />

            {previewSrc && (
              <button
                type="button"
                onClick={() =>
                  setValue("src", "", {
                    shouldValidate: true,
                    shouldDirty: true,
                  })
                }
                className="inline-flex items-center gap-1 px-3 py-2 rounded border text-sm text-red-600 hover:bg-red-50"
              >
                <MdClose size={16} />
                Remove
              </button>
            )}
          </div>

          {previewSrc ? (
            <div className="relative w-full max-w-md rounded-xl overflow-hidden border border-slate-200 bg-slate-50">
              <img
                src={previewSrc}
                alt="Gallery preview"
                crossOrigin="anonymous"
                className="w-full h-56 object-cover"
              />
            </div>
          ) : (
            <div
              onClick={() => setIsImageModelOpen(true)}
              className="cursor-pointer max-w-md rounded-xl border-2 border-dashed border-slate-300 hover:border-primaryColor p-8 text-center transition"
            >
              <MdPhotoLibrary className="mx-auto h-8 w-8 text-slate-400 mb-2" />
              <p className="text-sm font-medium text-slate-700">
                Click to select an image from Media Library
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Upload or choose an existing image in folders
              </p>
            </div>
          )}

          {errors.src && (
            <span className="input-error block mt-1 text-red-500 text-sm">
              {errors.src.message}
            </span>
          )}
        </div>

        <div className="flex gap-3 pt-2">
          <Button
            type="submit"
            disabled={isSubmitting}
            isLoading={isSubmitting}
            className="bg-primaryColor text-white px-6 py-2 rounded"
          >
            {isEdit ? "Update" : "Create"}
          </Button>

          <Button
            type="button"
            disabled={isSubmitting}
            className="border px-6 py-2 rounded"
            handleClick={() => navigate(GALLERY_LIST_ROUTE)}
          >
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
};

export default AddEditGallery;
