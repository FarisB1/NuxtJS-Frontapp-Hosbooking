import { apiGet, toApiMessage } from './client'
import type { ApiResult } from './types'

export interface FetchGroupParams {
  groupId: string
}

export interface Group {
  id: string
  name: string
  code: string
  discount: string
  discountType: string
  isCompanyPay: boolean
  isDateFixed: boolean
  checkIn: string
  checkOut: string
  expiry: string
  link: string
}

export interface FetchGroupResponse {
  error: boolean
  message: string
  checkInDate: string
  checkOutDate: string
  group: Group | null
}

export const fetchGroup = async (
  params: FetchGroupParams,
): Promise<ApiResult<FetchGroupResponse>> => {
  try {
    const data = await apiGet<FetchGroupResponse>('frontApp/group', params)
    if (data.error || !data.group) {
      return { success: false, message: data.message || 'Group is invalid, expired, or not found' }
    }
    return { success: true, data }
  }
  catch (error) {
    return { success: false, message: toApiMessage(error, 'Network error while fetching group') }
  }
}
