import { CalendarDays, ExternalLink } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button, Card, CardContent, CardHeader, CardTitle } from "@/components/ui";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {useDomain} from "@/hooks";

type Amenity = {
    id: number;
    name: string;
    image: string;
    url: string;
};

type Props = {
    amenities: Amenity[];
    description: string;
    checkIn?: string | null;
    checkOut?: string | null;
};

export default function AmenitiesInfo({
                                          amenities,
                                          description,
                                          checkIn,
                                          checkOut,
                                      }: Props) {
    const { t } = useTranslation();
    const { domain } = useDomain();
    const [showAll, setShowAll] = useState(false);

    const hasAmenities = Array.isArray(amenities) && amenities.length > 0;
    const visible = showAll ? amenities : (amenities || []).slice(0, 8);

    return (
        <motion.div
            className="grid md:grid-cols-3 gap-6 mt-10 font-inter"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
        >
            {/* Left: Description & Amenities */}
            <div className="md:col-span-2 space-y-6">
              {/* Description */}
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.5 }}
              >
                <Card className="bg-card text-card-foreground shadow-md hover:shadow-lg transition-shadow border border-border/40">
                  {/*<CardHeader>*/}
                  {/*  <CardTitle className="text-xl">{t("house.title")}</CardTitle>*/}
                  {/*</CardHeader>*/}
                  <CardContent>
                    <p className="text-sm text-muted-foreground">
                      {description?.trim()
                        ? description
                        : t("house.noDescription", "No description available")}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>

              {/* Amenities */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
              >
                <Card className="bg-card text-card-foreground shadow-md hover:shadow-lg transition-shadow border border-border/40">
                  <CardHeader>
                    <CardTitle className="text-base">{t("house.amenitiesTitle")}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {!hasAmenities ? (
                      <p className="text-sm text-muted-foreground">
                        {t("house.noAmenities", "No amenities listed")}
                      </p>
                    ) : (
                      <div className="relative">
                        <AnimatePresence initial={false}>
                          <motion.div
                            key={showAll ? "all" : "partial"}
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.4, ease: "easeInOut" }}
                            className="overflow-hidden"
                          >
                            <motion.div
                              className="grid [grid-template-columns:repeat(auto-fit,minmax(110px,1fr))] gap-4"
                              initial="hidden"
                              animate="visible"
                              variants={{
                                hidden: {},
                                visible: { transition: { staggerChildren: 0.05 } },
                              }}
                            >
                              {visible.map((amenity) => (
                                <motion.div
                                  key={amenity.id}
                                  whileHover={{
                                    scale: 1.05,
                                    boxShadow: "0 0 8px rgba(255,255,255,0.3)",
                                  }}
                                  transition={{ type: "spring", stiffness: 250, damping: 18 }}
                                  className="flex flex-col items-center text-center p-2 rounded-md hover:bg-muted/30 transition-colors"
                                  title={amenity.name}
                                >
                                  {amenity.url && (
                                    <img
                                      src={amenity.url}
                                      alt={amenity.name}
                                      className="w-6 h-6 object-contain mb-2"
                                    />
                                  )}
                                  <span className="text-xs text-muted-foreground leading-tight whitespace-normal break-words line-clamp-2">
                          {amenity.name}
                        </span>
                                </motion.div>
                              ))}
                            </motion.div>
                          </motion.div>
                        </AnimatePresence>

                        {amenities.length > 8 && (
                          <div className="text-center mt-4">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setShowAll((p) => !p)}
                              className="text-xs text-primary font-medium"
                            >
                              {showAll
                                ? t("amenities.showLess")
                                : t("amenities.showMore", { count: amenities.length - 8 })}
                            </Button>
                          </div>
                        )}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            </div>

            {/* Right: Policies */}
            <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
            >
                <Card className="w-full font-inter relative flex flex-col justify-between min-h-[240px] bg-card text-card-foreground shadow-md hover:shadow-lg transition-shadow border border-border/40">
                    <CardHeader>
                        <CardTitle className="text-base">{t("house.policiesTitle")}</CardTitle>
                    </CardHeader>

                    <CardContent className="space-y-4 text-sm text-muted-foreground">
                        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                            <div className="flex items-center gap-2">
                                <CalendarDays className="w-4 h-4 text-primary" />
                                <span className="text-foreground text-xs md:text-sm">
                  <span className="font-medium">{t("house.checkIn")}:</span>{" "}
                                    {checkIn || t("common.notProvided")}
                </span>
                            </div>
                            <div className="flex items-center gap-2">
                                <CalendarDays className="w-4 h-4 text-primary" />
                                <span className="text-foreground text-xs md:text-sm">
                  <span className="font-medium">{t("house.checkOut")}:</span>{" "}
                                    {checkOut || t("common.notProvided")}
                </span>
                            </div>
                        </div>
                        <p>{t("house.lateCheckoutNote")}</p>
                        <div>
                            <p className="text-foreground font-medium mb-1">{t("house.fees")}:</p>
                            <p>{t("house.feesNote")}</p>
                        </div>
                    </CardContent>

                    <div className="px-6 pb-4 mt-auto">
                        <Button variant="link" className="h-auto p-0 text-sm text-primary font-medium flex items-center gap-1" asChild>
                            <a href={domain?.impressumLink || "#"} target="_blank" rel="noopener noreferrer">
                                {t("house.feesMore")}
                                <ExternalLink className="w-4 h-4" />
                            </a>
                        </Button>
                    </div>
                </Card>
            </motion.div>
        </motion.div>
    );
}
