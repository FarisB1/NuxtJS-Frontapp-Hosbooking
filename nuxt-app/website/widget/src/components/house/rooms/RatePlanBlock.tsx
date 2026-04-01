import { Check, ShoppingCart as ShoppingCartIcon } from "lucide-react";
import { Button } from "@/components/ui";
import RateSelector, {type RateSelectorValues } from "./RateSelector";
import { useTranslation } from "react-i18next";
import { formatPrice } from "@/lib";
import i18n from "i18next";
import { motion } from "framer-motion";
import * as React from "react";
import type {RatePlan} from "@/api";
import {useCart} from "@/hooks";

interface RatePlanBlockProps {
    rate: RatePlan;
    isInvalid: boolean;
    selectedValues: RateSelectorValues;
    onRateChange: (field: keyof RateSelectorValues, value: string) => void;
    onAdd: () => void;
}

export const RatePlanBlock: React.FC<RatePlanBlockProps> = ({
                                                                rate,
                                                                isInvalid,
                                                                selectedValues,
                                                                onRateChange,
                                                                onAdd,
                                                            }) => {
    const { t } = useTranslation();
    const { errorRoomId, errorMessage } = useCart();

    return (
        <motion.div
            className={`p-4 md:p-5 border rounded-lg bg-muted/30 text-muted-foreground transition-all ${
                isInvalid ? "border-destructive" : "border-border"
            }`}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ scale: 1.01 }}
        >
            {/* Rate Details */}
            <motion.ul className="list-none space-y-1 text-sm" initial="hidden" animate="visible">
                {rate.meal && <RateDetail text={rate.meal} />}
                {rate.policy && <RateDetail text={rate.policy} />}
                {rate.minimumStay && (
                    <RateDetail text={t("room.minStayWithCount", { count: Number(rate.minimumStay) })} />
                )}
            </motion.ul>

            {/* Bottom Row */}
            <div className="mt-4 flex flex-col gap-4 border-t pt-4 w-full">
                {/* Price */}
                <motion.div
                    className="text-primary font-semibold text-lg md:text-xl tracking-tight"
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                >
                    <span className="block text-xs text-muted-foreground">{t("room.startingFrom")}</span>
                    <span className="inline-block bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent animate-pulse">
                    {formatPrice(Number(rate.price), i18n.language)}
                </span>
                </motion.div>

                <RateSelector selected={selectedValues} onChange={onRateChange} />

                {/* Rate Selector + Cart Button */}
                <div className="flex-1 w-full md:w-auto flex flex-col md:flex-row md:items-center gap-3">

                    <motion.div
                        whileTap={{ scale: 0.97 }}
                        whileHover={{ scale: 1.02 }}
                        className="w-full mt-2"
                    >
                        <Button
                            onClick={onAdd}
                            className="h-12 px-4 rounded-lg text-sm font-medium w-full"
                        >
                            <ShoppingCartIcon className="w-4 h-4 mr-2" />
                            {t("room.addToCart")}
                        </Button>

                        {errorRoomId === Number(rate.id) && errorMessage && (
                            <motion.div
                                className="text-sm text-red-600 bg-red-100 rounded-md px-3 py-2 mt-1 w-full text-center shadow-sm"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                            >
                                {errorMessage}
                            </motion.div>
                        )}
                    </motion.div>
                </div>
            </div>

            {/* Validation Message */}
            {isInvalid && (
                <motion.p className="text-xs text-destructive mt-2" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    {!selectedValues.adults || parseInt(selectedValues.adults) === 0
                        ? t("room.adultRequired")
                        : t("room.ageRequiredForChildren")}
                </motion.p>
            )}
        </motion.div>
    );

};

const RateDetail: React.FC<{ text: string }> = ({ text }) => (
    <motion.li
        className="flex items-center gap-2"
        initial={{ opacity: 0, x: -4 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.2 }}
    >
        <Check className="w-4 h-4 text-green-500" />
        {text}
    </motion.li>
);

