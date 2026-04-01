import {useCallback, useEffect, useRef, useState} from "react";
import { toast } from "sonner";
import { SearchParams } from "@/types";
import {
    fetchCalendarPricing,
    fetchHouseDetails,
    fetchRooms,
    HouseData,
    HouseImage,
    Room,
} from "@/api";

export function useHouseDetails(houseId: string) {
    const [house, setHouse] = useState<HouseData | null>(null);
    const [images, setImages] = useState<HouseImage[]>([]);
    const [rooms, setRooms] = useState<Room[]>([]);
    const [roomImageBaseUrl, setRoomImageBaseUrl] = useState("");
    const [roomAmenityBaseUrl, setRoomAmenityBaseUrl] = useState("");
    const [calendarPricing, setCalendarPricing] = useState<Record<string, number>>({});
    const [loadingState, setLoadingState] = useState("loading");
    const [loading, setLoading] = useState(false);

    const staticLoadedFor = useRef<string | null>(null);
    const apiHouseIdRef = useRef<string | null>(null); // <-- store API house id

    // If user navigates to a different house route, reset static cache
    useEffect(() => {
        staticLoadedFor.current = null;
        apiHouseIdRef.current = null;
        setHouse(null);
        setImages([]);
    }, [houseId]);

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

            // STATIC: only once per houseId (route)
            if (staticLoadedFor.current !== houseId) {
                setLoading(true);
                setLoadingState("loading");
                try {
                    const res = await fetchHouseDetails({
                        houseId,
                        checkIn: search.checkIn,
                        checkOut: search.checkOut,
                    });

                    if (!res.success || !res.data?.house) {
                        setLoadingState("error");
                        return;
                    }
                    setLoadingState("success");
                    setHouse(res.data.house);
                    setImages(res.data.images || []);
                    apiHouseIdRef.current = res.data.house.id;
                    staticLoadedFor.current = houseId;
                } finally {
                    setLoading(false);
                }
            }

            const apiId = apiHouseIdRef.current ?? houseId;

            // DYNAMIC: always refresh
            const calendarRes = await fetchCalendarPricing(apiId);
            setCalendarPricing(calendarRes.success ? calendarRes.data || {} : {});
            if (!calendarRes.success) {
                toast.error(calendarRes.message || "Failed to load calendar pricing");
            }

            const roomRes = await fetchRooms({
                houseId: apiId,
                id: houseId,
                checkIn: search.checkIn,
                checkOut: search.checkOut,
                adults: search.adults,
                children: search.children,
                rooms: search.rooms,
            });

            if (roomRes.success && roomRes.data) {
                setRooms(roomRes.data.rooms || []);
                setRoomImageBaseUrl(roomRes.data.urls?.image || "");
                setRoomAmenityBaseUrl(roomRes.data.urls?.amenity || "");
            } else {
                setRooms([]);
                setRoomImageBaseUrl("");
                setRoomAmenityBaseUrl("");
                if (!roomRes.success) {
                    toast.error(roomRes.message || "Could not load rooms");
                }
            }
        },
        [houseId]
    );

    return {
        roomImageBaseUrl,
        roomAmenityBaseUrl,
        house,
        images,
        rooms,
        calendarPricing,
        loadingState,
        loading,
        loadAll,
        increaseRoomAvailability,
        decreaseRoomAvailability,
    };
}
