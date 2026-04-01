import { useTranslation } from "react-i18next";
import {
    Label,
    NumberStepper,
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui";
import {AnimatePresence, motion } from "framer-motion";

export interface RateSelectorValues {
    adults: string;
    children: string;
    age?: string;
}

interface RateSelectorProps {
    selected: RateSelectorValues;
    onChange: (field: keyof RateSelectorValues, value: string) => void;
}

const RateSelector: React.FC<RateSelectorProps> = ({ selected, onChange }) => {
    const { t } = useTranslation();

    const adults = selected.adults || "0";
    const children = selected.children || "0";
    const age = selected.age ?? "";
    const showAge = parseInt(children, 10) > 0;

    return (
        <motion.div
            className="w-full flex flex-col gap-3"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
        >
            {/* Adults & Children side-by-side in a grid */}
            <div className="grid grid-cols-2 gap-3">
                <Field label={t("calendar.adults")}>
                    <NumberStepper
                        value={parseInt(adults)}
                        min={0}
                        onChange={(val) => onChange("adults", String(val))}
                        className="h-[44px] w-full bg-background"
                    />
                </Field>

                <Field label={t("calendar.children")}>
                    <NumberStepper
                        value={parseInt(children)}
                        min={0}
                        onChange={(val) => onChange("children", String(val))}
                        className="h-[44px] w-full bg-background"
                    />
                </Field>
            </div>

            {/* Child's age dropdown — full width */}
            <AnimatePresence>
                {showAge && (
                    <motion.div
                        key="child-age"
                        initial={{ opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.2 }}
                    >
                        <Field label={t("calendar.childrenAge")}>
                            <Select value={age} onValueChange={(val) => onChange("age", val)}>
                                <SelectTrigger className="h-[44px] w-full bg-background">
                                    <SelectValue placeholder={t("common.selectAge")} />
                                </SelectTrigger>
                                <SelectContent>
                                    {Array.from({ length: 17 }).map((_, i) => (
                                        <SelectItem key={i + 1} value={String(i + 1)}>
                                            {t("calendar.ageYear", { count: i + 1 })}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </Field>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>

    );



};

function Field({
                   label,
                   children,
                   className,
               }: {
    label: string;
    children: React.ReactNode;
    className?: string;
}) {
    return (
        <motion.div
            className={`flex flex-col gap-1 ${className ?? ""}`}
            initial={{ opacity: 0, y: 2 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.15 }}
        >
            <Label className="text-xs md:text-sm text-muted-foreground">
                {label}
            </Label>
            {children}
        </motion.div>
    );
}

export default RateSelector;
