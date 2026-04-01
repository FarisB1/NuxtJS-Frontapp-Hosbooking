    import {MapPin, ArrowRight, ChevronUp, ChevronDown} from "lucide-react";
    import { useTranslation } from "react-i18next";
    import { useCurrency } from "@/hooks";
    import type { House } from "@/api";
    import { AmenitiesDisplay, Card } from "@/components/ui";
    import { motion } from "framer-motion";
    import { cn } from "@/lib";
    import {useState} from "react";
    import * as React from "react";

    interface Props {
        house: House;
        onClick: (link: string) => void;
        className?: string;
    }

    const HouseCard: React.FC<Props> = ({ house, onClick, className }) => {
        const { t } = useTranslation();
        const { format } = useCurrency();
        const [showFullDesc, setShowFullDesc] = useState(false);
        const isLongDesc = house.description && house.description.length > 180;

        return (
            <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                whileHover={{ scale: 1.01 }}
                className={cn("group", className)}
            >
                <Card className="p-4 flex flex-col md:flex-row gap-4 items-start md:items-start justify-between bg-[color:var(--card)] text-[color:var(--card-foreground)] transition-all duration-300 shadow-sm hover:shadow-lg rounded-xl">
                    {/* Image */}
                    <motion.div
                        className="overflow-hidden rounded-lg w-full md:w-48 h-40 md:self-start flex-shrink-0"
                        whileHover={{ scale: 1.02 }}
                        transition={{ duration: 0.4 }}
                    >
                        <img
                            src={`${house.coverImage}?w=300&q=80`}
                            alt={house.name}
                            className="w-full h-full object-cover rounded-lg transform group-hover:scale-105 transition-transform duration-500"
                        />
                    </motion.div>

                    {/* Center Section */}
                    <div className="flex-1 w-full space-y-1">
                        <h2 className="text-lg font-semibold">{house.name}</h2>
                        <p className="text-sm text-[color:var(--muted-foreground)] flex items-center gap-1">
                            <MapPin className="w-4 h-4" />
                            {house.street}, {house.city}
                        </p>

                        {/* Description with toggle */}
                        {house.description ? (
                            <div className="text-sm mt-2 space-y-1">
                                <p className={cn("transition-all", !showFullDesc && "line-clamp-3")}>
                                    {house.description}
                                </p>
                                {isLongDesc && (
                                    <button
                                        type="button"
                                        onClick={() => setShowFullDesc((prev) => !prev)}
                                        className="text-primary text-xs font-medium flex items-center gap-1 hover:underline mt-1"
                                    >
                                        {showFullDesc ? t("common.showLess", "Show less") : t("common.showMore", "Show more")}
                                        {showFullDesc ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                                    </button>
                                )}
                            </div>
                        ) : (
                            <p className="text-sm mt-2 text-muted-foreground">
                                {t("availability.noDescription")}
                            </p>
                        )}

                        {house.amenities?.length > 0 && (
                            <div className="mt-3">
                                <AmenitiesDisplay amenities={house.amenities} showTooltip={false}/>
                            </div>
                        )}
                    </div>

                    {/* Right Section */}
                    <div className="flex flex-col-reverse md:flex-col items-center md:items-end gap-3 w-full md:w-auto md:self-start">
                        {/* Price */}
                        <div className="text-center md:text-right">
                            {house.startingPrice ? (
                                <>
                                  <span className="text-sm text-[color:var(--muted-foreground)] block md:mb-1">
                                    {t("room.startingFrom")}
                                  </span>
                                    <motion.span
                                        className="text-xl md:text-2xl font-bold text-[color:var(--primary)] inline-block"
                                        animate={{ scale: [1, 1.05, 1], opacity: [1, 0.95, 1] }}
                                        transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
                                    >
                                        {format(Number(house.startingPrice))}
                                    </motion.span>
                                </>
                            ) : (
                                <span className="text-base font-semibold text-[color:var(--muted-foreground)]">
                                  {t("availability.noPrice")}
                                </span>
                            )}
                        </div>

                        {/* Button (with glow on hover) */}
                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => onClick(house.link)}
                            className="w-full md:w-auto flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[color:var(--primary)] text-[color:var(--primary-foreground)] hover:bg-[color:var(--primary)]/90 transition shadow-md hover:shadow-[0_0_10px_var(--primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--ring)] text-sm font-medium"
                            aria-label={t("availability.seeAvailability")}
                            title={t("availability.viewDetails")}
                        >
                            {t("availability.seeAvailability")}
                            <ArrowRight className="w-4 h-4" />
                        </motion.button>
                    </div>
                </Card>
            </motion.div>
        );
    };

    export default HouseCard;
