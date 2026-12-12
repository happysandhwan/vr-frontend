import { API_ENDPOINTS } from "@/services/api/API_ENDPOINT";
import { getData } from "@/services/api/apiService";

export type AnnouncementBarMessage = {
  id: number;
  message: string;
  position: number;
  isActive: boolean;
};

type ActiveAnnouncementBarsResponse = {
  success: boolean;
  data: {
    rows: AnnouncementBarMessage[];
    count: number;
  };
};

export async function fetchActiveAnnouncementBars(
  signal?: AbortSignal,
): Promise<AnnouncementBarMessage[]> {
  const response = (await getData(
    API_ENDPOINTS.ANNOUNCEMENTS.ACTIVE,
    undefined,
    { auth: false, signal },
  )) as ActiveAnnouncementBarsResponse;

  if (
    !response?.success ||
    !Array.isArray(response.data?.rows) ||
    typeof response.data.count !== "number"
  ) {
    throw new Error("Announcements API returned an invalid response");
  }

  return response.data.rows.filter(
    (announcement) =>
      announcement.isActive &&
      typeof announcement.message === "string" &&
      announcement.message.trim().length > 0,
  );
}
