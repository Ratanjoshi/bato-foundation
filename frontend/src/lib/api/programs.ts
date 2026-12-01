import type { Program } from "@/types/program";
import { resolveImageUrl } from "./ultimateDream";

const API_URL = process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "");

interface ProgramsApiResponse {
  success?: boolean;
  data?: {
    rows?: Program[];
  };
}

export async function getPrograms(): Promise<Program[]> {
  if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL is not defined");
  }

  try {
    const response = await fetch(
      `${API_URL}/bato-program/list?page=1&limit=10`,
      {
        cache: "no-store",
      },
    );

    if (!response.ok) {
      throw new Error(
        `Failed to fetch BATO programs. HTTP status: ${response.status}`,
      );
    }

    const result: ProgramsApiResponse = await response.json();

    if (!Array.isArray(result.data?.rows)) {
      throw new Error("Invalid BATO programs API response");
    }

    return result.data.rows.map((program) => ({
      ...program,
      image: resolveImageUrl(program.image) ?? "",
    }));
  } catch (error) {
    console.error("BATO programs API error:", error);
    throw error;
  }
}
