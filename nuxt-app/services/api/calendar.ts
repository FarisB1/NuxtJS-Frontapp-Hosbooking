import { apiGet, toApiMessage } from './client'
import type { ApiResult } from './types'

export interface CalendarPricingResponse {
  error?: boolean
  message?: string
  calendar?: Record<string, number>
}

export const fetchCalendarPricing = async (
  houseId: string,
): Promise<ApiResult<Record<string, number>>> => {
  try {
    const data = await apiGet<CalendarPricingResponse>('frontApp/calendar', { houseId })
    if (data.error || !data.calendar) {
      return { success: false, message: data.message || 'No calendar pricing available' }
    }
    return { success: true, data: data.calendar }
  }
  catch (error) {
    return { success: false, message: toApiMessage(error, 'Unknown error') }
  }
}
