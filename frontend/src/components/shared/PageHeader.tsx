import { getPageBanner } from "@/lib/api/banner";
import { cn } from "@/lib/utils";
import { PageHeaderContent } from "./PageHeaderContent";

interface PageHeaderProps {
  slug: string;
  crumb: string;
  fallbackTitle: string;
  fallbackDescription?: string;
  className?: string;
}

export async function PageHeader({
  slug,
  crumb,
  fallbackTitle,
  fallbackDescription = "",
  className,
}: PageHeaderProps) {
  // Fetch banner data from the Admin Panel
  const banner = await getPageBanner(slug);

  // Use the first banner item
  const slide = banner?.slides?.[0];

  const title = slide?.title || fallbackTitle;
  const subtitle = slide?.subTitle || fallbackDescription;
  const image = slide?.image || "";

  return (
    <PageHeaderContent
      title={title}
      subtitle={subtitle}
      crumb={crumb}
      image={image}
      className={cn(className)}
    />
  );
}
