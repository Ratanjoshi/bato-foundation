import { z } from "zod";

const optionalUrl = z
  .string()
  .url("Enter a valid URL")
  .or(z.literal(""))
  .nullable()
  .optional();

export const BannerItemSchema = z.object({
  image: z.string().min(1, "Image is required"),

  caption: z.string().nullable().optional(),
  title: z.string().nullable().optional(),
  subTitle: z.string().nullable().optional(),

  // Optional primary button
  primaryButton: z.string().nullable().optional(),
  primaryButtonUrl: optionalUrl,

  // Optional secondary button
  secondaryButton: z.string().nullable().optional(),
  secondaryButtonUrl: optionalUrl,
});

export const BannerSchema = z.object({
  name: z.string().nullable().optional(),
  bannerItems: z.array(BannerItemSchema),
});
