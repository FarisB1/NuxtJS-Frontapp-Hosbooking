// src/components/ui/DateRangePicker.tsx
import * as React from "react";
import { createPortal, flushSync } from "react-dom";
import {
    addMonths, eachDayOfInterval, endOfMonth, format as dfFormat,
    isAfter, isBefore, isSameDay, isWithinInterval,
    startOfDay, startOfMonth, startOfToday,
} from "date-fns";
import type { Locale } from "date-fns";
import { Calendar as CalendarIcon, ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import type { DateRange } from "react-day-picker";
import { Button } from "@/components/ui";

// utils
const cn = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(" ");
const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n));

// anchored position
function useAnchoredPosition<T extends HTMLElement, P extends HTMLElement>(
    open: boolean,
    anchor: React.RefObject<T | null>,
    panel: React.RefObject<P | null>,
    desiredWidth: number,
    gap = 8,
    placement: "auto" | "top" | "bottom" = "auto"
) {
    const [pos, setPos] = React.useState<{ top: number; left: number; width: number } | null>(null);

    const recompute = React.useCallback(() => {
        if (!open || !anchor.current) return;
        const r = anchor.current.getBoundingClientRect();
        const vw = window.innerWidth;
        const vh = window.innerHeight;

        const width = clamp(
            Math.max(r.width, desiredWidth),
            Math.min(320, vw - 16),
            Math.min(desiredWidth, vw - 16)
        );

        const left = clamp(r.left, 8, vw - 8 - width);

        // Decide whether to place above or below, measuring the panel when available
        let top = r.bottom + gap; // default below

        const ph = panel.current?.offsetHeight ?? 0;
        const spaceBelow = vh - r.bottom - gap;
        const spaceAbove = r.top - gap;

        const wantTop =
            placement === "top" ||
            (placement === "auto" && ph > 0 && spaceBelow < ph && spaceAbove > spaceBelow);

        if (wantTop) {
            top = r.top - gap - ph;
        }

        setPos({ left: left + window.scrollX, top: top + window.scrollY, width });
    }, [open, anchor, panel, desiredWidth, gap, placement]);

    React.useLayoutEffect(() => {
        if (!open) return;
        // Initial computation
        recompute();

        const fn = () => recompute();
        window.addEventListener("scroll", fn, { passive: true, capture: true });
        window.addEventListener("resize", fn, { passive: true, capture: true });

        // Recompute when the panel resizes (content height changes, responsive months, etc.)
        let ro: ResizeObserver | null = null;
        if (panel.current && "ResizeObserver" in window) {
            ro = new ResizeObserver(() => recompute());
            ro.observe(panel.current);
        }

        // Also schedule a frame after mount in case the panel height wasn't known on the first pass
        const raf = requestAnimationFrame(() => recompute());

        return () => {
            window.removeEventListener("scroll", fn, true);
            window.removeEventListener("resize", fn, true);
            if (ro) ro.disconnect();
            cancelAnimationFrame(raf);
        };
    }, [open, recompute, panel]);

    return pos;
}

// outside click
function useOutsideClose(
    open: boolean,
    container: React.RefObject<HTMLElement | null>,
    anchor: React.RefObject<HTMLElement | null>,
    onClose: () => void
) {
    React.useEffect(() => {
        if (!open) return;
        const onPointerDown = (e: PointerEvent) => {
            const c = container.current;
            const a = anchor.current;
            const t = e.target as Node | null;
            if (!c || !t) return;
            if (c.contains(t)) return;
            if (a && a.contains(t)) return;
            onClose();
        };
        document.addEventListener("pointerdown", onPointerDown, true);
        return () => document.removeEventListener("pointerdown", onPointerDown, true);
    }, [open, container, anchor, onClose]);
}

export type DateRangePickerProps = {
    value?: DateRange;
    defaultValue?: DateRange;
    onChange?: (range: DateRange | undefined) => void;
    placeholder?: string;
    className?: string;

    disabled?: (date: Date) => boolean;
    /** Optional, overridden by `calendar` if provided */
    minDate?: Date;
    /** Optional, overridden by `calendar` if provided */
    maxDate?: Date;

    locale?: Locale;
    numberOfMonths?: 1 | 2;

    /** Map of "yyyy-MM-dd" => price */
    calendar?: Record<string, number>;
    showPrice?: boolean;
    priceFormatter?: (price: number, date: Date) => string;
};

export function DateRangePicker({
                                    value,
                                    defaultValue,
                                    onChange,
                                    placeholder = "Pick a date range",
                                    className,
                                    disabled,
                                    minDate,
                                    maxDate,
                                    locale,
                                    numberOfMonths = 2,
                                    calendar,
                                    showPrice = true,
                                    priceFormatter = (n) => `€${n}`,
                                }: DateRangePickerProps) {
    const today = startOfToday();

    const [open, setOpen] = React.useState(false);
    const [hovered, setHovered] = React.useState<Date | null>(null);
    const [draftFrom, setDraftFrom] = React.useState<Date | undefined>(undefined);

    // If a calendar map is present, derive min/max from its first/last key
    const calendarMinMax = React.useMemo(() => {
        if (!calendar) return { min: undefined as Date | undefined, max: undefined as Date | undefined };
        const keys = Object.keys(calendar).sort(); // "yyyy-MM-dd" sorts lexicographically fine
        if (keys.length === 0) return { min: undefined, max: undefined };
        const parse = (s: string) => startOfDay(new Date(`${s}T00:00:00`));
        return { min: parse(keys[0]), max: parse(keys[keys.length - 1]) };
    }, [calendar]);

    const effMinDate = calendarMinMax.min ?? (minDate ? startOfDay(minDate) : undefined);
    const effMaxDate = calendarMinMax.max ?? (maxDate ? startOfDay(maxDate) : undefined);

    // treat as controlled: derive from props (fallback to defaultValue once)
    const derived  = value ?? defaultValue;
    const propFrom = derived?.from;
    const propTo   = derived?.to;

    // active values used by the calendar UI
    const from = draftFrom ?? propFrom;
    const to   = draftFrom ? undefined : propTo;

    // month nav
    const initialMonthSeed = from ?? effMinDate ?? today;
    const [baseMonth, setBaseMonth] = React.useState<Date>(startOfMonth(initialMonthSeed));
    const minMonth = effMinDate ? startOfMonth(effMinDate) : undefined;
    const canPrev = !minMonth || isAfter(baseMonth, minMonth);

    // responsive months
    const [monthsToShow, setMonthsToShow] = React.useState<1 | 2>(numberOfMonths);
    React.useEffect(() => {
        const apply = () => {
            if (typeof window === "undefined") return;
            setMonthsToShow(window.innerWidth < 640 ? 1 : numberOfMonths);
        };
        apply();
        window.addEventListener("resize", apply);
        return () => window.removeEventListener("resize", apply);
    }, [numberOfMonths]);

    React.useEffect(() => {
        if (!open) setDraftFrom(undefined);
    }, [open]);

    const isOutOfBounds = (date: Date) => {
        const d = startOfDay(date);
        const min = effMinDate;
        const max = effMaxDate;
        return (min ? isBefore(d, min) : false) || (max ? isAfter(d, max) : false);
    };

    const priceFor = React.useCallback(
        (date: Date) => {
            if (!calendar) return undefined;
            const key = dfFormat(date, "yyyy-MM-dd");
            return Object.prototype.hasOwnProperty.call(calendar, key) ? calendar[key] : undefined;
        },
        [calendar]
    );

    const isDisabled = (date: Date) => {
        // Only rule: stay inside effMinDate..effMaxDate
        if (isOutOfBounds(date)) return true;
        // Honor external disabled if provided
        if (disabled?.(date)) return true;
        return false;
    };

    const onDayPointerDown = (date: Date) => {
        if (isDisabled(date)) return;

        // If there's no range started yet, or an existing range is complete, start a new draft.
        if (!from || (from && to)) {
            const start = startOfDay(date);
            flushSync(() => {
                setDraftFrom(start);
                setHovered(null);
            });
            // Do NOT call onChange here.
            return;
        }
    };

    const onDayClick = (date: Date) => {
        if (isDisabled(date)) return;

        if (!from || to) return;

        const end = startOfDay(date);
        const range: DateRange = isBefore(end, from) ? { from: end, to: from } : { from, to: end };

        onChange?.(range);
        setHovered(null);
        setDraftFrom(undefined);
        setOpen(false);
    };

    const inPreviewRange = React.useCallback(
        (date: Date) => {
            if (!from || to || !hovered) return false;
            const start = isBefore(hovered, from) ? hovered : from;
            const end   = isAfter(hovered, from)  ? hovered : from;
            return isWithinInterval(date, { start, end });
        },
        [hovered, from, to]
    );

    function MonthView({ month, showTitle = true }: { month: Date; showTitle?: boolean }) {
        const start = startOfMonth(month);
        const end = endOfMonth(month);
        const days = eachDayOfInterval({ start, end });
        const firstWeekday = (start.getDay() + 6) % 7; // Monday first

        return (
            <div className="flex flex-col gap-2">
                {showTitle && <div className="text-center font-medium">{dfFormat(month, "LLLL yyyy", { locale })}</div>}

                <div className="grid grid-cols-7 text-xs text-muted-foreground">
                    {Array.from({ length: 7 }).map((_, i) => (
                        <div key={i} className="py-1 text-center">
                            {dfFormat(new Date(2021, 0, i + 4), "EE", { locale }).slice(0, 2)}
                        </div>
                    ))}
                </div>

                <div className="grid grid-cols-7 gap-1">
                    {Array.from({ length: firstWeekday }).map((_, i) => <div key={`pad-${i}`} />)}
                    {days.map((d) => {
                        const selectedStart = from && isSameDay(d, from);
                        const selectedEnd   = to   && isSameDay(d, to);
                        const inCommitted   = from && to ? isWithinInterval(d, { start: from, end: to }) : false;
                        const previewing    = inPreviewRange(d) && !selectedStart;
                        const disabledDay   = isDisabled(d);
                        const price         = priceFor(d);

                        return (
                            <button
                                key={dfFormat(d, "yyyy-MM-dd")}
                                type="button"
                                onPointerDown={(e) => { e.preventDefault(); e.stopPropagation(); onDayPointerDown(d); }}
                                onClick={(e) => { e.preventDefault(); e.stopPropagation(); onDayClick(d); }}
                                onMouseEnter={() => { if (from && !to) setHovered(d); }}
                                onMouseLeave={() => setHovered(null)}
                                disabled={disabledDay}
                                className={cn(
                                    "relative h-10 w-10 rounded-md flex flex-col items-center justify-center text-sm",
                                    disabledDay && "opacity-40 cursor-not-allowed",
                                    !disabledDay && "hover:bg-accent hover:text-accent-foreground",
                                    (selectedStart || selectedEnd) && "bg-primary text-primary-foreground",
                                    inCommitted && !selectedStart && !selectedEnd && "bg-accent/60",
                                    previewing && "bg-accent/40"
                                )}
                            >
                                <span className="leading-none">{dfFormat(d, "d", { locale })}</span>
                                {showPrice && price !== undefined && (
                                    <span className="pointer-events-none mt-0.5 text-[10px] leading-none opacity-80">
                    {priceFormatter(price, d)}
                  </span>
                                )}
                            </button>
                        );
                    })}
                </div>
            </div>
        );
    }

    // anchoring & outside close
    const anchorRef = React.useRef<HTMLDivElement | null>(null);
    const panelRef  = React.useRef<HTMLDivElement | null>(null);
    const pos = useAnchoredPosition(open, anchorRef, panelRef, monthsToShow === 2 ? 760 : 380, 8, "auto");
    useOutsideClose(open, panelRef, anchorRef, () => setOpen(false));

    // Escape closes
    React.useEffect(() => {
        if (!open) return;
        const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [open]);

    return (
        <>
            <div ref={anchorRef}>
                <Button
                    variant="ghost"
                    onClick={() => setOpen((v) => !v)}
                    className={cn("w-full justify-between text-left font-normal", !from && "text-muted-foreground", className)}
                    aria-expanded={open}
                    aria-haspopup="dialog"
                    type="button"
                >
          <span className="inline-flex items-center gap-2 truncate">
            <CalendarIcon className="h-4 w-4" />
            <span className="truncate">
              {from && to
                  ? `${dfFormat(from, "MMM d, yyyy", { locale })} – ${dfFormat(to, "MMM d, yyyy", { locale })}`
                  : placeholder}
            </span>
          </span>
                    <ChevronDown className="h-4 w-4 opacity-70" />
                </Button>
            </div>

            {open && pos &&
                createPortal(
                    <div
                        ref={panelRef}
                        role="dialog"
                        aria-modal="false"
                        style={{
                            position: "absolute",
                            top: pos.top,
                            left: pos.left,
                            width: pos.width,
                            zIndex: 9999,
                            // IMPORTANT: panel is NOT a scroller => page can scroll while hovering
                            overflow: "visible",
                        }}
                        className="rounded-2xl border border-border bg-[color:var(--popover)] text-[color:var(--popover-foreground)] shadow-xl p-4"
                    >
                        <div className="mb-3 flex items-center justify-between">
                            <Button variant="ghost" size="icon" type="button"
                                    onClick={() => canPrev && setBaseMonth(addMonths(baseMonth, -1))}
                                    aria-label="Previous month" disabled={!canPrev}>
                                <ChevronLeft className="h-4 w-4" />
                            </Button>

                            {monthsToShow === 1 && (
                                <div className="text-sm font-medium">{dfFormat(baseMonth, "LLLL yyyy", { locale })}</div>
                            )}

                            <Button variant="ghost" size="icon" type="button"
                                    onClick={() => setBaseMonth(addMonths(baseMonth, 1))}
                                    aria-label="Next month">
                                <ChevronRight className="h-4 w-4" />
                            </Button>
                        </div>

                        <div className={cn("grid", monthsToShow === 2 ? "grid-cols-2 gap-6" : "grid-cols-1 gap-4")}>
                            <MonthView month={baseMonth} showTitle={monthsToShow === 2} />
                            {monthsToShow === 2 && <MonthView month={addMonths(baseMonth, 1)} />}
                        </div>
                    </div>,
                    document.body
                )}
        </>
    );
}

export default DateRangePicker;
