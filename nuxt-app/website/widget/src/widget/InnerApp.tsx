import { useCart, useHouseDetails } from "@/hooks";
import {
    useCallback,
    useEffect,
    useRef,
    useState
} from "react";
import type { CalendarPricing, SearchParams, SelectedRatesByRoom } from "@/types";
import type { Article, RatePlan, Room } from "@/api";
import { ArticlesModal, CartSheet } from "@/components/cart";
import { RoomsList, SearchSection } from "@/components/house";
import { Skeleton } from "@/components/ui";
import { motion } from "framer-motion";

export function InnerApp({ houseId, searchParams }: { houseId: string; searchParams: SearchParams }) {
    const [search, setSearch] = useState<SearchParams>(searchParams);
    const [roomLoading, setRoomLoading] = useState(false);

    const {
        roomImageBaseUrl,
        roomAmenityBaseUrl,
        rooms,
        loading,
        calendarPricing,
        loadAll,
        increaseRoomAvailability,
        decreaseRoomAvailability
    } = useHouseDetails(houseId);

    const {
        open,
        setOpen,
        add,
        remove,
        confirm,
        forceConfirm,
        articlesOpen,
        setArticlesOpen,
        availableArticles,
        mappedItems,
        clear
    } = useCart();

    const closedOnce = useRef(false);
    useEffect(() => {
        if (!closedOnce.current) {
            setOpen(false);
            closedOnce.current = true;
        }
    }, [setOpen]);

    const [selectedRates, setSelectedRates] = useState<SelectedRatesByRoom>({});

    const handleRateChange = (roomId: string, rateName: string, field: string, value: string) => {
        setSelectedRates(prev => ({
            ...prev,
            [roomId]: {
                ...(prev[roomId] || {}),
                [rateName]: {
                    ...(prev[roomId]?.[rateName] || {}),
                    [field]: value
                }
            }
        }));
    };

    const lastSearchRef = useRef<string>("");

    const safeLoadAll = useCallback(
        async (s: SearchParams) => {
            if (!houseId || !s.checkIn || !s.checkOut) return;
            const key = JSON.stringify([houseId, s]);
            if (lastSearchRef.current === key) return;

            lastSearchRef.current = key;
            setRoomLoading(true);
            try {
                await loadAll(s);
            } finally {
                setRoomLoading(false);
            }
        },
        [houseId, loadAll]
    );

    useEffect(() => {
        void safeLoadAll(search);
    }, [safeLoadAll, search]);

    const handleSearch = useCallback(
        async (s: SearchParams) => {
            setRoomLoading(true);
            setSearch(s);
            await safeLoadAll(s);
            setRoomLoading(false);
        },
        [safeLoadAll]
    );

    const handleConfirm = async () => {
        await confirm(houseId, search.checkIn, search.checkOut);
    };

    const handleForceConfirm = async (selectedArticles: Article[]) => {
        try {
            await forceConfirm(selectedArticles, houseId, search.checkIn, search.checkOut);
        } catch (err) {
            console.error("Force confirm failed:", err);
        }
    };

    return (
        <div className="max-w-5xl mx-auto px-4 py-8">
            <SearchSection
                key={houseId}
                defaultValues={search}
                calendarPricing={calendarPricing as CalendarPricing | undefined}
                onSearch={handleSearch}
            />

            {roomLoading ? (
                <RoomsSkeleton />
            ) : (
                <RoomsList
                    key={rooms.map(r => `${r.id}-${r.availableRooms}`).join(",")}
                    rooms={rooms}
                    selectedRates={selectedRates}
                    invalidRates={{}}
                    onRateChange={handleRateChange}
                    onAddToCart={async (room: Room, rate: RatePlan) => {
                        const success = await add(
                            room,
                            rate,
                            selectedRates[room.id]?.[rate.name] || { adults: "", children: "" },
                            houseId,
                            search.checkIn,
                            search.checkOut
                        );
                        if (success) {
                            decreaseRoomAvailability(room.id);
                        }
                    }}
                    loading={loading}
                    imageBaseUrl={roomImageBaseUrl}
                    amenityBaseUrl={roomAmenityBaseUrl}
                />
            )}

            {(open || mappedItems.length > 0) && (
                <CartSheet
                    cart={mappedItems}
                    open={open}
                    onOpenChange={setOpen}
                    onRemove={(index) => {
                        const removedItem = mappedItems[index];
                        if (removedItem?.roomId) increaseRoomAvailability(removedItem.roomId);
                        remove(index);
                    }}
                    onContinue={handleConfirm}
                />
            )}

            <ArticlesModal
                open={articlesOpen}
                onClose={() => setArticlesOpen(false)}
                articles={availableArticles}
                onConfirm={async (selected) => {
                    setArticlesOpen(false);
                    await handleForceConfirm(selected);
                    clear();
                    setOpen(false);
                }}
            />
        </div>
    );
}

function RoomsSkeleton() {
    return (
        <div className="space-y-8 mt-8">
            {[...Array(3)].map((_, i) => (
                <motion.div
                    key={i}
                    className="rounded-xl p-5 border bg-card shadow-sm"
                    initial={{ opacity: 0.4 }}
                    animate={{ opacity: [0.4, 0.8, 0.4] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                >
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 gap-2">
                        <Skeleton className="h-5 w-1/3 rounded" />
                        <div className="flex gap-4">
                            <Skeleton className="h-4 w-20 rounded" />
                            <Skeleton className="h-4 w-20 rounded" />
                            <Skeleton className="h-4 w-20 rounded" />
                        </div>
                    </div>
                    <Skeleton className="h-4 w-24 mb-4 rounded" />
                    <div className="space-y-3">
                        {[...Array(2)].map((_, idx) => (
                            <div key={idx} className="border rounded-lg p-4 bg-muted/40 space-y-3">
                                <Skeleton className="h-4 w-1/2 rounded" />
                                <Skeleton className="h-3 w-full rounded" />
                                <Skeleton className="h-3 w-3/4 rounded" />
                                <div className="flex gap-3 pt-2">
                                    <Skeleton className="h-10 w-20 rounded-lg" />
                                    <Skeleton className="h-10 w-32 rounded-lg" />
                                </div>
                            </div>
                        ))}
                    </div>
                </motion.div>
            ))}
        </div>
    );
}
