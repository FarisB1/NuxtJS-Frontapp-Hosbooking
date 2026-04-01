import { CartItem } from "@/types";
import { Trash2, Users, Tag, Plus } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useCurrency } from "@/hooks";
import { motion } from "framer-motion";

interface CartItemCardProps {
    item: CartItem;
    index: number;
    onRemove: (index: number) => void;
}

export default function CartItemCard({
                                         item, index, onRemove
}: CartItemCardProps) {
    const { t } = useTranslation();
    const { format } = useCurrency();
    const articles = item.articles ?? [];


    // --- guests label (hide zero; include child ages if provided) ---
    const anyItem = item as CartItem & {
        childrenAges?: unknown;
        childAges?: unknown;
        childAge?: unknown;
        age?: unknown;
    };

    const childAgesRaw: unknown =
        anyItem?.childrenAges ?? anyItem?.childAges ?? anyItem?.childAge ?? anyItem?.age;

    let childAges: (string | number)[] = [];
    if (Array.isArray(childAgesRaw)) {
        childAges = childAgesRaw;
    } else if (typeof childAgesRaw === "string") {
        // accept "3,5" or '["3","5"]'
        try {
            const parsed = JSON.parse(childAgesRaw);
            childAges = Array.isArray(parsed) ? parsed : childAgesRaw.split(",").map(s => s.trim());
        } catch {
            childAges = childAgesRaw.split(",").map(s => s.trim());
        }
    } else if (typeof childAgesRaw === "number") {
        childAges = [childAgesRaw];
    }

    const parts: string[] = [];
    if (item.adults > 0) {
        parts.push(`${item.adults} ${item.adults === 1 ? t("traveller.adult") : t("calendar.adults")}`);
    }
    if (item.children > 0) {
        const agesText = childAges.length > 0
            ? ` (${t("calendar.childrenAge")}: ${childAges.join(", ")})`
            : "";
        parts.push(`${item.children} ${item.children === 1 ? t("traveller.child") : t("calendar.children")}${agesText}`);
    }
    const guestsLabel = parts.join(" · ");

    return (
        <motion.div
            className="relative rounded-2xl border border-border bg-gradient-to-br from-muted/40 to-background/60 p-3 sm:p-4 shadow-sm hover:shadow-lg transition-all duration-300 ring-1 ring-transparent hover:ring-primary/20 overflow-hidden"
            layout
            initial={{ opacity: 0, y: 14, height: "auto" }}
            animate={{ opacity: 1, y: 0, height: "auto" }}
            exit={{
                opacity: 0,
                y: -6,
                height: 0,
                marginTop: 0,
                marginBottom: 0,
                paddingTop: 0,
                paddingBottom: 0,
                borderWidth: 0,
            }}
        >
            {/* Remove */}
            <motion.button
                onClick={() => onRemove(index)}
                aria-label={t("shoppingCart.removeItem")}
                className="absolute top-2 right-2 text-muted-foreground hover:text-destructive transition-colors"
                whileHover={{ scale: 1.22, rotate: 8 }}
                whileTap={{ scale: 0.95 }}
            >
                <Trash2 size={18} />
            </motion.button>

            {/* Room name */}
            <div className="mb-1 sm:mb-2 flex items-start justify-between gap-3">
                <div className="text-sm sm:text-base font-semibold tracking-tight">{item.name}</div>
            </div>

            {/* Guests */}
            {guestsLabel && (
                <div className="text-xs sm:text-sm text-muted-foreground mb-1 flex items-center gap-2">
                    <Users className="w-4 h-4 opacity-80" />
                    <span>{guestsLabel}</span>
                </div>
            )}

            {/* Rate plan */}
            <div className="text-xs sm:text-sm text-muted-foreground mb-1 sm:mb-2 flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary/60 px-2 py-0.5 sm:px-2.5 sm:py-1 text-[11px] sm:text-xs font-medium">
                  <Tag className="w-3.5 h-3.5" />
                    {t("room.roomPlan")}: {item.plan.name}
                </span>
            </div>

            {/* Articles */}
            {articles.length > 0 && (
                <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
                    {articles.map((a, i) => (
                        <li key={i} className="flex justify-between">
              <span className="inline-flex items-center gap-1">
                <Plus className="w-3.5 h-3.5 opacity-70" /> {a.name}
              </span>
                            <span>{format(a.articlePrice)}</span>
                        </li>
                    ))}
                </ul>
            )}

            {/* Total */}
            <div className="mt-2 sm:mt-3 flex items-center justify-end text-sm sm:text-base text-primary">
                {t("shoppingCart.total")}:{" "}
                <span className="ml-1 font-bold text-base sm:text-lg">{format(item.totalAmount)}</span>
            </div>
        </motion.div>
    );
}
