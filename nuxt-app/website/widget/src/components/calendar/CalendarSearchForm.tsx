import { useTranslation } from "react-i18next";
import { Button, DatePickerInput, Label, NumberStepper } from "@/components/ui";
import { useCalendarSearch } from "@/hooks";
import { motion } from "framer-motion";
import {BedDouble, CalendarDays, Search, User, Users} from "lucide-react";
import {cn} from "@/lib";
import type {ReactElement} from "react";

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
    }) => void;
    variant?: "default" | "stacked";
    mode?: "availability" | "house" | "smart";
};

export default function CalendarSearchForm({
                                               defaultValues,
                                               calendar,
                                               onSearch,
                                               variant = "default",
                                               mode = "smart",
                                           }: CalendarSearchFormProps) {
    const { t } = useTranslation();

    const toIso = (val?: Date | string) => {
        if (!val) return "";
        return val instanceof Date ? val.toISOString().split("T")[0] : val;
    };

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
                checkIn: toIso(defaultValues.checkIn),
                checkOut: toIso(defaultValues.checkOut),
                adults: defaultValues.adults ?? "1",
                children: defaultValues.children ?? "0",
                rooms: defaultValues.rooms ?? "1",
            }
            : undefined,
        mode
    );

    const handleSearch = () => {
        search();
        onSearch?.({
            checkIn: checkIn ? new Date(checkIn).toISOString().split("T")[0] : "",
            checkOut: checkOut ? new Date(checkOut).toISOString().split("T")[0] : "",
            adults,
            children,
            rooms,
        });
    };

    const inputClass =
        "h-[50px] sm:h-[60px] md:h-[66px] rounded-xl w-full shadow-sm hover:shadow-md transition bg-[color:var(--background)] text-[color:var(--foreground)] border border-transparent hover:border-[color:var(--border)] overflow-hidden";

    return (
        <motion.div
            className={`bg-[color:var(--card)] text-[color:var(--card-foreground)] p-4 sm:p-5 md:p-6 rounded-xl shadow-lg w-full mt-6 transition-colors ${
                variant === "stacked" ? "max-w-xl mx-auto" : "max-w-6xl mx-auto"
            }`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
        >
            {/* ✅ Mobile: always stacked */}
            <div className="md:hidden flex flex-col gap-3">
                <Field label={t("calendar.checkIn")}>
                    <DatePickerInput
                        selected={checkIn ? new Date(checkIn) : undefined}
                        onChange={setCheckIn}
                        calendar={calendar}
                        buttonClassName={inputClass}
                    />
                </Field>
                <Field label={t("calendar.checkOut")}>
                    <DatePickerInput
                        selected={checkOut ? new Date(checkOut) : undefined}
                        onChange={setCheckOut}
                        minDate={checkIn ? new Date(checkIn) : undefined}
                        calendar={calendar}
                        buttonClassName={inputClass}
                    />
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
                        className="w-full h-[50px] sm:h-[60px] md:h-[66px] rounded-lg text-lg font-semibold shadow-md hover:shadow-lg transition-all bg-[color:var(--primary)] text-[color:var(--primary-foreground)]"
                        onClick={handleSearch}
                    >
                        {t("calendar.search")}
                    </Button>
                </motion.div>
            </div>

            {/* ✅ Desktop: honor variant */}
            {variant === "stacked" ? (
                <div className="hidden md:flex flex-col gap-4">
                    {/* ⏱ Check-in / Check-out in one row */}
                    <div className="grid grid-cols-2 gap-4">
                        <Field icon={<CalendarDays className="w-4 h-4 text-muted-foreground" />} label={t("calendar.checkIn")}>
                            <DatePickerInput
                                selected={checkIn ? new Date(checkIn) : undefined}
                                onChange={setCheckIn}
                                calendar={calendar}
                                buttonClassName={inputClass}
                            />
                        </Field>

                        <Field icon={<CalendarDays className="w-4 h-4 text-muted-foreground" />} label={t("calendar.checkOut")}>
                            <DatePickerInput
                                selected={checkOut ? new Date(checkOut) : undefined}
                                onChange={setCheckOut}
                                minDate={checkIn ? new Date(checkIn) : undefined}
                                calendar={calendar}
                                buttonClassName={inputClass}
                            />
                        </Field>
                    </div>

                    {/* 👥 People & Rooms */}
                    <div className="grid grid-cols-3 gap-15">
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

                    {/* 🔍 Button */}
                    <motion.div className="mt-4" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}>
                        <Button
                            className={cn(
                                "relative w-full h-[56px] rounded-xl text-base font-semibold shadow-md hover:shadow-lg transition-all overflow-hidden group",
                                "bg-[color:var(--primary)] text-[color:var(--primary-foreground)]"
                            )}
                            onClick={handleSearch}
                        >
                            {/* shine animation */}
                            <span className="absolute inset-0 z-0 before:absolute before:inset-0 before:bg-gradient-to-r before:from-white/10 before:via-white/20 before:to-white/10 before:blur-sm before:translate-x-[-100%] group-hover:before:animate-shine rounded-xl" />
                            <span className="relative z-10 flex items-center justify-center gap-2">
        <Search className="w-5 h-5" />
                                {t("calendar.search")}
      </span>
                        </Button>
                    </motion.div>
                </div>
            ) : (
                <div className="hidden md:grid md:grid-cols-[1fr_1fr_auto_auto_auto_auto] gap-3 items-center">
                    <Field label={t("calendar.checkIn")}>
                        <DatePickerInput selected={checkIn ? new Date(checkIn) : undefined} onChange={setCheckIn} calendar={calendar} buttonClassName={inputClass} />
                    </Field>
                    <Field label={t("calendar.checkOut")}>
                        <DatePickerInput selected={checkOut ? new Date(checkOut) : undefined} onChange={setCheckOut} minDate={checkIn ? new Date(checkIn) : undefined} calendar={calendar} buttonClassName={inputClass} />
                    </Field>
                    <Field label={t("calendar.adults")}>
                        <NumberStepper value={parseInt(adults || "1", 10)} onChange={(v) => setAdults(String(v))} min={1} className={inputClass} />
                    </Field>
                    <Field label={t("calendar.children")}>
                        <NumberStepper value={parseInt(children || "0", 10)} onChange={(v) => setChildren(String(v))} min={0} className={inputClass} />
                    </Field>
                    <Field label={t("calendar.rooms")}>
                        <NumberStepper value={parseInt(rooms || "1", 10)} onChange={(v) => setRooms(String(v))} min={1} className={inputClass} />
                    </Field>
                    <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                        <Button onClick={handleSearch} className="flex items-center justify-center gap-2 h-[50px] sm:h-[60px] md:h-[66px] px-8 rounded-full text-lg font-semibold shadow-md hover:shadow-lg transition-all bg-[color:var(--primary)] text-[color:var(--primary-foreground)]" style={{ minWidth: "130px" }}>
                            <Search className="w-5 h-5" />
                            {t("calendar.search")}
                        </Button>
                    </motion.div>
                </div>
            )}
        </motion.div>
    );
}

function Field({
                   label,
                   children,
                   icon,
               }: {
    label: string;
    children: ReactElement;
    icon?: ReactElement;
}) {
    return (
        <motion.div
            className="flex flex-col gap-1"
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
        >
            <Label className="text-xs font-medium text-[color:var(--muted-foreground)] flex items-center gap-1">
                {icon && <span>{icon}</span>}
                {label}
            </Label>
            {children}
        </motion.div>
    );
}
