import type {RatePlan, Room} from "@/api";
import { motion } from "framer-motion";
import RoomHeader from "./RoomHeader";
import * as React from "react";
import {RatePlanBlock, RoomGallery} from "@/components/house";
import type {RateSelectorValues} from "./RateSelector";
import {
    Accordion,
    AccordionItem,
    AccordionTrigger,
    AccordionContent,
} from "@/components/ui";
import {useTranslation} from "react-i18next";

interface RoomCardProps {
    room: Room;
    selected: Record<string, RateSelectorValues>;
    invalidRates: Record<string, boolean>;
    onRateChange: (
        roomId: string,
        rateName: string,
        field: keyof RateSelectorValues,
        value: string
    ) => void;
    onAddToCart: (room: Room, rate: RatePlan) => Promise<void>;
    imageBaseUrl: string;
    amenityBaseUrl: string;
}

const RoomCard: React.FC<RoomCardProps> = ({
                                               room,
                                               selected,
                                               invalidRates,
                                               onRateChange,
                                               onAddToCart,
                                               imageBaseUrl,
                                               amenityBaseUrl,
                                           }) => {
    const { t } = useTranslation();

    const isAvailable = (room.availableRooms ?? 0) > 0;

    return (
        <motion.div
            className="relative overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-xl transition-all hover:shadow-2xl hover:scale-[1.01]"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ y: -2 }}
            transition={{ duration: 0.3 }}
        >
            <div className="flex flex-col">
                {/* Image on top for mobile, left for desktop */}
                {room.images?.length > 0 && (
                    <RoomGallery
                        images={room.images}
                        baseUrl={imageBaseUrl}
                        showControlsInline={true}
                        className="w-full h-56"
                    />
                )}

                {/* Availability Badge ONLY on image */}
                {isAvailable && room.availableRooms <= 5 && (
                    <div className="absolute top-3 left-3 bg-orange-100 text-orange-700 text-xs font-semibold px-2.5 py-1 rounded shadow z-10">
                        {t("room.onlyLeft", { count: room.availableRooms })}
                    </div>
                )}
                {!isAvailable && (
                    <div className="absolute top-3 left-3 bg-red-100 text-red-700 text-xs font-semibold px-2.5 py-1 rounded shadow z-10">
                        {t("room.noRoomsAvailable")}
                    </div>
                )}

                {/* Content */}
                <div className="p-4 md:p-5 flex-1">
                    <RoomHeader
                        name={room.name}
                        roomType={room.roomType}
                        maximumGuest={room.maximumGuest}
                        maximumAdults={room.maximumAdults}
                        maximumChildren={room.maximumChildren}
                        availableRooms={room.availableRooms}
                        amenities={room.amenities}
                        amenityBaseUrl={amenityBaseUrl}
                    />

                    {/* Unified Accordion with All Rate Plans */}
                    {isAvailable && room.ratePlans?.length && (
                        <Accordion type="single" collapsible className="border rounded-lg">
                            <AccordionItem value={`room-${room.id}`}>
                                <AccordionTrigger className="px-4 py-3 font-semibold text-sm md:text-base text-primary hover:no-underline">
                                    <div className="flex flex-col items-start">
                                        <span>{room.ratePlans.map(r => r.name).join(" + ")}</span>
                                        <span className="text-xs text-muted-foreground">
                                           {t("room.rateOptions", { count: room.ratePlans.length })}
                                        </span>
                                    </div>
                                </AccordionTrigger>
                                <AccordionContent className="p-4 space-y-4 w-full">
                                    {room.ratePlans.map((rate) => (
                                        <RatePlanBlock
                                            key={rate.name}
                                            rate={rate}
                                            isInvalid={invalidRates[rate.name]}
                                            selectedValues={selected[rate.name] || { adults: "", children: "" }}
                                            onRateChange={(field, value) =>
                                                onRateChange(room.id, rate.name, field, value)
                                            }
                                            onAdd={() => onAddToCart(room, rate)}
                                        />
                                    ))}
                                </AccordionContent>
                            </AccordionItem>
                        </Accordion>
                    )}
                </div>
            </div>
        </motion.div>
    );
};

export default RoomCard;
