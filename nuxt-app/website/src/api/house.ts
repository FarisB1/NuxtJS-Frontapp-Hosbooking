import { AxiosError } from 'axios';
import {apiClient} from "@/lib";
import {Amenity, ApiResult} from './types';

// --- Interfaces ---

export interface HouseDetailsResponse {
    error: boolean
    message: string
    house: HouseData
    images: HouseImage[]
}

export interface HouseImage {
    id: string
    image: string
    isCover: boolean,
    category?: {
        id: string
        name: string
    }
}

export interface HouseData {
    id: string
    uid: string
    name: string
    typeId: string
    type: string
    street: string
    city: string
    postalCode: string
    state: string
    latitude: string
    longitude: string
    status: string
    taxPercentage: string
    description: string
    amenities: Amenity[]
    checkInFrom: string
    checkOutUntil: string
    cdnUrl: string
    image?: string
}

// --- API Call ---

/**
 * Fetches detailed house info including amenities and cover image
 * GET /frontApp/house
 */
export async function fetchHouseDetails(
    params: { houseId: string; checkIn?: string; checkOut?: string; groupId?: string }
): Promise<ApiResult<HouseDetailsResponse>> {
    try {
        const { data } = await apiClient.get<HouseDetailsResponse>('/frontApp/house', { params });

        if (data.error || !data.house || Array.isArray(data.house)) {
            return {
                success: false,
                message: data.message || 'Failed to fetch house details',
            };
        }

        const h = data.house;

        const house: HouseData = {
            id: h.id,
            uid: h.uid,
            name: h.name,
            type: h.type,
            typeId: h.typeId,
            taxPercentage: h.taxPercentage,
            street: h.street,
            city: h.city,
            postalCode: h.postalCode,
            state: h.state,
            latitude: h.latitude,
            longitude: h.longitude,
            description: h.description,
            checkInFrom: h.checkInFrom,
            checkOutUntil: h.checkOutUntil,
            status: h.status,
            cdnUrl: h.cdnUrl,
            amenities: h.amenities,
            image: data.images?.find((img) => img.isCover)?.image,
        };

        return {
            success: true,
            data: {
                error: false,
                message: '',
                house,
                images: data.images ?? [],
            },
        };
    } catch (err: unknown) {
        const error = err as AxiosError<{ message?: string }>;
        return {
            success: false,
            message: error.response?.data?.message || error.message || 'Unknown error',
        };
    }
}


// --- Room Interfaces ---

export interface FetchRoomsParams {
    houseId: string
    id: string
    checkIn: string
    checkOut: string
    rooms: string
    adults: string
    children: string
    page?: number
}

export interface RoomResponse {
    error: boolean
    message: string
    urls: {
        image: string
        amenity: string
    }
    rooms: Room[]
}

export interface Room {
    id: string
    houseId: string
    name: string
    shortCode: string
    description: string
    amenities: RoomAmenity[]
    images: RoomImage[]
    occupancyRestriction: string
    childrenStartAge: number | string
    childrenEndAge: number | string
    closed: string
    minimumStay: string
    minimumAdvanceReservation: string
    arrivalClosed: string
    departureClosed: string
    error: boolean
    errorMessage: string
    taxPercentage: string
    selectedRate: number
    roomType: string
    ratePlans: RatePlan[]
    standardGuest: string
    maximumGuest: string
    maximumAdults: string
    maximumChildren: string
    calenderPrice: string
    childrenPolicy: ChildrenPolicy
    childrenRates: Record<string, number | string>
    totalNoRoomList: number
    availableRooms: number
    remainingRooms: number
    totalRooms: number
    rooms: RoomUnit[]
}

export interface RoomAmenity {
    id: string
    name: string
    image: string
}

export interface RoomImage {
    id: string
    image: string
}

export interface RoomUnit {
    id: string
    number: string
    selected: boolean
    passCode: string
}

export interface FrontForm {
    planId: string
    adults: number
    children: number
    childrenAges: number[]
}

export interface RatePlan {
    id: string
    name: string
    price: string | number
    pricing: Record<string, number>
    mealCode: string
    meal: string
    policyCode: string
    policy: string
    cancelDays: string
    minimumStay: string
    frontForm: FrontForm
}

export interface ChildrenPolicy {
    startAge: number | string
    endAge: number | string
}

// --- API Call: Fetch Rooms ---

/**
 * Fetches room data for a specific house and date range.
 * GET /frontApp/rooms
 */
export async function fetchRooms(
    params: FetchRoomsParams
): Promise<ApiResult<RoomResponse>> {
    try {
        const { data } = await apiClient.get<RoomResponse>('/frontApp/rooms', { params });

        if (data.error || !data.rooms || !data.urls) {
            return {
                success: false,
                message: data.message || 'Failed to fetch rooms',
            };
        }

        return {
            success: true,
            data,
        };
    } catch {
        return {
            success: false,
            message: 'Network or server error while fetching rooms',
        };
    }
}

// --- Interfaces ---

export interface AddToCartRequest {
    taxPercentage: string
    checkIn?: string
    checkOut: string
    houseId: string
    room: {
        id: string
        name: string
        roomType: string
        maximumGuest: string
        maximumAdults: string
        maximumChildren: string
    }
    plan: CartPlan
    adults: number
    children: number
    childrenAges: string[]
}

export interface CartPlan {
    id: string
    name: string
    price: number
    pricing: Record<string, number>
    mealCode: string
    meal: string
    policyCode: string
    policy: string
    cancelDays: string
    minimumStay: string
    frontForm: {
        planId: string
        adults: number
        children: number
        childrenAges: string[]
    }
}

export interface AddToCartResponse {
    error: boolean
    message: string
    room: CartRoom
}

export interface CartRoom {
    roomType: string
    houseId: string
    categoryId: string
    roomId: number
    number: string
    name: string
    adults: number
    children: number
    childrenAges: string[]
    roomAmount: number
    taxPercentage: string
    articleAmount: number
    totalAmount: number
    articles: CartArticle[]
    childrenRates: Record<string, number>
    plan: CartPlan
}

export interface CartArticle {
    id: string
    name: string
    roomNumber: string
    roomId: number
    rate: string
    rateType: string
    articlePrice: number
    priceToRemoveFromRoom: number
    qty: number
    auto: string
    taxPercentage: string
    type: string
    applyToAdult: string
    applyToChild: string
    houseId: string
    roomCategoryId: string
    priceInRoom: string
    priceInfo: string
}

// --- API Call: Add to Cart ---

/**
 * Adds selected room and rate to cart.
 * POST /frontApp/addToCart
 */
type AgeObject = { age: string };

export const addToCart = async (
    payload: {
        taxPercentage: string;
        checkIn: string;
        checkOut: string;
        houseId: string;
        room: {
            id: string;
            name: string;
            roomType: string;
            maximumGuest: string;
            maximumAdults: string;
            maximumChildren: string;
        };
        plan: {
            id: string;
            name: string;
            price: string | number;
            pricing: Record<string, number> | { "1": string | number };
            mealCode: string;
            meal: string;
            policyCode: string;
            policy: string;
            cancelDays: string;
            minimumStay: string;
            frontForm: {
                planId: string;
                adults: number;
                children: number;
                childrenAges: AgeObject[];
            };
        };
        adults: number;
        children: number;
        childrenAges: AgeObject[];
    }
): Promise<ApiResult<AddToCartResponse>> => {
    try {
        const { data } = await apiClient.post<AddToCartResponse>('/frontApp/addToCart', payload);

        if (data.error) {
            return {
                success: false,
                message: data.message || 'Failed to add to cart',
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
            message: error.response?.data?.message || error.message || 'Unknown server error',
        };
    }
};


// --- Interfaces ---

export interface CalculatePriceRequest {
    checkIn: string
    checkOut: string
    rooms: CalculatePriceRoom[]
}

export interface CalculatePriceRoom {
    roomType: string
    houseId: string
    categoryId: string
    roomId: number
    number: string
    name: string
    adults: number
    children: number
    roomAmount: number
    taxPercentage: string
    articleAmount: number
    totalAmount: number
    articles: RoomArticleInput[]
    childrenRates: Record<string, string>
    childrenAges: { age: string }[]
    plan: RoomPlanInput
}

export interface RoomArticleInput {
    id: string
    name: string
    roomNumber: string
    roomId: number
    rate: string | number
    rateType: string
    articlePrice: number
    priceToRemoveFromRoom: number
    qty: number
    auto: string
    taxPercentage: string
    type: string
    applyToAdult: string
    applyToChild: string
    houseId: string
    roomCategoryId: string
    priceInRoom: string
    priceInfo: string
}

export interface RoomPlanInput {
    id: string
    name: string
    price: number
    pricing: Record<string, number>
    mealCode: string
    meal: string
    policyCode: string
    policy: string
    cancelDays: string
    minimumStay: string
    frontForm: {
        planId: string
        adults: number
        children: number
        childrenAges: { age: string }[]
    }
}

export interface FetchArticlesResponse {
    error: boolean
    message: string
    buyArticles: boolean
    articles: Article[]
    summary: PriceSummary | null
}

export interface Article {
    id: string
    name: string
    roomNumber: string
    roomId: string | number
    rate: number
    rateType: string
    articlePrice: number
    priceToRemoveFromRoom: number
    qty: number
    auto: string
    taxPercentage: string
    type: string
    applyToAdult: string
    applyToChild: string
    houseId: string
    roomCategoryId: string
    priceInRoom: string
    priceInfo: string
    description: string
    image: string
}

export interface PriceSummary {
    totalNights: string
    checkIn: string
    checkOut: string
    rooms: number
    adults: number
    children: number
    roomPrice: number
    articlePrice: number
    totalPrice: number
    haveDiscount: boolean
    discount: number
    roomAfterDiscount: number
}

// --- API Call: Calculate Price & ArticlesModal ---

/**
 * Calculates price with optional extras (articles) for selected configuration.
 * POST /frontApp/calculatePrice
 */
export const calculatePrice = async (
    params: CalculatePriceRequest
): Promise<ApiResult<FetchArticlesResponse>> => {
    try {
        const { data } = await apiClient.post<FetchArticlesResponse>('/frontApp/calculatePrice', params);

        if (data.error) {
            return {
                success: false,
                message: data.message || 'Failed to calculate price with extras',
            };
        }

        return {
            success: true,
            data: {
                error: false,
                message: data.message || '',
                buyArticles: !!data.buyArticles,
                articles: data.articles || [],
                summary: data.summary || null,
            },
        };
    } catch (err: unknown) {
        const error = err as AxiosError<{ message?: string }>;
        return {
            success: false,
            message: error.response?.data?.message || error.message || 'Unknown error',
        };
    }
};

// --- Interfaces ---

export interface MakeWalkInRequest {
    houseId: string
    checkIn: string
    checkOut: string
    rooms: WalkInRoom[]
    articles?: WalkInArticle[],
    groupId?: string,
}

export interface WalkInRoom {
    roomType: string
    houseId: string
    categoryId: string
    roomId: number
    number: string
    adults: number
    children: number
    roomAmount: number
    taxPercentage: string
    articleAmount: number
    totalAmount: number
    articles: WalkInArticle[]
    name: string
    childrenRates: Record<string, string | number>
    childrenAges: { age: string }[]
    plan: WalkInPlan
}

export interface WalkInArticle {
    id: string
    name: string
    roomNumber: string
    roomId: number
    rate: number | string
    rateType: string
    articlePrice: number
    priceToRemoveFromRoom: number
    qty: number
    auto: string
    taxPercentage: string
    type: string
    applyToAdult: string
    applyToChild: string
    houseId: string
    roomCategoryId: string
    priceInRoom: string
    priceInfo: string
}

export interface WalkInPlan {
    id: string
    name: string
    price: string
    pricing: Record<string, number>
    mealCode: string
    meal: string
    policyCode: string
    policy: string
    cancelDays: string
    minimumStay: string
    frontForm: {
        planId: string
        adults: number
        children: number
        childrenAges: { age: string }[]
    }
}

export interface MakeWalkInResponse {
    error: boolean
    message: string
    referenceNumber: string
    code: string
}

// --- API Call: Make Walk-In Booking ---

/**
 * Creates a walk-in reservation with selected rooms and optional extras.
 * POST /frontApp/makeWalkIn
 */
export const makeWalkIn = async (
    payload: MakeWalkInRequest
): Promise<ApiResult<MakeWalkInResponse>> => {
    try {
        const response = await apiClient.post<MakeWalkInResponse>('/frontApp/makeWalkIn', payload);
        const { error, message } = response.data;

        if (error) {
            return {
                success: false,
                message: message || 'Failed to create walk-in reservation',
            };
        }

        return {
            success: true,
            data: response.data,
        };
    } catch {
        return {
            success: false,
            message: 'Network or server error while creating walk-in',
        };
    }
};


