import { unstable_cache } from "next/cache";
import { API_ENDPOINTS } from "@/services/api/API_ENDPOINT";
import { getData } from "@/services/api/apiService";

export interface Banner {
    id: number;
    desktopImage: string;
    tabletImage: string;
    mobileImage: string;
    link: string;
}


type BannerResponse = {
    success: boolean;
    message?: string;
    data?: Banner[]
};

const loadBanners = unstable_cache(
    async (): Promise<Banner[]> => {
        const response = (await getData(
            API_ENDPOINTS.CUSTOMER.HOMEPAGE_BANNERS,
            undefined,
            { auth: false }
        )) as BannerResponse;
        if (!response?.success || !response.data) {
            return [];
        }
        return response.data.map((banner) => ({
            id: banner.id,
            desktopImage: banner.desktopImage || "",
            tabletImage: banner.tabletImage || "",
            mobileImage: banner.mobileImage || "",
            link: banner.link || "",
        }));
    },
    ["homepage-banners"],
    { revalidate: 300 },
);

export async function fetchBanners(): Promise<Banner[]> {
    try {
        return await loadBanners();
    } catch {
        return [];
    }
}

