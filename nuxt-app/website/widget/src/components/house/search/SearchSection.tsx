import { CalendarSearchForm } from "@/components/calendar";
import type {SearchParams, CalendarPricing} from "@/types";
import { motion } from "framer-motion";

interface SearchSectionProps {
    defaultValues: SearchParams;
    calendarPricing?: CalendarPricing;
    onSearch: (s: SearchParams) => void;
}

export default function SearchSection({
                                          defaultValues,
                                          calendarPricing,
                                          onSearch,
                                      }: SearchSectionProps) {
    const parsedDefaults = {
        checkIn: defaultValues.checkIn ? new Date(defaultValues.checkIn) : undefined,
        checkOut: defaultValues.checkOut ? new Date(defaultValues.checkOut) : undefined,
        adults: defaultValues.adults,
        children: defaultValues.children,
        rooms: defaultValues.rooms,
    };

    return (
        <motion.div
            className="mt-10"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
        >
            <CalendarSearchForm defaultValues={parsedDefaults} calendar={calendarPricing} onSearch={onSearch} mode="house" />

        </motion.div>
    );
}
