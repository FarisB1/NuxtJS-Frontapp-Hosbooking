import RoomCard from "./RoomCard";
import { RatePlan, Room } from "@/api";
import { RateSelectorValues } from "./RateSelector";
import { motion } from "framer-motion";
import { Skeleton } from "@/components/ui";
import { useEffect, useState } from "react";
import { useInView } from "react-intersection-observer";
import clsx from "clsx";
import { useTranslation } from "react-i18next";
import * as React from "react";

interface SelectedRatesByRoom {
    [roomId: string]: Record<string, RateSelectorValues>;
}

interface RoomsListProps {
    rooms: Room[];
    selectedRates: SelectedRatesByRoom;
    invalidRates: Record<string, boolean>;
    onRateChange: (
        roomId: string,
        rateName: string,
        field: keyof RateSelectorValues,
        value: string | string[]
    ) => void;
    onAddToCart: (room: Room, rate: RatePlan) => Promise<void>;
    loading: boolean;
    imageBaseUrl: string;
    amenityBaseUrl: string;
}

const LIST = "flex flex-col gap-8";

const RoomsList: React.FC<RoomsListProps> = ({
                                                 rooms,
                                                 selectedRates,
                                                 invalidRates,
                                                 onRateChange,
                                                 onAddToCart,
                                                 loading,
                                                 imageBaseUrl,
                                                 amenityBaseUrl,
                                             }) => {
    const [visibleCount, setVisibleCount] = useState(6);
    const { ref, inView } = useInView({ triggerOnce: false });
    const { t } = useTranslation();

    useEffect(() => {
        if (inView && visibleCount < rooms.length) {
            setVisibleCount((prev) => prev + 2); // load 2 more rows at a time
        }
    }, [inView, rooms.length, visibleCount]);

    if (loading) return <RoomsListSkeleton />;

    if (!rooms.length) {
        return (
            <motion.p
                className="text-muted-foreground mt-6 text-center"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3 }}
            >
                {t("availability.noResults")}
            </motion.p>
        );
    }

    return (
        <>
            <motion.div
                layout
                className={clsx("mt-6 mb-6", LIST)}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.25 }}
            >
                {rooms.slice(0, visibleCount).map((room) => (
                    <motion.div
                        key={room.id}
                        layout="size"
                        transition={{ layout: { duration: 0.25, ease: "easeOut" } }}
                        className="w-full self-start"
                    >
                        <RoomCard
                            room={room}
                            selected={selectedRates[room.id] || {}}
                            invalidRates={invalidRates}
                            onRateChange={onRateChange}
                            onAddToCart={onAddToCart}
                            imageBaseUrl={imageBaseUrl}
                            amenityBaseUrl={amenityBaseUrl}
                        />
                    </motion.div>
                ))}
            </motion.div>

            {visibleCount < rooms.length && <div ref={ref} className="h-10" />}
        </>
    );
};

export default RoomsList;

function RoomsListSkeleton() {
    return (
        <div className={clsx("mt-8", LIST)}>
            {[...Array(3)].map((_, i) => (
                <motion.div
                    key={i}
                    className="w-full md:max-w-[1000px] mx-auto rounded-2xl border border-border p-4 md:p-6 bg-card shadow-md"
                    initial={{ opacity: 0.4 }}
                    animate={{ opacity: [0.4, 0.8, 0.4] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                >
                    <div className="grid md:grid-cols-[360px_1fr] gap-5">
                        <Skeleton className="h-56 md:h-[220px] w-full rounded-xl" />
                        <div className="space-y-3">
                            <Skeleton className="h-7 w-1/3 rounded-md" />
                            <Skeleton className="h-4 w-1/2 rounded" />
                            <Skeleton className="h-28 w-full rounded" />
                        </div>
                    </div>
                </motion.div>
            ))}
        </div>
    );
}
