import { useMemo } from "react";
import type {CartItem} from "@/types";
import { ShoppingCart } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useCurrency } from "@/hooks";
import { motion, AnimatePresence, type PanInfo } from "framer-motion";
import {
    Button,
    ScrollArea,
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
} from "@/components/ui";
import CartItemCard from "./CartItemCard";

interface CartSheetProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    cart: CartItem[];
    onRemove: (index: number) => void;
    onContinue: () => void;
}

export default function CartSheet({
                                      open,
                                      onOpenChange,
                                      cart,
                                      onRemove,
                                      onContinue,
                                  }: CartSheetProps) {
    const { t } = useTranslation();
    const { format } = useCurrency();

    const total = useMemo(
        () => cart.reduce((sum, item) => sum + item.totalAmount, 0),
        [cart]
    );

    const handleDragEnd = (
        _: MouseEvent | TouchEvent | PointerEvent,
        info: PanInfo
    ) => {
        if (info.offset.y > 80 || info.velocity.y > 500) {
            onOpenChange(false);
        }
    };

    return (
        <>
            {/* Floating Cart Button */}
            <AnimatePresence>
                {cart.length > 0 && !open && (
                    <motion.button
                        onClick={() => onOpenChange(true)}
                        className="fixed bottom-5 right-5 bg-primary text-primary-foreground px-5 py-3 rounded-full shadow-lg flex items-center gap-2 z-50 hover:shadow-xl transition-all"
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0, opacity: 0 }}
                        whileHover={{ scale: 1.08 }}
                        whileTap={{ scale: 0.96 }}
                    >
                        <ShoppingCart className="w-5 h-5" />
                        <span className="font-semibold">{cart.length}</span>
                    </motion.button>
                )}
            </AnimatePresence>

            {/* Cart Sheet */}
            <Sheet open={open} onOpenChange={onOpenChange}>
                <SheetContent
                    side="bottom"
                    className="w-full max-w-[720px] mx-auto rounded-t-2xl bg-background/95 backdrop-blur-lg shadow-xl p-0 flex flex-col max-h-[calc(100dvh-20px)] sm:max-h-[80vh]"
                >
                    <motion.div
                        className="p-4 sm:px-8 sm:py-6 flex flex-col flex-1 min-h-0"
                        drag="y"
                        dragConstraints={{ top: 0, bottom: 0 }}
                        dragElastic={0.2}
                        onDragEnd={handleDragEnd}
                        initial={{ y: 80, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: 80, opacity: 0 }}
                        transition={{ type: "spring", stiffness: 280, damping: 28 }}
                    >
                        {/* draggable handle */}
                        <motion.div
                            aria-hidden
                            className="w-12 h-1.5 bg-muted rounded-full mx-auto mb-3"
                            drag="y"
                            dragConstraints={{ top: 0, bottom: 0 }}
                            dragElastic={0.2}
                            onDragEnd={handleDragEnd}
                        />

                        <SheetHeader className="mb-4">
                            <motion.div
                                initial={{ opacity: 0, y: -5 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.3 }}
                            >
                                <SheetTitle className="text-xl font-bold">
                                    {t("shoppingCart.title")}
                                </SheetTitle>
                            </motion.div>
                        </SheetHeader>

                        <AnimatePresence mode="wait">
                            {cart.length === 0 ? (
                                <motion.div
                                    key="empty"
                                    className="flex flex-col items-center justify-center flex-1 text-center text-muted-foreground"
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -20 }}
                                >
                                    <ShoppingCart className="w-12 h-12 mb-4 text-muted-foreground" />
                                    <p className="text-sm">{t("shoppingCart.empty")}</p>
                                </motion.div>
                            ) : (
                                <>
                                    {/* Scrollable items */}
                                    <div className="flex-1 min-h-0 max-h-[60vh] overflow-auto">
                                        <ScrollArea className="h-full">
                                            <div className="space-y-3 p-1">
                                                {cart.map((item, index) => (
                                                    <CartItemCard
                                                        key={item.name + index}
                                                        item={item}
                                                        index={index}
                                                        onRemove={onRemove}
                                                    />
                                                ))}
                                            </div>
                                        </ScrollArea>
                                    </div>

                                    {/* Total & Button */}
                                    <motion.div
                                        className="pt-3 pb-[env(safe-area-inset-bottom)] px-4 bg-background"
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: 0.05 }}
                                    >
                                        <div className="flex justify-between mb-3 text-base">
                                            <span className="text-muted-foreground">{t("shoppingCart.total")}:</span>
                                            <span className="text-xl font-bold text-primary">{format(total)}</span>
                                        </div>
                                        <Button
                                            className="w-full h-14 text-lg font-semibold rounded-lg shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 hover:brightness-110"
                                            onClick={onContinue}
                                        >
                                            <ShoppingCart className="w-5 h-5 mr-2" />
                                            {t("shoppingCart.continue")}
                                        </Button>
                                    </motion.div>
                                </>
                            )}
                        </AnimatePresence>
                    </motion.div>
                </SheetContent>
            </Sheet>
        </>
    );
}
