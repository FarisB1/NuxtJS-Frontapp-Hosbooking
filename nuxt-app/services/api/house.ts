import { apiGet, apiPost, toApiMessage } from './client'
import type { Amenity, ApiResult } from './types'

export interface HouseDetailsResponse {
  error: boolean
  message: string
  house: HouseData
  images: HouseImage[]
}

export interface HouseImage {
  id: string
  image: string
  isCover: boolean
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

export interface AddToCartResponse {
  error: boolean
  message: string
  room: CartRoom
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

type AgeObject = { age: string }

export interface AddToCartPayload {
  taxPercentage: string
  checkIn: string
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
  plan: {
    id: string
    name: string
    price: string | number
    pricing: Record<string, number> | { '1': string | number }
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
      childrenAges: AgeObject[]
    }
  }
  adults: number
  children: number
  childrenAges: AgeObject[]
}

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

export interface MakeWalkInRequest {
  houseId: string
  checkIn: string
  checkOut: string
  rooms: WalkInRoom[]
  articles?: WalkInArticle[]
  groupId?: string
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

export const fetchHouseDetails = async (
  params: { houseId: string, checkIn?: string, checkOut?: string, groupId?: string },
): Promise<ApiResult<HouseDetailsResponse>> => {
  try {
    const data = await apiGet<HouseDetailsResponse>('frontApp/house', params)
    if (data.error || !data.house || Array.isArray(data.house)) {
      return { success: false, message: data.message || 'Failed to fetch house details' }
    }

    const house: HouseData = {
      ...data.house,
      image: data.images?.find(image => image.isCover)?.image,
    }

    return {
      success: true,
      data: {
        error: false,
        message: '',
        house,
        images: data.images ?? [],
      },
    }
  }
  catch (error) {
    return { success: false, message: toApiMessage(error, 'Unknown error') }
  }
}

export const fetchRooms = async (params: FetchRoomsParams): Promise<ApiResult<RoomResponse>> => {
  try {
    const data = await apiGet<RoomResponse>('frontApp/rooms', params)
    if (data.error || !data.rooms || !data.urls) {
      return { success: false, message: data.message || 'Failed to fetch rooms' }
    }
    return { success: true, data }
  }
  catch {
    return { success: false, message: 'Network or server error while fetching rooms' }
  }
}

export const addToCart = async (
  payload: AddToCartPayload,
): Promise<ApiResult<AddToCartResponse>> => {
  try {
    const data = await apiPost<AddToCartResponse>('frontApp/addToCart', payload)
    if (data.error) {
      return { success: false, message: data.message || 'Failed to add to cart' }
    }
    return { success: true, data }
  }
  catch (error) {
    return { success: false, message: toApiMessage(error, 'Unknown server error') }
  }
}

export const calculatePrice = async (
  params: CalculatePriceRequest,
): Promise<ApiResult<FetchArticlesResponse>> => {
  try {
    const data = await apiPost<FetchArticlesResponse>('frontApp/calculatePrice', params)
    if (data.error) {
      return { success: false, message: data.message || 'Failed to calculate price with extras' }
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
    }
  }
  catch (error) {
    return { success: false, message: toApiMessage(error, 'Unknown error') }
  }
}

export const makeWalkIn = async (
  payload: MakeWalkInRequest,
): Promise<ApiResult<MakeWalkInResponse>> => {
  try {
    const data = await apiPost<MakeWalkInResponse>('frontApp/makeWalkIn', payload)
    if (data.error) {
      return { success: false, message: data.message || 'Failed to create walk-in reservation' }
    }
    return { success: true, data }
  }
  catch {
    return { success: false, message: 'Network or server error while creating walk-in' }
  }
}
