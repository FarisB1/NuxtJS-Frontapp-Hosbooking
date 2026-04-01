import { AxiosError } from 'axios';
import {apiClient} from "@/lib";
import {ApiResult} from './types';

// --- Interfaces ---

export interface State {
    name: string
    shortCode: string
}

export interface GetStatesResponse {
    error: boolean
    message: string
    states?: State[] | null
}

// --- API Call: Get States by Country Code ---

/**
 * Fetches state/province list for a given country code.
 * GET /scsn/states
 */
export async function getStates(
    countryCode: string
): Promise<ApiResult<State[]>> {
    try {
        const { data } = await apiClient.get<GetStatesResponse>('/scsn/states', {
            params: { country: countryCode },
        });

        if (data.error || !data.states) {
            return {
                success: false,
                message: data.message || 'No states found',
            };
        }

        return {
            success: true,
            data: data.states,
        };
    } catch (err: unknown) {
        const error = err as AxiosError<{ message?: string }>;
        return {
            success: false,
            message:
                error.response?.data?.message ||
                error.message ||
                'Network or server error while fetching states',
        };
    }
}
