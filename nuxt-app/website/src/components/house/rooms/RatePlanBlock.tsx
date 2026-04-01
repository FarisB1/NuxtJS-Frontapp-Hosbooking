// RatePlanBlock.tsx (kompletna zamjena rendera unutra – logika ostaje ista)
import * as React from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui";
import RateSelector, { RateSelectorValues } from "./RateSelector";
import { Check, Loader2, ShoppingCart as ShoppingCartIcon, Users } from "lucide-react";
import { RatePlan } from "@/api";

interface RatePlanBlockProps {
  rate: RatePlan;
  isInvalid: boolean;
  selectedValues: RateSelectorValues;
  onRateChange: (field: keyof RateSelectorValues, value: string | string[]) => void;
  onAdd: () => void | boolean | Promise<void | boolean>;
  maxAdults?: number;
  maxChildren?: number;
  maxGuests?: number;
  childrenStartAge?: number | string;
  childrenEndAge?: number | string;
}

export const RatePlanBlock: React.FC<RatePlanBlockProps> = ({
                                                              rate,
                                                              isInvalid,
                                                              selectedValues,
                                                              onRateChange,
                                                              onAdd,
                                                              maxAdults,
                                                              maxChildren,
                                                              maxGuests,
                                                              childrenStartAge,
                                                              childrenEndAge,
                                                            }) => {
  const { t } = useTranslation();
  const [adding, setAdding] = React.useState(false);

  const a = parseInt(selectedValues.adults || "0", 10) || 0;
  const c = parseInt(selectedValues.children || "0", 10) || 0;
  const cap = Number.isFinite(maxGuests ?? NaN) ? (maxGuests as number) : Number.POSITIVE_INFINITY;
  const remaining = Number.isFinite(cap) ? Math.max(0, cap - (a + c)) : undefined;

  const hasAdult = a >= 1;
  const cannotAdd = !hasAdult || isInvalid;

  const handleAdd = async () => {
    if (cannotAdd || adding) return;
    setAdding(true);
    try {
      await Promise.resolve(onAdd?.());
    } finally {
      setAdding(false);
    }
  };

  return (
    <div className="px-4 pb-4 pt-3">
      {/* HEADER: bullets + (capacity + validation) ispod podnaslova */}
      <div className="flex flex-col gap-2 md:grid md:grid-cols-[1fr_auto] md:items-start md:gap-3">
        {/* Lijevo: bullets zauzima sav prostor */}
        <ul className="list-none space-y-1 text-sm text-muted-foreground">
          {rate.meal && <Bullet text={rate.meal} />}
          {rate.policy && <Bullet text={rate.policy} />}
          {rate.minimumStay && (
            <Bullet text={t("room.minStayWithCount", { count: Number(rate.minimumStay) })} />
          )}
        </ul>

        {/* Desno: poravnano udesno, wrapa na malim ekranima */}
        <div className="mt-1 flex flex-wrap items-center justify-start gap-3 text-xs md:justify-end md:mt-0">
          {Number.isFinite(cap) && (
            <span className="inline-flex items-center gap-2 rounded-md border px-2 py-1 text-muted-foreground">
        <Users className="h-4 w-4" />
        <span className="font-medium">
          {t("room.maxGuests", { count: cap, defaultValue: "Max. guests: {{count}}" })}
        </span>
        <span
          className={
            "ml-1 rounded-md px-1.5 py-0.5 font-semibold " +
            ((remaining ?? 0) === 0
              ? "bg-destructive/10 text-destructive"
              : "bg-primary/10 text-primary")
          }
        >
          {t("room.remaining", { count: remaining ?? 0, defaultValue: "Remaining: {{count}}" })}
        </span>
      </span>
          )}

          {cannotAdd && (
            <span
              className="text-destructive"
              aria-live="polite"
            >
        {!hasAdult ? t("room.adultRequired") : t("room.ageRequiredForChildren")}
      </span>
          )}
        </div>
      </div>

      {/* CONTROL BAR: selector (inline) + CTA desno */}
      <div className="mt-3 border-t pt-3">
        <div className="flex w-full flex-col gap-3 md:flex-row md:items-end">
          <div className="flex-1">
            <RateSelector
              layout="inline"
              showCapacityChip={false}
              selected={selectedValues}
              onChange={onRateChange}
              maxAdults={maxAdults}
              maxChildren={maxChildren}
              maxGuests={maxGuests}
              childrenStartAge={childrenStartAge}
              childrenEndAge={childrenEndAge}
            />
          </div>

          <div className="md:ml-2">
            <Button
              onClick={handleAdd}
              disabled={cannotAdd || adding}
              aria-busy={adding}
              className="h-12 w-full md:w-[220px] rounded-xl px-5"
            >
              {adding ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {t("common.pleaseWait")}
                </>
              ) : (
                <>
                  <ShoppingCartIcon className="mr-2 h-4 w-4" />
                  {t("room.addToCart")}
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

const Bullet: React.FC<{ text: string }> = ({ text }) => (
  <li className="flex items-center gap-2">
    <Check className="h-4 w-4 text-green-500" />
    {text}
  </li>
);

export default RatePlanBlock;
