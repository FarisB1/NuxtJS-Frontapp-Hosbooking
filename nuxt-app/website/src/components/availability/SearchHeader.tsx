import { useSearchParams } from "react-router-dom";
import { CalendarSearchForm } from "@/components/calendar";

interface SearchHeaderProps {
    className?: string;
}

export default function SearchHeader({ className }: SearchHeaderProps) {
    const [params] = useSearchParams();

    const defaultValues = {
        checkIn: params.get("checkIn") ? new Date(params.get("checkIn") as string) : undefined,
        checkOut: params.get("checkOut") ? new Date(params.get("checkOut") as string) : undefined,
        adults: params.get("adults") || "1",
        children: params.get("children") || "0",
        rooms: params.get("rooms") || "1",
    };

    return (
        <div className={className ?? "mb-6"}>
            <CalendarSearchForm defaultValues={defaultValues} mode="availability" />
        </div>
    );
}
