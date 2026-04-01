import { apiGet, toApiMessage } from './client'
import type { ApiResult } from './types'

export interface State {
  name: string
  shortCode: string
}

export interface GetStatesResponse {
  error: boolean
  message: string
  states?: State[] | null
}

export const getStates = async (countryCode: string): Promise<ApiResult<State[]>> => {
  try {
    const data = await apiGet<GetStatesResponse>('scsn/states', { country: countryCode })
    if (data.error || !data.states) {
      return { success: false, message: data.message || 'No states found' }
    }
    return { success: true, data: data.states }
  }
  catch (error) {
    return { success: false, message: toApiMessage(error, 'Network or server error while fetching states') }
  }
}
