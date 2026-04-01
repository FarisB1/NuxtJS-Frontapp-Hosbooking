import type {CartItem} from "@/types";
import { Trash2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useCurrency } from "@/hooks";
import { motion } from "framer-motion";

interface CartItemCardProps {
    item: CartItem;
    index: number;
    onRemove: (index: number) => void;
}

export default function CartItemCard({ item, index, onRemove }: CartItemCardProps) {
    const { t } = useTranslation();
    const { format } = useCurrency();
    const articles = item.articles ?? [];

    return (
        <motion.div
            className="relative bg-muted/40 dark:bg-muted/30 border border-border rounded-xl p-4 shadow-md hover:shadow-lg transition-all duration-300"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            layout
        >
            {/* Remove Button */}
            <motion.button
                onClick={() => onRemove(index)}
                aria-label={t("shoppingCart.removeItem")}
                className="absolute top-2 right-2 text-muted-foreground hover:text-destructive transition-colors"
                whileHover={{ scale: 1.25, rotate: 10 }}
                whileTap={{ scale: 0.95 }}
            >
                <Trash2 size={18} />
            </motion.button>

            {/* Room Name */}
            <div className="text-base font-semibold text-foreground mb-2">{item.name}</div>

            {/* Guests */}
            <div className="text-sm text-muted-foreground mb-1">
                {t("shoppingCart.adults", { count: item.adults })},{" "}
                {t("shoppingCart.children", { count: item.children })}
            </div>

            {/* Rate Plan */}
            <div className="text-sm text-muted-foreground mb-1">
                {t("room.roomPlan")}: <span className="font-medium">{item.plan.name}</span>
            </div>

            {/* Articles */}
            {articles.length > 0 && (
                <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
                    {articles.map((a, i) => (
                        <li key={i} className="flex justify-between">
                            <span>+ {a.name}</span>
                            <span>{format(a.articlePrice)}</span>
                        </li>
                    ))}
                </ul>
            )}

            {/* Total */}
            <div className="mt-3 text-right text-sm text-primary">
                {t("shoppingCart.total")}:{" "}
                <span className="font-bold text-base">{format(item.totalAmount)}</span>
            </div>
        </motion.div>
    );
}
