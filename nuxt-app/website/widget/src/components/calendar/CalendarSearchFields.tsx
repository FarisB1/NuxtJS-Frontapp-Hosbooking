import { motion } from "framer-motion";
import { DatePickerInput } from "@/components/ui";
import { NumberStepper } from "@/components/ui";
import { Label } from "@/components/ui";
import { useTranslation } from "react-i18next";

type CalendarSearchFieldsProps = {
    checkIn?: string; // ISO (yyyy-mm-dd) or empty
    checkOut?: string; // ISO (yyyy-mm-dd) or empty
    adults: string;
    children: string;
    rooms: string;
    setCheckIn: (value: string) => void;
    setCheckOut: (value: string) => void;
    setAdults: (value: string) => void;
    setChildren: (value: string) => void;
    setRooms: (value: string) => void;
    calendar?: Record<string, number>;
    className?: string;
};

export default function CalendarSearchFields({
                                                 checkIn,
                                                 checkOut,
                                                 adults,
                                                 children,
                                                 rooms,
                                                 setCheckIn,
                                                 setCheckOut,
                                                 setAdults,
                                                 setChildren,
                                                 setRooms,
                                                 calendar,
                                                 className,
                                             }: CalendarSearchFieldsProps) {
    const { t } = useTranslation();

    const parse = (iso?: string) => (iso ? new Date(iso) : undefined);
    const toIso = (d?: Date) => (d ? d.toISOString().split("T")[0] : "");

    return (
        <div className={className ?? "flex flex-col gap-3"}>
            {/* Row 1: Dates */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Field label={t("calendar.checkIn")}>
                    <DatePickerInput
                        selected={parse(checkIn)}
                        onChange={(d) => setCheckIn(toIso(d))}
                        calendar={calendar}
                        buttonClassName="h-[66px] rounded-xl shadow-sm hover:shadow-md transition w-full"
                    />
                </Field>

                <Field label={t("calendar.checkOut")}>
                    <DatePickerInput
                        selected={parse(checkOut)}
                        onChange={(d) => setCheckOut(toIso(d))}
                        minDate={parse(checkIn)}
                        calendar={calendar}
                        buttonClassName="h-[66px] rounded-xl shadow-sm hover:shadow-md transition w-full"
                    />
                </Field>
            </div>

            {/* Row 2: Steppers */}
            <div className="grid grid-cols-3 gap-3">
                <StepperField
                    label={t("calendar.adults")}
                    value={adults}
                    onChange={setAdults}
                    min={1}
                />
                <StepperField
                    label={t("calendar.children")}
                    value={children}
                    onChange={setChildren}
                    min={0}
                />
                <StepperField
                    label={t("calendar.rooms")}
                    value={rooms}
                    onChange={setRooms}
                    min={1}
                />
            </div>
        </div>
    );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
    return (
        <motion.div
            className="flex flex-col gap-1"
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
        >
            <Label className="text-xs font-medium text-gray-600">{label}</Label>
            {children}
        </motion.div>
    );
}

function StepperField({
                          label,
                          value,
                          onChange,
                          min,
                      }: {
    label: string;
    value: string;
    onChange: (v: string) => void;
    min?: number;
}) {
    return (
        <Field label={label}>
            <NumberStepper
                value={parseInt(value || "0", 10)}
                onChange={(val) => onChange(String(val))}
                min={min}
                className="h-[66px] rounded-xl w-full shadow-sm hover:shadow-md transition"
            />
        </Field>
    );
}
