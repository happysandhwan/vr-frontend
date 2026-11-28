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

export async function fetchBanners(): Promise<Banner[]> {
    try {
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
    } catch {
        return [];
    }
}

