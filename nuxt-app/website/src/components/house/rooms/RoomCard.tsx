import { RatePlan, Room } from "@/api";
import { motion } from "framer-motion";
import RoomHeader from "./RoomHeader";
import * as React from "react";
import { RatePlanBlock, RoomMedia } from "@/components/house";
import { RateSelectorValues } from "./RateSelector";
import { useTranslation } from "react-i18next";
import i18n from "i18next";
import { formatPrice } from "@/lib";

interface RoomCardProps {
  room: Room;
  selected: Record<string, RateSelectorValues>;
  invalidRates: Record<string, boolean>;
  onRateChange: (
    roomId: string,
    rateName: string,
    field: keyof RateSelectorValues,
    value: string | string[]
  ) => void;
  onAddToCart: (room: Room, rate: RatePlan) => Promise<void>;
  imageBaseUrl: string;
  amenityBaseUrl: string;
  initialVisibleRates?: number;
}

const RoomCard: React.FC<RoomCardProps> = ({
                                             room,
                                             selected,
                                             invalidRates,
                                             onRateChange,
                                             onAddToCart,
                                             imageBaseUrl,
                                             amenityBaseUrl,
                                             initialVisibleRates = 3,
                                           }) => {
  const { t } = useTranslation();

  const isAvailable = (room.availableRooms ?? 0) > 0;
  const plans = room.ratePlans || [];

  const [showAll, setShowAll] = React.useState(false);

  const visiblePlans = showAll
    ? plans
    : plans.slice(0, Math.max(1, initialVisibleRates));
  const remaining = Math.max(0, plans.length - visiblePlans.length);

  return (
    <motion.div
      className="relative flex flex-col overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-xl transition-all mx-auto"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
    >
      {/* Header: Image + Info */}
      <div className="grid md:grid-cols-[320px_1fr] gap-6 p-4 md:p-6">
        {/* Left: Image */}
        <div className="relative rounded-xl overflow-hidden">
          <RoomMedia
            images={room.images}
            baseUrl={imageBaseUrl}
            aspectClass="aspect-[16/9] md:aspect-[4/3]"
            enableLightbox
          />
        </div>

        {/* Right: Info */}
        <div className="flex flex-col sjustify-between gap-4">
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

          {isAvailable && room.availableRooms! < 3 && (
            <div className="rounded bg-orange-100 px-2.5 py-1 text-xs font-semibold text-orange-700 shadow w-max">
              {t("room.onlyLeft", { count: room.availableRooms })}
            </div>
          )}
          {!isAvailable && (
            <div className="rounded bg-red-100 px-2.5 py-1 text-xs font-semibold text-red-700 shadow w-max">
              {t("room.noRoomsAvailable")}
            </div>
          )}
        </div>
      </div>

      {/* Rates */}
      {isAvailable && plans.length > 0 && (
        <div className="border-t border-border px-4 md:px-6 py-6 space-y-6">
          {/*<div className="flex items-center justify-between mb-3">*/}
          {/*  <div className="text-base md:text-lg font-bold">{t("room.rates")}</div>*/}
          {/*  <div className="text-sm text-muted-foreground">*/}
          {/*    {t("room.rateOptions", { count: plans.length })}*/}
          {/*  </div>*/}
          {/*</div>*/}

          <div className="space-y-2">
            {visiblePlans.map((rate) => (
              <div
                key={rate.name}
                className="rounded-2xl border border-border/70 bg-card/60 divide-y divide-border/60 mb-4">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 px-4 py-3">
                  <div className="flex flex-col gap-0.5">
                    <span className="font-semibold text-base">{rate.name}</span>
                    {/*<span className="text-sm text-muted-foreground">*/}
                    {/*  {[rate.meal, rate.policy].filter(Boolean).join(" • ")}*/}
                    {/*</span>*/}
                  </div>

                  <div className="text-sm md:text-base font-semibold whitespace-nowrap">
                    {t("room.startingFrom")} {formatPrice(Number(rate.price), i18n.language)}
                  </div>
                </div>

                <div className="p-4 pt-3">
                  <RatePlanBlock
                    rate={rate}
                    isInvalid={invalidRates[rate.name]}
                    selectedValues={selected[rate.name] || { adults: "", children: "", ages: [] }}
                    onRateChange={(field, value) =>
                      onRateChange(room.id, rate.name, field, value)
                    }
                    onAdd={() => onAddToCart(room, rate)}
                    maxAdults={Number(room.maximumAdults)}
                    maxChildren={Number(room.maximumChildren)}
                    maxGuests={Number(room.maximumGuest)}
                    childrenStartAge={Number(room.childrenStartAge)}
                    childrenEndAge={Number(room.childrenEndAge)}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Show More / Less */}
          {remaining > 0 && (
            <div className="mt-3 flex justify-center">
              <button
                className="text-sm font-medium text-primary hover:underline"
                onClick={() => setShowAll(true)}
              >
                {t("common.showMore", { defaultValue: "Show all" })} {remaining}
              </button>
            </div>
          )}
          {showAll && plans.length > initialVisibleRates && (
            <div className="mt-2 flex justify-center">
              <button
                className="text-xs text-muted-foreground hover:underline"
                onClick={() => setShowAll(false)}
              >
                {t("common.showLess", { defaultValue: "Show less" })}
              </button>
            </div>
          )}
        </div>
      )}
    </motion.div>
  );
};

export default RoomCard;
