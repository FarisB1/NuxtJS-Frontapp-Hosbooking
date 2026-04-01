import {RateSelectorValues} from "@/components/house/rooms/RateSelector.tsx";

export type SearchParams = {
    houseId?: string
    checkIn: string
    checkOut: string
    adults: string
    children: string
    rooms: string
}

export type CalendarPricing = Record<string, number>;

export type SelectedRate = RateSelectorValues;

export type SelectedRatesByRoom = Record<
    string,                             // roomId
    Record<string, SelectedRate>        // rateName -> selection
>;
