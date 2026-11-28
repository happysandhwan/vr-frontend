import { API_ENDPOINTS } from "@/services/api/API_ENDPOINT";
import { getData } from "@/services/api/apiService";
import { BlogListCard } from "./blogService";

type Review = {
  id: number;
  rating: number;
  comment: string;
  userName: string;
  productName: string;
  createdAt: string;
};



type ListResponse = {
    success: boolean;
    message?: string;
    data?: {
        rows: Review[];
        count: number;
    };
};


export async function fetchReviews(params: {
    pageNumber?: number;
    pageSize?: number;
}): Promise<{ rows: Review[]; count: number}> {
    const query = new URLSearchParams({
        pageNumber: String(params.pageNumber || 1),
        pageSize: String(params.pageSize || 10),
    });

    const response = (await getData(
        `${API_ENDPOINTS.CUSTOMER.REVIEWS}?${query.toString()}`,
        undefined,
        { auth: false }
    )) as ListResponse

    if (!response?.success || !response.data) {
        return { rows: [], count: 0};
    }

    return {
        rows: (response.data.rows || []),
        count: response.data.count || 0,
    };
}
