import { useMemo, useEffect, useState } from "react";
import type { CartItem } from "@/types";
import {CalendarDays, Moon, ShoppingCart} from "lucide-react";
import { useTranslation } from "react-i18next";
import { useCurrency } from "@/hooks";
import {motion, AnimatePresence, type PanInfo, useDragControls} from "framer-motion";
import {
    Button,
    ScrollArea,
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
} from "@/components/ui";
import CartItemCard from "./CartItemCard";
import {formatFullDate} from "@/lib";
import {createPortal} from "react-dom";

/* --- small internal hook for responsive sheet side --- */
function useMediaQuery(query: string) {
    const get = () => (typeof window !== "undefined" ? window.matchMedia(query).matches : false);
    const [matches, setMatches] = useState(get);
    useEffect(() => {
        const m = window.matchMedia(query);
        const handler = () => setMatches(m.matches);
        if (m.addEventListener) m.addEventListener("change", handler);
        else m.addListener(handler);
        return () => {
            if (m.removeEventListener) m.removeEventListener("change", handler);
            else m.removeListener(handler);
        };
    }, [query]);
    return matches;
}

/* --- utils --- */
function diffNights(from?: string, to?: string) {
    if (!from || !to) return 0;
    const ms = new Date(to).getTime() - new Date(from).getTime();
    return Math.max(0, Math.round(ms / 86400000));
}

interface CartSheetProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    cart: CartItem[];
    onRemove: (index: number) => void;
    onContinue: () => void | Promise<void>;
    checkIn?: string;    // ⬅️ NEW
    checkOut?: string;   // ⬅️ NEW
}

export default function CartSheet({
                                      open,
                                      onOpenChange,
                                      cart,
                                      onRemove,
                                      onContinue,
                                      checkIn,
                                      checkOut,
                                  }: CartSheetProps) {
    const { t, i18n } = useTranslation();
    const { format } = useCurrency();
    const isDesktop = useMediaQuery("(min-width: 768px)");
    const nights = diffNights(checkIn, checkOut);

    const total = useMemo(() => cart.reduce((sum, item) => sum + item.totalAmount, 0), [cart]);

    const dragControls = useDragControls();

    const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
        // close only if user drags the handle far enough
        if (info.offset.y > 80 || info.velocity.y > 500) onOpenChange(false);
    };

    const [submitting, setSubmitting] = useState(false);

    const handleContinueClick = async () => {
      if (submitting) return;
      setSubmitting(true);
      try {
        const maybe = onContinue?.();
        if (maybe instanceof Promise) await maybe;
      } finally {
        setSubmitting(false);
      }
    };

    const Spinner = ({ className = "" }: { className?: string }) => (
      <svg
        className={`animate-spin h-4 w-4 ${className}`}
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
      >
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"/>
      </svg>
    );

    useEffect(() => {
        if (open && cart.length === 0) onOpenChange(false);
    }, [cart.length, open, onOpenChange]);

    function Portal({ children }: { children: React.ReactNode }) {
        const [mounted, setMounted] = useState(false);
        useEffect(() => { setMounted(true); return () => setMounted(false); }, []);
        if (!mounted) return null;
        return createPortal(children, document.body);
    }

    /* --- Mini Cart Dock: always visible when there are items and the sheet is closed --- */
    const MiniCartDock = (
        <AnimatePresence>
            {cart.length > 0 && !open && (
                <Portal>
                    {/* Mobile: full-width bottom bar */}
                    <motion.div
                        key="dock-mobile"
                        className="sm:hidden fixed inset-x-0 bottom-0 z-[60] pointer-events-none"
                        initial={{ y: 80, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: 80, opacity: 0 }}
                        transition={{ type: "spring", stiffness: 240, damping: 24 }}
                    >
                        <div className="mx-auto max-w-[1280px] px-4 pb-[calc(env(safe-area-inset-bottom)+8px)] pointer-events-auto">
                            <button
                                onClick={() => onOpenChange(true)}
                                className="w-full flex items-center justify-between gap-3 rounded-2xl bg-primary text-primary-foreground px-4 py-4 shadow-xl"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="relative">
                                        <ShoppingCart className="w-5 h-5" />
                                        <span className="absolute -top-2 -right-2 text-xs font-bold bg-background text-foreground rounded-full px-1.5 py-0.5">
                                            {cart.length}
                                        </span>
                                    </div>
                                    <span className="text-sm font-medium">{t("shoppingCart.openCart")}</span>
                                </div>
                                <span className="text-base font-semibold">{format(total)}</span>
                            </button>
                        </div>
                    </motion.div>

                    {/* Desktop: floating pill bottom-right */}
                    <motion.div
                        key="dock-desktop"
                        className="hidden sm:flex fixed bottom-[calc(env(safe-area-inset-bottom)+24px)] right-6 z-[60] pointer-events-auto"
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.9, opacity: 0 }}
                        transition={{ type: "spring", stiffness: 240, damping: 24 }}
                    >
                        <div className="rounded-2xl bg-card border shadow-xl p-3 flex items-center gap-3">
                            <div className="relative rounded-xl bg-primary/10 p-2">
                                <ShoppingCart className="w-5 h-5 text-primary" />
                                <span className="absolute -top-2 -right-2 text-[10px] font-bold bg-primary text-primary-foreground rounded-full px-1.5 py-0.5">
                                    {cart.length}
                                </span>
                            </div>
                            <div className="text-sm">
                                <div className="text-muted-foreground">{t("shoppingCart.title")}</div>
                                <div className="font-semibold">{format(total)}</div>
                            </div>
                            <Button className="ml-1" onClick={() => onOpenChange(true)}>
                                {t("shoppingCart.openCart")}
                            </Button>
                        </div>
                    </motion.div>
                </Portal>
            )}
        </AnimatePresence>
    );

    return (
        <>
            {MiniCartDock}

            {/* Sheet: bottom on mobile, right side on desktop */}
            <Sheet open={open} onOpenChange={onOpenChange}>
                <SheetContent
                    side={isDesktop ? "right" : "bottom"}
                    className={[
                        "bg-background/95 backdrop-blur-lg shadow-2xl p-0 flex flex-col",
                        isDesktop
                            ? "rounded-l-2xl"
                            : "w-full max-w-[720px] mx-auto rounded-t-2xl max-h-[calc(100dvh-20px)] sm:max-h-[80vh]",
                    ].join(" ")}
                    style={isDesktop ? { width: "944px", maxWidth: "95vw" } : undefined}
                >
                    <motion.div
                        className="p-4 sm:px-6 sm:py-6 flex flex-col flex-1 min-h-0"
                        drag={!isDesktop ? "y" : false}
                        dragControls={dragControls}
                        dragListener={false}
                        dragConstraints={{ top: 0, bottom: 0 }}
                        dragElastic={0.2}
                        onDragEnd={!isDesktop ? handleDragEnd : undefined}
                        initial={{ y: isDesktop ? 0 : 80, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: isDesktop ? 0 : 80, opacity: 0 }}
                        transition={{ type: "spring", stiffness: 280, damping: 28 }}
                        style={{ touchAction: "pan-y" }}
                    >
                        {!isDesktop && (
                            <motion.button
                                type="button"
                                aria-label="Close"
                                className="w-12 h-1.5 bg-muted rounded-full mx-auto mb-4 sm:mb-5"
                                onPointerDown={(e) => dragControls.start(e)} // 👈 start drag here only
                            />
                        )}

                        {/* Header */}
                        <SheetHeader className="mb-6">
                            <SheetTitle className="text-2xl font-bold">
                                {t("shoppingCart.title")}
                            </SheetTitle>

                            {(checkIn || checkOut) && cart.length > 0 && (
                                <>
                                    {/* MOBILE: compact row */}
                                    {!isDesktop && (
                                        <div className="mt-3">
                                            <div className="rounded-2xl border bg-muted/30 px-3 py-2">
                                                <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
                                                    {/* Check-in (left) */}
                                                    <div className="flex items-center gap-2 min-w-0">
                                                        <CalendarDays className="w-5 h-5 text-primary shrink-0" />
                                                        <div className="min-w-0">
                                                            <div className="text-[10px] text-muted-foreground font-medium">
                                                                {t("calendar.checkIn")}
                                                            </div>
                                                            <div className="text-sm font-semibold">
                                                                {checkIn ? formatFullDate(checkIn, i18n.language) : "—"}
                                                            </div>
                                                        </div>
                                                    </div>

                                                    {/* Nights (center) */}
                                                    {nights > 0 && (
                                                        <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1 text-[11px] font-semibold">
                  <Moon className="w-4 h-4" />
                                                            {nights} {t("reservation.nights")}
                </span>
                                                    )}

                                                    {/* Check-out (right) */}
                                                    <div className="min-w-0 text-right">
                                                        <div className="text-[10px] text-muted-foreground font-medium">
                                                            {t("calendar.checkOut")}
                                                        </div>
                                                        <div className="text-sm font-semibold">
                                                            {checkOut ? formatFullDate(checkOut, i18n.language) : "—"}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* DESKTOP: keep your existing block */}
                                    {isDesktop && (
                                        <div className="mt-3 space-y-3">
                                            <div className="rounded-2xl border bg-muted/30 px-4 py-3">
                                                <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
                                                    <div className="flex items-center gap-3 min-w-0 flex-1">
                                                        <div className="shrink-0 rounded-xl bg-primary/10 p-2">
                                                            <CalendarDays className="w-6 h-6 sm:w-7 sm:h-7 text-primary" />
                                                        </div>
                                                        <div className="flex flex-col leading-tight min-w-0">
                  <span className="text-[11px] sm:text-xs text-muted-foreground font-medium">
                    {t("calendar.checkIn")}
                  </span>
                                                            <span className="text-sm sm:text-base font-semibold leading-tight">
                    {checkIn ? formatFullDate(checkIn, i18n.language) : "—"}
                  </span>
                                                        </div>
                                                    </div>

                                                    {nights > 0 && (
                                                        <span className="flex-shrink-0 inline-flex items-center gap-2 whitespace-nowrap rounded-2xl bg-primary/10 text-primary px-4 py-2 text-sm font-semibold">
                  <Moon className="w-5 h-5" />
                                                            {nights} {t("reservation.nights")}
                </span>
                                                    )}

                                                    <div className="flex items-center gap-3 min-w-0 flex-1 sm:justify-end">
                                                        <div className="flex flex-col leading-tight min-w-0 text-left sm:text-right">
                  <span className="text-[11px] sm:text-xs text-muted-foreground font-medium">
                    {t("calendar.checkOut")}
                  </span>
                                                            <span className="text-sm sm:text-base font-semibold leading-tight">
                    {checkOut ? formatFullDate(checkOut, i18n.language) : "—"}
                  </span>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </>
                            )}
                        </SheetHeader>

                        {/* Items / Empty */}
                        <AnimatePresence mode="wait">
                            {cart.length === 0 ? (
                                <motion.div
                                    key="empty"
                                    className="flex flex-col items-center justify-center flex-1 text-center text-muted-foreground"
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -20 }}
                                >
                                    <ShoppingCart className="w-12 h-12 mb-3 text-muted-foreground" />
                                    <p className="text-sm">{t("shoppingCart.empty")}</p>
                                </motion.div>
                            ) : (
                                <>
                                    <div className="flex-1 min-h-0 overflow-auto">
                                        <ScrollArea
                                            key={`cart-sa-${cart.length}`}
                                            className="h-full"
                                            style={{
                                                WebkitOverflowScrolling: "touch",
                                                overscrollBehavior: "contain",
                                            }}
                                        >
                                            <motion.div layout className="space-y-2 sm:space-y-3 p-1">
                                                <AnimatePresence initial={false}>
                                                    {cart.map((item, index) => (
                                                        <CartItemCard
                                                            key={item.name + index}
                                                            item={item}
                                                            index={index}
                                                            onRemove={onRemove}
                                                        />
                                                    ))}
                                                </AnimatePresence>
                                            </motion.div>
                                        </ScrollArea>
                                    </div>

                                    {/* Total Section */}
                                    <motion.div
                                        className="pt-4 sm:pt-5 pb-5 sm:pb-6 px-4 sm:px-6 border-t mt-4"
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                    >
                                        <div className="flex items-center justify-between mb-3 text-base">
                                            <span className="text-muted-foreground">{t("shoppingCart.total")}:</span>
                                            <span className="text-xl font-bold text-primary">{format(total)}</span>
                                        </div>
                                        <Button
                                          className="w-full h-14 text-base sm:text-lg font-semibold rounded-xl shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-[1px]"
                                          onClick={handleContinueClick}
                                          disabled={submitting}
                                          aria-busy={submitting}
                                        >
                                          {submitting ? (
                                            <>
                                              <Spinner className="mr-2" />
                                              {t("common.pleaseWait")}
                                            </>
                                          ) : (
                                            <>
                                              <ShoppingCart className="w-5 h-5 mr-2" />
                                              {t("shoppingCart.continue")}
                                            </>
                                          )}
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
