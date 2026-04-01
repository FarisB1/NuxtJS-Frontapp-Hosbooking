import RoomCard from "./RoomCard";
import type {RatePlan, Room} from "@/api";
import type {RateSelectorValues} from "./RateSelector";
import { motion } from "framer-motion";
import { Skeleton } from "@/components/ui";
import { useEffect, useState } from "react";
import { useInView } from "react-intersection-observer";
import clsx from "clsx";
import { LayoutGrid, PanelLeft } from "lucide-react";
import { useTranslation } from "react-i18next";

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
        value: string
    ) => void;
    onAddToCart: (room: Room, rate: RatePlan) => Promise<void>;
    loading: boolean;
    imageBaseUrl: string;
    amenityBaseUrl: string;
}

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
    const [layout, setLayout] = useState<"grid" | "masonry">("masonry");
    const [visibleCount, setVisibleCount] = useState(6);
    const { ref, inView } = useInView({ triggerOnce: false });
    const { t } = useTranslation();

    useEffect(() => {
        if (inView && visibleCount < rooms.length) {
            setVisibleCount((prev) => prev + 3);
        }
    }, [inView, rooms.length, visibleCount]);

    if (loading) {
        return <RoomsListSkeleton layout={layout} />;
    }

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
            {/* Layout Toggle (hidden on mobile) */}
            <div className="mt-6 mb-6">
                <motion.div
                    className="hidden sm:flex justify-end gap-4"
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4 }}
                >
                    <button
                        onClick={() => setLayout("grid")}
                        className={clsx(
                            "px-4 py-2 text-sm border rounded-lg flex items-center gap-2 transition shadow-sm",
                            layout === "grid"
                                ? "bg-primary text-white shadow-md"
                                : "bg-muted hover:bg-muted/80"
                        )}
                    >
                        <LayoutGrid size={18} />
                        <span>{t("common.grid")}</span>
                    </button>
                    <button
                        onClick={() => setLayout("masonry")}
                        className={clsx(
                            "px-4 py-2 text-sm border rounded-lg flex items-center gap-2 transition shadow-sm",
                            layout === "masonry"
                                ? "bg-primary text-white shadow-md"
                                : "bg-muted hover:bg-muted/80"
                        )}
                    >
                        <PanelLeft size={18} />
                        <span>{t("common.masonry")}</span>
                    </button>
                </motion.div>
            </div>

            <motion.div
                className={clsx(
                    layout === "masonry"
                        ? "columns-1 sm:columns-3 xl:columns-3 gap-8 space-y-8 [column-fill:_balance]"
                        : "grid grid-cols-1 sm:grid-cols-3 xl:grid-cols-3 gap-8"
                )}
                initial="hidden"
                animate="show"
                variants={{
                    hidden: { opacity: 0 },
                    show: {
                        opacity: 1,
                        transition: { staggerChildren: 0.08 },
                    },
                }}
            >
                {rooms.slice(0, visibleCount).map((room) => (
                    <motion.div
                        key={room.id}
                        variants={{ hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0 } }}
                        transition={{ duration: 0.25 }}
                        className={clsx(
                            "rounded-xl bg-card shadow-md hover:shadow-xl transition-shadow duration-300",
                            layout === "masonry"
                                ? "break-inside-avoid mb-8"
                                : "mb-6 sm:mb-8"
                        )}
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

            {/* Lazy load trigger */}
            {visibleCount < rooms.length && <div ref={ref} className="h-10" />}
        </>
    );
};

export default RoomsList;

function RoomsListSkeleton({ layout }: { layout: "grid" | "masonry" }) {
    const wrapper = layout === "masonry"
        ? "columns-1 sm:columns-2 xl:columns-3 gap-8 space-y-8 [column-fill:_balance]"
        : "grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-8";

    return (
        <div className={clsx("mt-8", wrapper)}>
            {[...Array(6)].map((_, i) => (
                <motion.div
                    key={i}
                    className={clsx(
                        "rounded-xl border border-border p-4 md:p-6 bg-card shadow-md",
                        layout === "masonry" ? "break-inside-avoid mb-8" : "mb-6 sm:mb-8"
                    )}
                    initial={{ opacity: 0.4 }}
                    animate={{ opacity: [0.4, 0.8, 0.4] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                >
                    <Skeleton className="h-40 w-full rounded-lg mb-4" />
                    <Skeleton className="h-6 w-1/3 mb-2 rounded-md" />
                    <div className="flex gap-3 mb-4">
                        <Skeleton className="h-4 w-16 rounded" />
                        <Skeleton className="h-4 w-16 rounded" />
                    </div>
                    <Skeleton className="h-10 w-full mb-2 rounded" />
                    <Skeleton className="h-10 w-full rounded" />
                </motion.div>
            ))}
        </div>
    );
}
