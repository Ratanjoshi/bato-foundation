export interface TimelineItem {
  id: number;
  isPublished: boolean;
  year: string;
  title: string;
  description: string;
  image: string | null;
  order: number;
}

interface TimelineResponse {
  success: boolean;
  data: {
    rows: TimelineItem[];
    total: number;
    totalPages: number;
    currentPage: number;
  };
}

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api/v1";

export async function getTimeline(): Promise<TimelineItem[]> {
  const response = await fetch(
    `${API_URL}/timeline?isPublished=true&page=1&limit=100`,
    {
      cache: "no-store",
    },
  );

  if (!response.ok) {
    throw new Error(`Timeline API failed: ${response.status}`);
  }

  const result: TimelineResponse = await response.json();

  if (!result.success) {
    throw new Error("Unable to fetch timeline data.");
  }

  return result.data.rows;
}
