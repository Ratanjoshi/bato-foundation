import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { useNavigate, useParams } from "react-router-dom";

import Button from "@/components/Button";
import Input from "@/components/Input";
import MediaComponent from "@/components/MediaComponent";
import ImageInputUIComponent from "@/components/ImageInputUIComponent";
import { useSingleImageHandler } from "@/hooks/useImageHandler";

import { handleError, handleResponse } from "@/utils/responseHandler";
import { IMAGE_BASE_URL } from "@/constants";

import {
  useCreateDonationWhyMutation,
  useGetDonationWhyByIdQuery,
  useUpdateDonationWhyMutation,
  type DonationWhyFormPayload,
} from "@/redux/services/donationWhy";

import { DONATION_WHY_LIST_ROUTE } from "@/routes/routeNames";

type DonationWhyFormValues = {
  tag: string;
  title: string;
  desc: string;
  pointsText: string;
  image: string;
  alt: string;
  isPublished: boolean;
  order: number;
};

const cleanSrcPath = (value?: string | null): string => {
  if (!value) return "";

  let cleaned = value.trim();

  // Remove accidental duplicated backend origins.
  cleaned = cleaned.replace(/^(https?:\/\/[^/]+)\/(https?:\/\/)/i, "$2");

  const base = (IMAGE_BASE_URL || "").replace(/\/+$/, "");

  if (base && cleaned.startsWith(base)) {
    cleaned = cleaned.slice(base.length);
  }

  return cleaned.replace(/^\/+/, "");
};

const AddEditDonationWhy = () => {
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const { data: detail, isLoading: isLoadingDetail } =
    useGetDonationWhyByIdQuery(id!, {
      skip: !isEdit,
    });

  const [createDonationWhy, { isLoading: isCreating }] =
    useCreateDonationWhyMutation();

  const [updateDonationWhy, { isLoading: isUpdating }] =
    useUpdateDonationWhyMutation();

  const {
    register,
    handleSubmit,
    setValue,
    getValues,
    watch,
    reset,
    formState: { errors },
  } = useForm<DonationWhyFormValues>({
    defaultValues: {
      tag: "",
      title: "",
      desc: "",
      pointsText: "",
      image: "",
      alt: "",
      isPublished: false,
      order: 0,
    },
  });

  const watchedImage = watch("image");

  // Existing image selection component.
  const {
    imageUrl,
    handleConfirmImage,
    isImageModelOpen,
    setIsImageModelOpen,
  } = useSingleImageHandler(setValue, getValues, "image");

  // Load existing data when editing.
  useEffect(() => {
    if (isEdit && detail?.data) {
      const d = detail.data;

      reset({
        tag: d.tag ?? "",
        title: d.title ?? "",
        desc: d.desc ?? "",
        pointsText: Array.isArray(d.points) ? d.points.join("\n") : "",
        image: cleanSrcPath(d.image),
        alt: d.alt ?? "",
        isPublished: Boolean(d.isPublished),
        order: d.order ?? 0,
      });
    }
  }, [detail, isEdit, reset]);

  const onSubmit = async (values: DonationWhyFormValues) => {
    try {
      const points = values.pointsText
        .split("\n")
        .map((point) => point.trim())
        .filter(Boolean);

      if (points.length === 0) {
        handleError({
          error: new Error("Please enter at least one bullet point."),
        });
        return;
      }

      const body: DonationWhyFormPayload = {
        tag: values.tag.trim(),
        title: values.title.trim(),
        desc: values.desc.trim(),
        points,
        image: cleanSrcPath(values.image),
        alt: values.alt.trim(),
        isPublished: values.isPublished,
        order: Number(values.order),
      };

      if (isEdit && id) {
        const res = await updateDonationWhy({ id, body }).unwrap();

        handleResponse({
          res,
          onSuccess: () => navigate(DONATION_WHY_LIST_ROUTE),
        });
      } else {
        const res = await createDonationWhy(body).unwrap();

        handleResponse({
          res,
          onSuccess: () => navigate(DONATION_WHY_LIST_ROUTE),
        });
      }
    } catch (error) {
      handleError({ error });
    }
  };

  if (isEdit && isLoadingDetail) {
    return <div className="p-6">Loading...</div>;
  }

  const activeImage =
    imageUrl ||
    (watchedImage
      ? watchedImage.startsWith("http")
        ? watchedImage
        : `${IMAGE_BASE_URL}/${cleanSrcPath(watchedImage)}`
      : undefined);

  return (
    <div className="w-full">
      <h1 className="text-xl font-semibold mb-4">
        {isEdit ? "Edit Donation Card" : "Add Donation Card"}
      </h1>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="bg-white p-6 rounded shadow space-y-6"
      >
        {/* Tag and title */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="Tag"
            isRequired
            placeholder="e.g. For students"
            {...register("tag", {
              required: "Tag is required",
            })}
            error={errors.tag}
          />

          <Input
            label="Title"
            isRequired
            placeholder="e.g. Learning Kits"
            {...register("title", {
              required: "Title is required",
            })}
            error={errors.title}
          />
        </div>

        {/* Description */}
        <div>
          <label className="input-label">Description</label>
          <textarea
            rows={4}
            placeholder="Write the card description..."
            className="w-full border rounded px-3 py-2 outline-none focus:ring-1 focus:ring-primaryColor"
            {...register("desc", {
              required: "Description is required",
            })}
          />
          {errors.desc && (
            <span className="input-error block mt-1 text-red-500 text-sm">
              {errors.desc.message}
            </span>
          )}
        </div>

        {/* Bullet points */}
        <div>
          <label className="input-label">Bullet Points</label>
          <p className="text-sm text-gray-500 mb-2">
            Enter one point per line.
          </p>

          <textarea
            rows={5}
            placeholder={
              "Robotics and coding kits\nHands-on, project-based learning\nDesigned for first-time learners"
            }
            className="w-full border rounded px-3 py-2 outline-none focus:ring-1 focus:ring-primaryColor"
            {...register("pointsText", {
              required: "At least one bullet point is required",
              validate: (value) =>
                value.split("\n").some((point) => point.trim()) ||
                "Enter at least one bullet point",
            })}
          />

          {errors.pointsText && (
            <span className="input-error block mt-1 text-red-500 text-sm">
              {errors.pointsText.message}
            </span>
          )}
        </div>

        {/* Image upload */}
        <div>
          <label className="input-label">Card Image</label>

          <input
            type="hidden"
            {...register("image", {
              required: "Image is required",
            })}
          />

          <MediaComponent
            title={
              <ImageInputUIComponent
                type="large"
                error={errors.image ? errors.image.message : ""}
                image={activeImage}
              />
            }
            isMultiSelect={false}
            open={isImageModelOpen}
            setOpen={setIsImageModelOpen}
            handleConfirmImage={handleConfirmImage}
          />

          {errors.image && (
            <span className="input-error block mt-1 text-red-500 text-sm">
              {errors.image.message}
            </span>
          )}
        </div>

        {/* Image alt text */}
        <Input
          label="Image Alt Text"
          placeholder="Describe the image for accessibility"
          {...register("alt")}
          error={errors.alt}
        />

        {/* Order and publish */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="Display Order"
            type="number"
            placeholder="1"
            {...register("order", {
              valueAsNumber: true,
              min: {
                value: 0,
                message: "Order cannot be negative",
              },
            })}
            error={errors.order}
          />

          <div className="flex items-center gap-3 pt-7">
            <input
              type="checkbox"
              id="isPublished"
              className="h-4 w-4"
              {...register("isPublished")}
            />
            <label htmlFor="isPublished" className="text-sm">
              Publish this card
            </label>
          </div>
        </div>

        {/* Buttons */}
        <div className="flex gap-3 pt-2">
          <Button
            type="submit"
            isLoading={isCreating || isUpdating}
            className="bg-primaryColor text-white px-6 py-2 rounded"
          >
            {isEdit ? "Update" : "Create"}
          </Button>

          <Button
            type="button"
            className="border px-6 py-2 rounded"
            handleClick={() => navigate(DONATION_WHY_LIST_ROUTE)}
          >
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
};

export default AddEditDonationWhy;
