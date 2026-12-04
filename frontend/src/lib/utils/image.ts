const IMAGE_BASE_URL = process.env.NEXT_PUBLIC_IMAGE_BASE_URL || "";

export function getImageUrl(image?: string | null): string {
  if (!image) {
    return "/brand/logo.png";
  }

  if (image.startsWith("http://") || image.startsWith("https://")) {
    return image;
  }

  return `${IMAGE_BASE_URL.replace(/\/$/, "")}/${image.replace(/^\/+/, "")}`;
}
