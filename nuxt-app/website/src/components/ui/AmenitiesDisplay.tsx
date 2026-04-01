import { useState } from "react";
import { useTranslation } from "react-i18next";
import { cn } from "@/lib";
import { motion } from "framer-motion";
import { Amenity } from "@/api/types.ts";

type Props = {
    amenities: Amenity[];
    maxVisible?: number;
    className?: string;
    showTooltip?: boolean;
};

export function AmenitiesDisplay({ amenities, maxVisible = 5, className, showTooltip = true }: Props) {
    const { t } = useTranslation();

    type AmenityId = Amenity["id"];
    const [expanded, setExpanded] = useState(false);
    const [hoveredAmenity, setHoveredAmenity] = useState<AmenityId | null>(null);

    if (!amenities || amenities.length === 0) return null;

    const visibleAmenities = expanded ? amenities : amenities.slice(0, maxVisible);
    const remainingCount = amenities.length - maxVisible;

    return (
        <div className={cn("flex flex-wrap items-center gap-2 relative", className)}>
            {visibleAmenities.map((amenity) => (
                <motion.div
                    key={amenity.id}
                    whileHover={{ scale: 1.08 }}
                    transition={{ type: "spring", stiffness: 300, damping: 20 }}
                    onMouseEnter={() => setHoveredAmenity(amenity.id)}
                    onMouseLeave={() => setHoveredAmenity(null)}
                    className="relative inline-flex items-center gap-2 p-2 rounded-md bg-[color:var(--accent)] text-[color:var(--accent-foreground)] text-xs cursor-default transition-shadow hover:shadow-[0_0_6px_var(--accent)]"
                >
                    {amenity.url && (
                        <img
                            src={amenity.url}
                            alt={amenity.name}
                            className="w-4 h-4 object-contain"
                        />
                    )}
                    <span>{amenity.name}</span>

                    {showTooltip && hoveredAmenity === amenity.id && (
                        <motion.div
                            initial={{ opacity: 0, y: -4 }}
                            animate={{ opacity: 1, y: -8 }}
                            className="absolute bottom-full mb-1 px-2 py-1 text-xs rounded-md bg-[color:var(--foreground)] text-[color:var(--background)] whitespace-nowrap shadow-md"
                        >
                            {amenity.name}
                        </motion.div>
                    )}
                </motion.div>
            ))}

            {remainingCount > 0 && (
                <button
                    onClick={() => setExpanded(!expanded)}
                    className="text-xs font-medium text-[color:var(--primary)] hover:underline ml-2"
                >
                    {expanded
                        ? t("amenities.showLess")
                        : t("amenities.showMore", { count: remainingCount })}
                </button>
            )}
        </div>
    );
}
