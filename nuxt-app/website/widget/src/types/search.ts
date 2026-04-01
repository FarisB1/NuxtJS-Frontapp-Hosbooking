export type SearchParams = {
    checkIn: string
    checkOut: string
    adults: string
    children: string
    rooms: string
}

export type CalendarPricing = Record<string, number>;

export type SelectedRate = {
    adults: string;
    children: string;
    age?: string;
};

export type SelectedRatesByRoom = Record<string, Record<string, SelectedRate>>;
export type InvalidRates = Record<string, boolean>;