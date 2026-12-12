import { unstable_cache } from "next/cache";
import { AnnouncementBarMarquee } from "@/components/header/AnnouncementBarMarquee";
import { fetchActiveAnnouncementBars } from "@/services/announcementBarService";

const loadActiveAnnouncements = unstable_cache(
  async () => {
    try {
      return await fetchActiveAnnouncementBars();
    } catch (error) {
      console.error("Failed to load announcement bars", error);
      return [];
    }
  },
  ["active-announcement-bars"],
  { revalidate: 60 },
);

export async function AnnouncementBar() {
  const announcements = await loadActiveAnnouncements();
  return <AnnouncementBarMarquee messages={announcements} />;
}
