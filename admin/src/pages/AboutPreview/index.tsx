import { useEffect, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import {
  Loader2,
  Save,
  RotateCcw,
  Type,
  AlignLeft,
  MousePointerClick,
  MessageSquare,
  ImageIcon,
  Eye,
  Check,
  type LucideIcon,
} from "lucide-react";

import Button from "@/components/Button";
import Input from "@/components/Input";
import MediaComponent from "@/components/MediaComponent";
import ImageInputUIComponent from "@/components/ImageInputUIComponent";

import { useSingleImageHandler } from "@/hooks/useImageHandler";
import { handleError, handleResponse } from "@/utils/responseHandler";

import {
  useCreateAboutPreviewMutation,
  useGetAboutPreviewQuery,
  useUpdateAboutPreviewMutation,
} from "@/redux/services/aboutPreview";

interface FormValues {
  badge: string;
  title: string;
  paragraph1: string;
  paragraph2: string;
  buttonText: string;
  buttonLink: string;
  imageAlt: string;
  imageUrl: string;
  floatingTitle: string;
  floatingText: string;
  isPublished: boolean;
}

const defaultValues: FormValues = {
  badge: "",
  title: "",
  paragraph1: "",
  paragraph2: "",
  buttonText: "",
  buttonLink: "",
  imageAlt: "",
  imageUrl: "",
  floatingTitle: "",
  floatingText: "",
  isPublished: true,
};

const AboutPreviewPage = () => {
  const {
    data: detail,
    isLoading: isLoadingDetail,
    refetch,
  } = useGetAboutPreviewQuery("");

  const [updateAboutPreview, { isLoading: isUpdating }] =
    useUpdateAboutPreviewMutation();

  const [createAboutPreview, { isLoading: isCreating }] =
    useCreateAboutPreviewMutation();

  const {
    register,
    handleSubmit,
    control,
    reset,
    setValue,
    getValues,
    watch,
    formState: { errors },
  } = useForm<FormValues>({
    defaultValues,
  });

  const { handleConfirmImage, isImageModelOpen, setIsImageModelOpen } =
    useSingleImageHandler<FormValues>(setValue, getValues, "imageUrl");

  const isSaving = isCreating || isUpdating;
  const imageUrl = watch("imageUrl");
  const published = watch("isPublished");

  // Load existing data
  useEffect(() => {
    if (detail?.data) {
      const d = detail.data;

      reset({
        badge: d.badge ?? "",
        title: d.title ?? "",
        paragraph1: d.paragraph1 ?? "",
        paragraph2: d.paragraph2 ?? "",
        buttonText: d.buttonText ?? "",
        buttonLink: d.buttonLink ?? "",
        imageAlt: d.imageAlt ?? "",
        imageUrl: d.imageUrl ?? "",
        floatingTitle: d.floatingTitle ?? "",
        floatingText: d.floatingText ?? "",
        isPublished: d.isPublished ?? true,
      });
    }
  }, [detail, reset]);

  // Reset to last saved data
  const handleReset = () => {
    if (!detail?.data) {
      reset(defaultValues);
      return;
    }

    const d = detail.data;

    reset({
      badge: d.badge ?? "",
      title: d.title ?? "",
      paragraph1: d.paragraph1 ?? "",
      paragraph2: d.paragraph2 ?? "",
      buttonText: d.buttonText ?? "",
      buttonLink: d.buttonLink ?? "",
      imageAlt: d.imageAlt ?? "",
      imageUrl: d.imageUrl ?? "",
      floatingTitle: d.floatingTitle ?? "",
      floatingText: d.floatingText ?? "",
      isPublished: d.isPublished ?? true,
    });
  };

  // Save data
  const onSubmit = async (values: FormValues) => {
    try {
      const body = { ...values };

      const res = detail?.data?.id
        ? await updateAboutPreview({
            id: detail.data.id,
            body,
          }).unwrap()
        : await createAboutPreview(body).unwrap();

      handleResponse({ res });
    } catch (error) {
      handleError({ error });
    }
  };

  if (isLoadingDetail) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center gap-3">
        <Loader2 className="h-7 w-7 animate-spin text-primaryColor" />
        <p className="text-sm text-gray-500">Loading About Preview...</p>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 pb-10">
      {/* =====================================
          PAGE HEADER
      ===================================== */}

      <div className="flex flex-col justify-between gap-4 border-b border-gray-200 pb-5 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-gray-900">
            About Preview
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Manage the About section displayed on your homepage.
          </p>
        </div>

        <button
          type="button"
          onClick={() => refetch()}
          disabled={isLoadingDetail}
          className="inline-flex items-center justify-center gap-2 self-start rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-50 sm:self-auto"
        >
          <RotateCcw
            size={15}
            className={isLoadingDetail ? "animate-spin" : ""}
          />
          Reload
        </button>
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3">
          {/* =====================================
              MAIN CONTENT
          ===================================== */}

          <div className="space-y-6 lg:col-span-2">
            {/* Identity */}

            <FormSection
              icon={Type}
              title="Section Identity"
              description="Set the badge and main heading of your About section."
            >
              <div className="space-y-5">
                <Input
                  label="Section Badge"
                  isRequired
                  placeholder="e.g. About BATO Foundation"
                  {...register("badge", {
                    required: "Badge is required",
                  })}
                  error={errors.badge}
                />

                <Input
                  label="Main Heading"
                  isRequired
                  placeholder="e.g. A road from talent to opportunity."
                  {...register("title", {
                    required: "Title is required",
                  })}
                  error={errors.title}
                />
              </div>
            </FormSection>

            {/* Body Text */}

            <FormSection
              icon={AlignLeft}
              title="Section Content"
              description="Write the introduction displayed below the heading."
            >
              <div className="space-y-5">
                <div>
                  <FieldLabel required>Paragraph 1</FieldLabel>

                  <textarea
                    rows={4}
                    placeholder="Write the first paragraph..."
                    className="input w-full resize-y leading-relaxed"
                    {...register("paragraph1", {
                      required: "Paragraph 1 is required",
                    })}
                  />

                  {errors.paragraph1 && (
                    <p className="mt-1 text-xs text-red-500">
                      {errors.paragraph1.message}
                    </p>
                  )}
                </div>

                <div>
                  <FieldLabel required>Paragraph 2</FieldLabel>

                  <textarea
                    rows={4}
                    placeholder="Write the second paragraph..."
                    className="input w-full resize-y leading-relaxed"
                    {...register("paragraph2", {
                      required: "Paragraph 2 is required",
                    })}
                  />

                  {errors.paragraph2 && (
                    <p className="mt-1 text-xs text-red-500">
                      {errors.paragraph2.message}
                    </p>
                  )}
                </div>
              </div>
            </FormSection>

            {/* Call to Action */}

            <FormSection
              icon={MousePointerClick}
              title="Call to Action"
              description="Configure the button that links visitors to your About page."
            >
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <Input
                  label="Button Text"
                  isRequired
                  placeholder="Learn More"
                  {...register("buttonText", {
                    required: "Button text is required",
                  })}
                  error={errors.buttonText}
                />

                <Input
                  label="Button Link"
                  isRequired
                  placeholder="/about"
                  {...register("buttonLink", {
                    required: "Button link is required",
                  })}
                  error={errors.buttonLink}
                />
              </div>
            </FormSection>

            {/* Floating Card */}

            <FormSection
              icon={MessageSquare}
              title="Image Highlight"
              description="Content displayed in the floating card over the section image."
            >
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <Input
                  label="Highlight Title"
                  isRequired
                  placeholder="e.g. STEM Education"
                  {...register("floatingTitle", {
                    required: "Floating title is required",
                  })}
                  error={errors.floatingTitle}
                />

                <Input
                  label="Highlight Description"
                  isRequired
                  placeholder="e.g. Learning that reaches everyone."
                  {...register("floatingText", {
                    required: "Floating text is required",
                  })}
                  error={errors.floatingText}
                />
              </div>
            </FormSection>
          </div>

          {/* =====================================
              RIGHT SIDEBAR
          ===================================== */}

          <div className="space-y-6">
            {/* Section Image */}

            <FormSection
              icon={ImageIcon}
              title="Section Image"
              description="Choose the image displayed on your homepage."
            >
              <div className="space-y-4">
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

                {imageUrl && (
                  <div className="flex items-center gap-2 text-xs text-green-700">
                    <Check size={14} />
                    Image selected successfully
                  </div>
                )}

                <div>
                  <Input
                    label="Image Alt Text"
                    isRequired
                    placeholder="Describe the image..."
                    {...register("imageAlt", {
                      required: "Image alt text is required",
                    })}
                    error={errors.imageAlt}
                  />
                </div>

                <p className="text-xs leading-relaxed text-gray-400">
                  Use descriptive alt text to improve accessibility and image
                  understanding.
                </p>
              </div>
            </FormSection>

            {/* Visibility */}

            <FormSection
              icon={Eye}
              title="Visibility"
              description="Control whether this section appears publicly."
            >
              <Controller
                control={control}
                name="isPublished"
                render={({ field }) => (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-800">
                          Publish section
                        </p>

                        <p className="mt-1 text-xs text-gray-500">
                          {field.value
                            ? "Visible on the website"
                            : "Hidden from the website"}
                        </p>
                      </div>

                      <button
                        type="button"
                        role="switch"
                        aria-checked={field.value}
                        onClick={() => field.onChange(!field.value)}
                        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
                          field.value ? "bg-primaryColor" : "bg-gray-300"
                        }`}
                      >
                        <span
                          className={`h-4 w-4 rounded-full bg-white shadow transition-transform ${
                            field.value ? "translate-x-6" : "translate-x-1"
                          }`}
                        />
                      </button>
                    </div>

                    <div className="border-t border-gray-100 pt-3">
                      <span
                        className={`inline-flex items-center gap-2 text-xs font-medium ${
                          field.value ? "text-green-700" : "text-gray-500"
                        }`}
                      >
                        <span
                          className={`h-2 w-2 rounded-full ${
                            field.value ? "bg-green-500" : "bg-gray-400"
                          }`}
                        />

                        {field.value ? "Published" : "Unpublished"}
                      </span>
                    </div>
                  </div>
                )}
              />
            </FormSection>

            {/* Save Information */}

            <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
              <p className="text-sm font-medium text-gray-800">
                Publishing information
              </p>

              <p className="mt-1 text-xs leading-relaxed text-gray-500">
                Your changes will be saved to the About Preview section. Make
                sure to review your content before publishing.
              </p>
            </div>
          </div>
        </div>

        {/* =====================================
            FORM ACTIONS
        ===================================== */}

        <div className="mt-6 flex flex-col-reverse justify-between gap-3 border-t border-gray-200 pt-5 sm:flex-row sm:items-center">
          <p className="text-xs text-gray-400">
            Make sure all required fields are completed before saving.
          </p>

          <div className="flex items-center justify-end gap-3">
            <Button
              type="button"
              handleClick={handleReset}
              disabled={isSaving}
              className="flex items-center gap-2 rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              <RotateCcw size={15} />
              Reset
            </Button>

            <Button
              type="submit"
              disabled={isSaving}
              className="flex items-center gap-2 rounded-md bg-primaryColor px-5 py-2 text-sm font-medium text-white hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSaving ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <Save size={16} />
              )}

              {isSaving ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
};

/* =====================================
   REUSABLE FORM SECTION
===================================== */

function FormSection({
  icon: Icon,
  title,
  description,
  children,
}: {
  icon: LucideIcon;
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="overflow-hidden rounded-lg border border-gray-200 bg-white">
      <div className="flex items-start gap-3 border-b border-gray-100 px-5 py-4">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-gray-100 text-gray-600">
          <Icon size={17} />
        </div>

        <div>
          <h2 className="text-sm font-semibold text-gray-900">{title}</h2>

          {description && (
            <p className="mt-1 text-xs leading-relaxed text-gray-500">
              {description}
            </p>
          )}
        </div>
      </div>

      <div className="p-5">{children}</div>
    </section>
  );
}

/* =====================================
   FIELD LABEL
===================================== */

function FieldLabel({
  children,
  required = false,
}: {
  children: React.ReactNode;
  required?: boolean;
}) {
  return (
    <label className="mb-2 block text-sm font-medium text-gray-700">
      {children}

      {required && <span className="ml-1 text-red-500">*</span>}
    </label>
  );
}

export default AboutPreviewPage;
