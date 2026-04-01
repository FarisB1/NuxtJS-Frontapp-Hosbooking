import { useCallback, useState } from "react";
import { toast } from "sonner";
import type {SearchParams} from "@/types";
import {
    fetchCalendarPricing,
    fetchHouseDetails,
    fetchRooms,
    type Room,
} from "@/api";

export function useHouseDetails(houseId: string) {
    const [rooms, setRooms] = useState<Room[]>([]);
    const [roomImageBaseUrl, setRoomImageBaseUrl] = useState("");
    const [roomAmenityBaseUrl, setRoomAmenityBaseUrl] = useState("");
    const [calendarPricing, setCalendarPricing] = useState<
        Record<string, number>
    >({});
    const [loading, setLoading] = useState(false);

    const decreaseRoomAvailability = (roomId: string) => {
        setRooms((prev) =>
            prev.map((r) =>
                r.id === roomId
                    ? { ...r, availableRooms: Math.max((r.availableRooms ?? 1) - 1, 0) }
                    : r
            )
        );
    };

    const increaseRoomAvailability = (roomId: string) => {
        setRooms((prev) =>
            prev.map((r) =>
                r.id === roomId
                    ? { ...r, availableRooms: (r.availableRooms ?? 0) + 1 }
                    : r
            )
        );
    };

    const loadAll = useCallback(
        async (search: SearchParams) => {
            if (!houseId || !search.checkIn || !search.checkOut) return;

            setLoading(true);
            try {
                const res = await fetchHouseDetails({
                    houseId,
                    checkIn: search.checkIn,
                    checkOut: search.checkOut,
                });

                if (!res.success || !res.data?.house) {
                    toast.error(res.message || "Could not load house");
                    return;
                }

                const calendarRes = await fetchCalendarPricing(res.data.house.id);
                setCalendarPricing(
                    calendarRes.success ? calendarRes.data || {} : {}
                );
                if (!calendarRes.success)
                    toast.error(
                        calendarRes.message || "Failed to load calendar pricing"
                    );

                const roomRes = await fetchRooms({
                    houseId: res.data.house.id,
                    id: houseId,
                    checkIn: search.checkIn,
                    checkOut: search.checkOut,
                    adults: search.adults,
                    children: search.children,
                    rooms: search.rooms,
                });

                if (roomRes.success && roomRes.data)
                {
                    setRooms(roomRes.data.rooms || []);
                    setRoomImageBaseUrl(roomRes.data.urls?.image || "");
                    setRoomAmenityBaseUrl(roomRes.data.urls?.amenity || "");
                }
                else
                {
                    setRooms([]);
                    setRoomImageBaseUrl("");
                    setRoomAmenityBaseUrl("");
                }

                if (!roomRes.success)
                    toast.error(roomRes.message || "Could not load rooms");
            } finally {
                setLoading(false);
            }
        },
        [houseId]
    );

    return {
        roomImageBaseUrl,
        roomAmenityBaseUrl,
        rooms,
        calendarPricing,
        loading,
        loadAll,
        increaseRoomAvailability,
        decreaseRoomAvailability,
    };
}
