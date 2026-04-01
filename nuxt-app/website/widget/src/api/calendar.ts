import { AxiosError } from 'axios';
import {apiClient} from "@/lib";
import type {ApiResult} from './types';

// --- Types ---

export interface CalendarPricingResponse {
    error?: boolean;
    message?: string;
    calendar?: Record<string, number>; // example: { "2025-07-17": 180, "2025-07-18": 190 }
}

/**
 * Fetch calendar pricing for a specific house by ID.
 * GET /frontApp/calendar
 */
export const fetchCalendarPricing = async (
    houseId: string
): Promise<ApiResult<Record<string, number>>> => {
    try {
        const { data } = await apiClient.get<CalendarPricingResponse>('/frontApp/calendar', {
            params: { houseId },
        });

        if (data.error || !data.calendar) {
            return {
                success: false,
                message: data.message || 'No calendar pricing available',
            };
        }

        return {
            success: true,
            data: data.calendar,
        };
    } catch (err: unknown) {
        const error = err as AxiosError<{ message?: string }>;
        return {
            success: false,
            message: error.response?.data?.message || error.message || 'Unknown error',
        };
    }
};
