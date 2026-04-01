import { AxiosError } from 'axios';
import {apiClient} from "@/lib";
import {ApiResult} from './types';

// --- Interfaces ---

export interface FetchGroupParams {
    groupId: string;
}

export interface Group {
    id: string;
    name: string;
    code: string;
    discount: string;
    discountType: string;
    isCompanyPay: boolean;
    isDateFixed: boolean;
    checkIn: string;
    checkOut: string;
    expiry: string;
    link: string;
}

export interface FetchGroupResponse {
    error: boolean;
    message: string;
    checkInDate: string;
    checkOutDate: string;
    group: Group | null;
}

// --- API Call: Fetch Group ---

/**
 * Fetches group information and linked availability for a groupId.
 * GET /frontApp/group
 */
export const fetchGroup = async (
    params: FetchGroupParams
): Promise<ApiResult<FetchGroupResponse>> => {
    try {
        const { data } = await apiClient.get<FetchGroupResponse>('/frontApp/group', {
            params,
        });

        if (data.error || !data.group) {
            return {
                success: false,
                message: data.message || 'Group is invalid, expired, or not found',
            };
        }

        return {
            success: true,
            data,
        };
    } catch (err: unknown) {
        const error = err as AxiosError<{ message?: string }>;
        return {
            success: false,
            message: error.response?.data?.message || error.message || 'Network error while fetching group',
        };
    }
};
