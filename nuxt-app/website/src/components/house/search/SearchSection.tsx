import { CalendarSearchForm } from "@/components/calendar";
import { SearchParams, CalendarPricing } from "@/types";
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
    const fromYMD = (s?: string) => {
        if (!s) return undefined;
        const [y, m, d] = s.split("-").map(Number);
        return new Date(y, (m ?? 1) - 1, d ?? 1);
    };

    const parsedDefaults = {
        id: defaultValues.houseId,
        checkIn: fromYMD(defaultValues.checkIn),
        checkOut: fromYMD(defaultValues.checkOut),
        adults: defaultValues.adults,
        children: defaultValues.children,
        rooms: defaultValues.rooms,
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 0 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: "easeOut" }}>
            <CalendarSearchForm defaultValues={parsedDefaults} calendar={calendarPricing} onSearch={onSearch} mode="house" />
        </motion.div>
    );
}
