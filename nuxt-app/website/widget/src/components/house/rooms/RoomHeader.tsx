import { Baby, User } from "lucide-react";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { AmenitiesDisplay } from "@/components/ui";
import type {RoomAmenity} from "@/api";
import type {Amenity} from "@/api/types.ts";

interface RoomHeaderProps {
    name: string;
    roomType: string;
    maximumGuest: number | string;
    maximumAdults: number | string;
    maximumChildren: number | string;
    availableRooms: number;
    amenities?: RoomAmenity[];
    amenityBaseUrl: string;
}

export default function RoomHeader({
                                       name,
                                       maximumAdults,
                                       maximumChildren,
                                       amenities = [],
                                       amenityBaseUrl,
                                   }: RoomHeaderProps) {
    const { t } = useTranslation();

    const mappedAmenities: Amenity[] = amenities.map((a) => ({
        ...a,
        id: Number(a.id),
        url: `${amenityBaseUrl}${a.image}`,
    }));

    return (
        <motion.div className="relative flex flex-col gap-3 mb-6">

            {/* Title */}
            <h3 className="text-2xl font-extrabold leading-tight tracking-tight text-foreground md:text-3xl">
                {name}
            </h3>

            {/* Capacity Info */}
            <div className="mt-1 flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                    <User className="w-4 h-4 text-primary" />
                    <span className="font-medium">{t("room.maxAdults")}</span>: {maximumAdults}
                </div>
                <div className="flex items-center gap-2">
                    <Baby className="w-4 h-4 text-primary" />
                    <span className="font-medium">{t("room.maxChildren")}</span>: {maximumChildren}
                </div>
            </div>

            {/* Amenities */}
            {amenities.length > 0 && (
                <div className="mt-3">
                    <AmenitiesDisplay
                        amenities={mappedAmenities}
                        maxVisible={2}
                        className="mt-1"
                    />
                </div>
            )}
        </motion.div>
    );
}