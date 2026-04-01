import { useTranslation } from "react-i18next";
import { Button, DateRangePicker, Label, NumberStepper } from "@/components/ui";
import { useCalendarSearch } from "@/hooks";
import { motion } from "framer-motion";
import { BedDouble, CalendarDays, Search, User, Users } from "lucide-react";
import * as React from "react";
import type { DateRange } from "react-day-picker";
import { enUS, deAT, it, hr, es } from "date-fns/locale";
import { format, Locale, startOfToday } from "date-fns";
import { useSearchParams } from "react-router-dom";

type CalendarSearchFormProps = {
  defaultValues?: {
    checkIn?: Date | string;
    checkOut?: Date | string;
    adults?: string;
    children?: string;
    rooms?: string;
  };
  calendar?: Record<string, number>;
  onSearch?: (params: {
    checkIn: string;
    checkOut: string;
    adults: string;
    children: string;
    rooms: string;
    groupId?: string;
  }) => void;
  mode?: "availability" | "house" | "smart";
};

export default function CalendarSearchForm({
                                             defaultValues,
                                             calendar,
                                             onSearch,
                                             mode = "smart",
                                           }: CalendarSearchFormProps) {
  const { t, i18n } = useTranslation();
  const [sp] = useSearchParams();
  const groupId = React.useMemo(() => sp.get("groupId") ?? undefined, [sp]);

  const dfLocale = React.useMemo<Locale>(() => {
    const map: Record<string, Locale> = { en: enUS, de: deAT, it, hr, es };
    const key = i18n.language?.split("-")[0] || "en";
    return map[key] || enUS;
  }, [i18n.language]);

  const iso = (d?: Date) => (d ? format(d, "yyyy-MM-dd") : "");

  const {
    checkIn,
    setCheckIn,
    checkOut,
    setCheckOut,
    adults,
    setAdults,
    children,
    setChildren,
    rooms,
    setRooms,
    search,
  } = useCalendarSearch(
    defaultValues
      ? {
        checkIn: defaultValues.checkIn,   // can be Date or string now
        checkOut: defaultValues.checkOut, // can be Date or string now
        adults: defaultValues.adults ?? "1",
        children: defaultValues.children ?? "0",
        rooms: defaultValues.rooms ?? "1",
      }
      : undefined,
    mode
  );

  const handleSearch = (e?: React.MouseEvent<HTMLButtonElement>) => {
    e?.preventDefault();
    // Run every time, for all modes (including "house")
    search();
    onSearch?.({
      checkIn: iso(checkIn),
      checkOut: iso(checkOut),
      adults,
      children,
      rooms,
      ...(groupId ? { groupId } : {}),
    });
  };

  const today = startOfToday();

  const range = React.useMemo<DateRange | undefined>(() => {
    if (!checkIn && !checkOut) return undefined;
    return { from: checkIn, to: checkOut } as DateRange;
  }, [checkIn, checkOut]);

  // --- Controlled popover
  const [calendarOpen, setCalendarOpen] = React.useState(false);

  // Close when both dates are set (covers all internal picker update orders)
  React.useEffect(() => {
    if (checkIn && checkOut) setCalendarOpen(false);
  }, [checkIn, checkOut]);

  const handleRangeChange = (r?: DateRange) => {
    if (!r) {
      setCheckIn(undefined);
      setCheckOut(undefined);
      return;
    }
    if (r.from && !r.to) {
      setCheckIn(r.from);
      setCheckOut(undefined);
      return;
    }
    setCheckIn(r.from ?? undefined);
    setCheckOut(r.to ?? undefined);

    // also close immediately if both are present in the same callback
    if (r.from && r.to) setCalendarOpen(false);
  };

  const inputClass =
    "h-[50px] sm:h-[60px] md:h-[66px] rounded-xl w-full shadow-sm hover:shadow-md transition bg-[color:var(--background)] text-[color:var(--foreground)] border border-transparent hover:border-[color:var(--border)]";

  // Common props for the picker
  const pickerProps = {
    value: range,
    onChange: handleRangeChange,
    locale: dfLocale,
    calendar: calendar as Record<string, number>,
    disableUnavailable: true,
    showPrice: true,
    className: inputClass + " min-w-0",
    minDate: today,
    // control + UX
    open: calendarOpen,
    onOpenChange: setCalendarOpen,
    showFooter: false,
    closeOnSelect: true,
    contentClassName:
      "w-[min(92vw,860px)] max-h-[min(80vh,640px)] overflow-auto overscroll-contain z-[9999]",
    align: "center" as const,
    side: "bottom" as const,
    sideOffset: 8,
    avoidCollisions: true,
    collisionPadding: 12,
  };

  return (
    <motion.div
      className="bg-[color:var(--card)] md:mb-8 text-[color:var(--card-foreground)] p-4 sm:p-5 md:p-6 rounded-xl shadow-lg w-full transition-colors mx-auto overflow-hidden"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      {/* Mobile */}
      <div className="md:hidden flex flex-col gap-3">
        <Field label={`${t("calendar.checkIn")} – ${t("calendar.checkOut")}`}>
          <DateRangePicker {...pickerProps} numberOfMonths={1} />
        </Field>

        <div className="grid grid-cols-3 gap-3">
          <Field label={t("calendar.adults")}>
            <NumberStepper
              value={parseInt(adults || "1", 10)}
              onChange={(v) => setAdults(String(v))}
              min={1}
              className={inputClass}
            />
          </Field>
          <Field label={t("calendar.children")}>
            <NumberStepper
              value={parseInt(children || "0", 10)}
              onChange={(v) => setChildren(String(v))}
              min={0}
              className={inputClass}
            />
          </Field>
          <Field label={t("calendar.rooms")}>
            <NumberStepper
              value={parseInt(rooms || "1", 10)}
              onChange={(v) => setRooms(String(v))}
              min={1}
              className={inputClass}
            />
          </Field>
        </div>

        <motion.div className="mt-4" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}>
          <Button
            type="button"
            className="w-full h-[50px] sm:h-[60px] md:h-[66px] rounded-lg text-lg font-semibold shadow-md hover:shadow-lg transition-all bg-[color:var(--primary)] text-[color:var(--primary-foreground)]"
            onClick={handleSearch}
          >
            {t("calendar.search")}
          </Button>
        </motion.div>
      </div>

      {/* Tablet (md only) */}
      <div className="hidden md:block lg:hidden">
        <div className="grid gap-3 items-stretch">
          <div className="min-w-0">
            <Field
              icon={<CalendarDays className="w-4 h-4 text-muted-foreground" />}
              label={`${t("calendar.checkIn")} – ${t("calendar.checkOut")}`}
            >
              <DateRangePicker {...pickerProps} numberOfMonths={2} />
            </Field>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <Field icon={<User className="w-4 h-4 text-muted-foreground" />} label={t("calendar.adults")}>
              <NumberStepper
                value={parseInt(adults || "1", 10)}
                onChange={(v) => setAdults(String(v))}
                min={1}
                className={inputClass}
              />
            </Field>
            <Field icon={<Users className="w-4 h-4 text-muted-foreground" />} label={t("calendar.children")}>
              <NumberStepper
                value={parseInt(children || "0", 10)}
                onChange={(v) => setChildren(String(v))}
                min={0}
                className={inputClass}
              />
            </Field>
            <Field icon={<BedDouble className="w-4 h-4 text-muted-foreground" />} label={t("calendar.rooms")}>
              <NumberStepper
                value={parseInt(rooms || "1", 10)}
                onChange={(v) => setRooms(String(v))}
                min={1}
                className={inputClass}
              />
            </Field>
          </div>

          <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            <Button
              type="button"
              onClick={handleSearch}
              className="w-full flex items-center justify-center gap-2
                   h-[50px] sm:h-[60px] md:h-[66px] px-8 rounded-full text-lg font-semibold
                   shadow-md hover:shadow-lg transition-all
                   bg-[color:var(--primary)] text-[color:var(--primary-foreground)]"
            >
              <Search className="w-5 h-5" />
              {t("calendar.search")}
            </Button>
          </motion.div>
        </div>
      </div>

      {/* Large (lg+) */}
      <div className="hidden lg:grid lg:grid-cols-[minmax(0,1fr)_auto_auto_auto_auto] gap-3 items-end">
        <div className="min-w-0">
          <Field
            icon={<CalendarDays className="w-4 h-4 text-muted-foreground" />}
            label={`${t("calendar.checkIn")} – ${t("calendar.checkOut")}`}
          >
            <DateRangePicker {...pickerProps} numberOfMonths={2} />
          </Field>
        </div>

        <Field icon={<User className="w-4 h-4 text-muted-foreground" />} label={t("calendar.adults")}>
          <NumberStepper
            value={parseInt(adults || "1", 10)}
            onChange={(v) => setAdults(String(v))}
            min={1}
            className={inputClass}
          />
        </Field>
        <Field icon={<Users className="w-4 h-4 text-muted-foreground" />} label={t("calendar.children")}>
          <NumberStepper
            value={parseInt(children || "0", 10)}
            onChange={(v) => setChildren(String(v))}
            min={0}
            className={inputClass}
          />
        </Field>
        <Field icon={<BedDouble className="w-4 h-4 text-muted-foreground" />} label={t("calendar.rooms")}>
          <NumberStepper
            value={parseInt(rooms || "1", 10)}
            onChange={(v) => setRooms(String(v))}
            min={1}
            className={inputClass}
          />
        </Field>

        <motion.div className="self-end" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
          <Button
            type="button"
            onClick={handleSearch}
            className="w-full lg:w-auto flex-shrink-0 flex items-center justify-center gap-2
                 h-[50px] sm:h-[60px] md:h-[66px] px-8 rounded-full text-lg font-semibold
                 shadow-md hover:shadow-lg transition-all
                 bg-[color:var(--primary)] text-[color:var(--primary-foreground)]"
            style={{ minWidth: "12rem" }}
          >
            <Search className="w-5 h-5" />
            {t("calendar.search")}
          </Button>
        </motion.div>
      </div>
    </motion.div>
  );
}

function Field({
                 label,
                 children,
                 icon,
               }: {
  label: string;
  children: React.ReactNode;
  icon?: React.ReactNode;
}) {
  return (
    <motion.div
      className="flex flex-col gap-1"
      initial={{ opacity: 0, y: 5 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
    >
      <Label className="text-xs font-medium text-[color:var(--muted-foreground)] flex items-center gap-1">
        {icon}
        {label}
      </Label>
      {children}
    </motion.div>
  );
}
