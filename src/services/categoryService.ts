import { unstable_cache } from "next/cache";
import { API_ENDPOINTS } from "@/services/api/API_ENDPOINT";
import { getData } from "@/services/api/apiService";

export interface Category {
    id: number;
    name: string;
    slug: string;
    shortDescription?: string;
    description?: string;
    image?: string;
    categoryIcon?: string | null;
    mobileImage?: string;
    productCount?: number;
    parentId?: number | null;
}


type CategoriesApiResponse = {
    success: boolean;
    message?: string;
    data?: {
        rows: Category[];
        count: number;
    };
};

export async function fetchAllCategories(params: {
    pageNumber?: number;
    pageSize?: number;
}): Promise<{ rows: Category[]; count: number }> {

    try {
        const query = new URLSearchParams({
            pageNumber: String(params.pageNumber || 1),
            pageSize: String(params.pageSize || 10),
        });


        const response = (await getData(
            `${API_ENDPOINTS.CUSTOMER.CATEGORIES}?${query.toString()}`,
            undefined,
            { auth: false }
        )) as CategoriesApiResponse;
        if (!response?.success || !response.data) {
            return { rows: [], count: 0 };
        }


        return {
            rows: (response.data.rows || []),
            count: response.data.count || 0,
        };

    } catch {
        return { rows: [], count: 0 };
    }
}

export type HeaderParentCategory = {
    id: number;
    name: string;
    slug: string;
    categoryIcon?: string | null;
};

async function loadParentCategories(): Promise<HeaderParentCategory[]> {
    try {
        const query = new URLSearchParams({
            pageNumber: "1",
            pageSize: "50",
        });
        const response = (await getData(
            `${API_ENDPOINTS.CUSTOMER.CATEGORIES}?${query.toString()}`,
            undefined,
            { auth: false }
        )) as CategoriesApiResponse;

        if (!response?.success || !response.data) {
            return [];
        }

        return (response.data.rows || [])
            .filter((row) => row.parentId == null)
            .filter((row) => Boolean((row.name || "").trim()))
            .map((row) => {
                const slug = (row.slug || "").trim();
                return {
                    id: row.id,
                    name: row.name.trim(),
                    slug,
                    categoryIcon: row.categoryIcon ?? null,
                };
            });
    } catch {
        return [];
    }
}

export const fetchParentCategories = unstable_cache(
    loadParentCategories,
    ["customer-parent-categories"],
    { revalidate: 300 }
);
