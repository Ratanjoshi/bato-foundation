import type { WebsiteSettings, SettingsApiResponse } from "@/types/settings";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

export async function getWebsiteSettings(): Promise<WebsiteSettings | null> {
  try {
    if (!API_BASE_URL) {
      throw new Error("NEXT_PUBLIC_API_URL is not configured");
    }

    const response = await fetch(`${API_BASE_URL}/company-setting/`, {
      method: "GET",
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error(`API Error: ${response.status}`);
    }

    const result: SettingsApiResponse = await response.json();

    if (!result.success || !result.data) {
      return null;
    }

    return result.data;
  } catch (error) {
    console.error("Failed to fetch website settings:", error);
    return null;
  }
}
