import { fetchAvailability } from './availability'

export const resolveAvailabilityRedirect = async (query: Record<string, string>): Promise<string> => {
  try {
    const result = await fetchAvailability({
      checkIn: query.checkIn,
      checkOut: query.checkOut,
      adults: Number.parseInt(query.adults || '1', 10),
      children: Number.parseInt(query.children || '0', 10),
      rooms: Number.parseInt(query.rooms || '1', 10),
      page: 1,
    })

    if (result.success && result.data?.haveMoreHouse === false && result.data.link) {
      return result.data.link
    }
  }
  catch {
  }

  return `/availability?${new URLSearchParams(query).toString()}`
}
