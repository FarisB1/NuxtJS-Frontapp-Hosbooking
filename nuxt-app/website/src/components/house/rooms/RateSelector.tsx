// RateSelector.tsx
import * as React from "react";
import { useTranslation } from "react-i18next";
import {
  Button,
  Label,
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui";
import { Users } from "lucide-react";
import { NumberStepper } from "@/components/ui";

export interface RateSelectorValues {
  adults: string;
  children: string;
  ages: string[];
}

export interface RateSelectorProps {
  selected: RateSelectorValues;
  onChange: (field: keyof RateSelectorValues, value: string | string[]) => void;
  maxAdults?: number;
  maxChildren?: number;
  maxGuests?: number;
  childrenStartAge?: number | string;
  childrenEndAge?: number | string;
  layout?: "stack" | "inline";
  showCapacityChip?: boolean;
}

const clamp = (v: number, lo = 0, hi = Number.POSITIVE_INFINITY) =>
  Math.max(lo, Math.min(v, hi));

export default function RateSelector({
                                       selected,
                                       onChange,
                                       maxAdults,
                                       maxChildren,
                                       maxGuests,
                                       childrenStartAge,
                                       childrenEndAge,
                                       layout = "stack",
                                       showCapacityChip = false,
                                     }: RateSelectorProps) {
  const { t } = useTranslation();

  const a = parseInt(selected.adults || "0", 10) || 0;
  const c = parseInt(selected.children || "0", 10) || 0;
  const ages = Array.isArray(selected.ages) ? selected.ages : [];

  const CAP = Number.isFinite(maxGuests ?? NaN)
    ? (maxGuests as number)
    : Number.POSITIVE_INFINITY;

  const effMaxAdults = Math.max(0, Math.min(maxAdults ?? CAP, CAP - c));
  const effMaxChildren = Math.max(0, Math.min(maxChildren ?? CAP, CAP - a));
  const remaining = Number.isFinite(CAP) ? Math.max(0, CAP - (a + c)) : undefined;

  React.useEffect(() => {
    const next = Array.from({ length: Math.max(0, c) }, (_, i) => ages[i] ?? "");
    if (next.length !== ages.length) onChange("ages", next);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [c]);

  const setAdults = (n: number) => onChange("adults", String(clamp(n, 0, effMaxAdults)));
  const setChildren = (n: number) =>
    onChange("children", String(clamp(n, 0, effMaxChildren)));

  const childAgeMin = Number.isFinite(Number(childrenStartAge))
    ? Math.max(0, Math.floor(Number(childrenStartAge)))
    : 0;
  const childAgeMax = Number.isFinite(Number(childrenEndAge))
    ? Math.max(childAgeMin, Math.floor(Number(childrenEndAge)))
    : 17;

  // ---------- INLINE LAYOUT ----------
  if (layout === "inline") {
    return (
      <div className="flex w-full flex-wrap items-end gap-3">
        {/* Adults */}
        <div className="min-w-[170px] flex-1">
          <Label className="text-xs text-muted-foreground">
            {t("calendar.adults", { defaultValue: "Adults" })}
          </Label>
          <NumberStepper
            value={a}
            min={0}
            max={effMaxAdults}
            onChange={setAdults}
            className="h-12 w-full rounded-xl border border-border bg-background shadow-sm"
            ariaLabel={t("calendar.adults", { defaultValue: "Adults" })}
          />
        </div>

        {/* Children */}
        <div className="min-w-[170px] flex-1">
          <Label className="text-xs text-muted-foreground">
            {t("calendar.children", { defaultValue: "Children" })}
          </Label>
          <NumberStepper
            value={c}
            min={0}
            max={effMaxChildren}
            onChange={setChildren}
            className="h-12 w-full rounded-xl border border-border bg-background shadow-sm"
            ariaLabel={t("calendar.children", { defaultValue: "Children" })}
          />
        </div>

        {/* Children ages (as a compact popover) */}
        {c > 0 && (maxChildren ?? 1) > 0 && (
          <div className="min-w-[220px] flex-1 md:flex-none">
            <Label className="text-xs text-muted-foreground md:invisible">&nbsp;</Label>
            <AgePicker
              count={c}
              values={ages}
              onChange={(vals) => onChange("ages", vals)}
              minAge={childAgeMin}
              maxAge={childAgeMax}
            />
          </div>
        )}

        {/* Capacity chip (only if CAP is finite) */}
        {showCapacityChip && Number.isFinite(CAP) && (
          <div className="ml-auto hidden md:flex items-center gap-2 rounded-md border px-2 py-1 text-xs text-muted-foreground">
            <Users className="h-4 w-4" />
            <span className="font-medium">
              {t("room.maxGuests", { count: CAP, defaultValue: "Max. guests: {{count}}" })}
            </span>
            <span
              className={
                "ml-2 rounded-md px-1.5 py-0.5 font-semibold " +
                ((remaining ?? 0) === 0
                  ? "bg-destructive/10 text-destructive"
                  : "bg-primary/10 text-primary")
              }
            >
              {t("room.remaining", { count: remaining ?? 0, defaultValue: "Remaining: {{count}}" })}
            </span>
          </div>
        )}
      </div>
    );
  }

  // ---------- DEFAULT STACK LAYOUT ----------
  return (
    <div className="grid w-full grid-cols-2 gap-3 md:grid-cols-[1fr_1fr_auto]">
      {/* Adults */}
      <div className="flex flex-col gap-1">
        <Label className="text-xs text-muted-foreground">
          {t("calendar.adults", { defaultValue: "Adults" })}
        </Label>
        <NumberStepper
          value={a}
          min={0}
          max={effMaxAdults}
          onChange={setAdults}
          className="h-12 w-full rounded-xl border border-border bg-background shadow-sm"
          ariaLabel={t("calendar.adults", { defaultValue: "Adults" })}
        />
      </div>

      {/* Children */}
      <div className="flex flex-col gap-1">
        <Label className="text-xs text-muted-foreground">
          {t("calendar.children", { defaultValue: "Children" })}
        </Label>
        <NumberStepper
          value={c}
          min={0}
          max={effMaxChildren}
          onChange={setChildren}
          className="h-12 w-full rounded-xl border border-border bg-background shadow-sm"
          ariaLabel={t("calendar.children", { defaultValue: "Children" })}
        />
      </div>

      {c > 0 && (maxChildren ?? 1) > 0 ? (
        <div className="col-span-2 flex flex-col gap-1 md:col-span-1">
          <Label className="text-xs text-muted-foreground md:invisible">&nbsp;</Label>
          <AgePicker
            count={c}
            values={ages}
            onChange={(vals) => onChange("ages", vals)}
            minAge={childAgeMin}
            maxAge={childAgeMax}
          />
        </div>
      ) : (
        <div className="hidden md:block" />
      )}

      {/* Capacity hint (mobile) */}
      {Number.isFinite(CAP) && (
        <div className="col-span-2 mt-1 flex items-center justify-between rounded-lg border bg-muted/30 px-3 py-2 md:hidden">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Users className="h-4 w-4" />
            <span className="font-medium">
              {t("room.maxGuests", { count: CAP, defaultValue: "Max guests: {{count}}" })}
            </span>
          </div>
          <span
            className={
              "rounded-md px-2 py-1 text-xs font-semibold " +
              ((remaining ?? 0) === 0 ? "bg-destructive/10 text-destructive" : "bg-primary/10 text-primary")
            }
          >
            {t("room.remaining", { count: remaining ?? 0, defaultValue: "Remaining: {{count}}" })}
          </span>
        </div>
      )}
    </div>
  );
}

function AgePicker({
                     count,
                     values,
                     onChange,
                     minAge = 0,
                     maxAge = 17,
                   }: {
  count: number;
  values: string[];
  onChange: (next: string[]) => void;
  minAge?: number;
  maxAge?: number;
}) {
  const { t } = useTranslation();
  const [open, setOpen] = React.useState(false);

  const setAge = (idx: number, val: string) => {
    const next = [...values];
    next[idx] = val;
    onChange(next);
  };

  const selectedWithinCount = (values ?? []).slice(0, count);
  const chosen = selectedWithinCount.filter((v) => v && /^\d+$/.test(v));
  const summary = chosen.join(", ");
  const showSummary = chosen.length > 0;

  const aria = showSummary
    ? t("room.ages", { defaultValue: "Ages" }) + ` (${count}): ` + summary
    : t("room.ages", { defaultValue: "Ages" }) + ` (${count})`;

  const lo = Math.max(0, Math.floor(minAge));
  const hi = Math.max(lo, Math.floor(maxAge));
  const options = Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          className="h-12 w-full rounded-xl hover:bg-muted/40 justify-between"
          aria-label={aria}
          title={aria}
        >
          <span className="truncate">
            {t("room.ages", { defaultValue: count === 1 ? "Age" : "Ages" })} ({count})
            {showSummary ? ` • ${summary}` : ""}
          </span>
          {!showSummary && (
            <span className="ml-2 inline-block h-1.5 w-1.5 rounded-full bg-muted-foreground/50" />
          )}
        </Button>
      </PopoverTrigger>

      <PopoverContent align="start" sideOffset={6} className="w-[min(92vw,360px)] rounded-2xl p-3">
        <div className="max-h-72 overflow-auto pr-1">
          {Array.from({ length: count }).map((_, idx) => {
            const selected = values[idx] ?? "";
            return (
              <div key={idx} className="mb-3 last:mb-0">
                <Label className="mb-2 block text-xs text-muted-foreground">
                  {t("calendar.childrenAge", { defaultValue: "Child's age" })} #{idx + 1}
                </Label>

                <div className="grid grid-cols-6 gap-1.5">
                  {options.map((age) => {
                    const val = String(age);
                    const active = selected === val;
                    return (
                      <button
                        key={val}
                        type="button"
                        onClick={() => setAge(idx, val)}
                        className={
                          "h-8 rounded-md border text-xs transition " +
                          (active
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-transparent bg-muted/40 hover:bg-muted")
                        }
                        aria-pressed={active}
                      >
                        {age}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-3 flex justify-end">
          <Button size="sm" onClick={() => setOpen(false)}>
            {t("common.done", { defaultValue: "Done" })}
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
