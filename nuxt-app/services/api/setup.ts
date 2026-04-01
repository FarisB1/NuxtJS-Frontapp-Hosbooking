import { apiGet, apiPost, toApiMessage } from './client'
import type { ApiResult } from './types'

export interface CheckDomainRequest {
  domain: string
}

export interface Source {
  text: string
  value: string
}

export interface CheckDomainResponse {
  error: boolean
  message: string
  sources: Source[]
  settings: DomainSettings
  client: ClientInfo
}

export interface DomainSettings {
  clientId: string
  status: string
  theme: string
  accommodationName: string
  homeDescription: string
  config: {
    birthCountryRequired: boolean
    birthPlaceRequired: boolean
    documentTypeRequired: boolean
    documentNumberRequired: boolean
    documentPlaceRequired: boolean
    documentIssuedDateRequired: boolean
  }
  logo: string
  logoName: string
  roomTax: string
  reservationMail: string
  signature: string
  invoiceFooterText: string
  contactNumber: string
  iCashEnabled: string
  reservationArticleId: string
  city: string
  companyEmail: string
  street: string
  postalCode: string
  country: string
  companyName: string
  companyPhoneNumber: string
  iban: string
  bic: string
  uid: string
  hobex: {
    enabled: string
    entity: string
    token: string
    cards: string
    cardsCodes: string[]
    merchantId: string
  }
  partPayment: {
    allow: string
    percentage: string
    text: string
  }
  ekeyEnabled: number
  allowScsnWithOutCovidFiles: number
  confirmBookingWithoutPayment: number
  customerCanConfirmOffer: string
  keepArticle: number
  scsnPassport: string
  currency: string
  restaurant: {
    enabled: boolean
  }
  childAge: string
  scanPassport: boolean
  invoicing: {
    createOn: string
    showAs: string
    prefix: string
  }
  assaAbloy: {
    enabled: boolean
  }
  tesa: {
    enabled: boolean
  }
  salto: {
    enabled: boolean
  }
  loxone: {
    enabled: boolean
  }
  accounting: string
  accountCountry: string
  mailServer: {
    enabled: string
    email: string
    userName: string
    password: string
    server: string
    security: string
    port: string
  }
  mailBox: {
    enabled: string
  }
  agbLink: string
  impressumLink: string
  noTaxText: string
  marketingProvider: string
  modules: {
    stugaHeater: string
  }
}

export interface ClientInfo {
  hosCode: string
  clientId: string
  active: {
    from: string
    to: string
  }
  maxRooms: string
  projectStatus: string
  webDomain: string
  company: {
    name: string
    firstName: string
    lastName: string
    email: string
    phone: string
    street: string
    city: string
    postalCode: string
  }
}

export interface HomeDataResponse {
  error: boolean
  message: string
  images: HomeImage[]
  aminities: HomeAmenity[]
}

export interface HomeImage {
  file: string
  caption: string
}

export interface HomeAmenity {
  path: string
  name: string
}

export const checkDomain = async (): Promise<ApiResult<CheckDomainResponse>> => {
  try {
    const data = await apiPost<CheckDomainResponse>('checkDomain')
    if (data.error) {
      return { success: false, message: data.message || 'Failed to validate domain' }
    }
    return { success: true, data }
  }
  catch (error) {
    return { success: false, message: toApiMessage(error, 'Unknown server error') }
  }
}

export const getHomeData = async (): Promise<ApiResult<HomeDataResponse>> => {
  try {
    const data = await apiGet<HomeDataResponse>('frontApp/home/datas')
    if (data.error || !data.images || !data.aminities) {
      return { success: false, message: data.message || 'Failed to fetch home data' }
    }
    return { success: true, data }
  }
  catch (error) {
    return { success: false, message: toApiMessage(error, 'Network or server error while fetching home data') }
  }
}
