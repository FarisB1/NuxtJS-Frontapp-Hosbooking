import { fetchAvailability } from "./index";
import { ROUTES } from "@/config";
import { NavigateFunction } from "react-router-dom";

/**
 * Automatically redirects to either availability or single house.
 */
export async function checkAvailabilityRedirect(
    query: Record<string, string>,
    navigate: NavigateFunction
): Promise<void> {
    try {
        const result = await fetchAvailability({
            checkIn: query.checkIn,
            checkOut: query.checkOut,
            adults: parseInt(query.adults || "1", 10),
            children: parseInt(query.children || "0", 10),
            rooms: parseInt(query.rooms || "1", 10),
            page: 1,
        });

        if (result.success) {
            if (result.data?.haveMoreHouse === false && result.data?.link) {
                navigate(result.data.link); // direct to house
            } else {
                navigate(`${ROUTES.availability}?${new URLSearchParams(query).toString()}`);
            }
        } else {
            navigate(`${ROUTES.availability}?${new URLSearchParams(query).toString()}`);
        }
    } catch {
        navigate(`${ROUTES.availability}?${new URLSearchParams(query).toString()}`);
    }
}
