import { AxiosError } from 'axios';
import type {Amenity, ApiResult} from './types';
import {apiClient} from "@/lib";

// Types for parameters and response (adjust according to your actual API spec)
export interface AvailabilityParams {
    checkIn: string
    checkOut: string
    rooms: number
    adults: number
    children: number
    page: number
    groupId?: string
}

export interface AvailabilityResponse {
    error: false
    message: string
    haveMoreHouse: boolean
    totalPage: number
    link: string
    list: House[]
}

export interface House {
    id: string
    link: string
    name: string
    type: string
    cdnUrl: string
    amenities: Amenity[]
    street: string
    city: string
    postalCode: string
    state: string
    latitude: string
    longitude: string
    description: string
    coverImage: string
    startingPrice: string | null
    rooms: AvailabilityRoom[]
}

export interface AvailabilityRoom {
    name: string
    price: string
}

/**
 * Fetches availability data from the backend
 * GET /frontApp/availability
 */
export async function fetchAvailability(
    params: AvailabilityParams
): Promise<ApiResult<AvailabilityResponse>> {
    try {
        const { data } = await apiClient.get<AvailabilityResponse>('/frontApp/availability', {
            params,
        });

        if (data.error) {
            return {
                success: false,
                message: data.message || 'Failed to fetch availability',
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
            message: error.response?.data?.message || error.message || 'Unhandled network error',
        };
    }
}
