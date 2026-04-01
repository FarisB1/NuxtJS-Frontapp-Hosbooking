import { useState, useCallback, FormEvent, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { Search, Loader2, X } from "lucide-react";

import { findReservation } from "@/api";
import { ROUTES } from "@/config";
import { Input } from "@/components/ui";
import { cn } from "@/lib";

type Mode = "embedded" | "standalone";
type Size = "sm" | "md" | "lg";

export default function ReservationSearch({
                                              mode = "embedded",
                                              size = "md",
                                              className = "",
                                              title,
                                              subtitle,
                                              autoFocus = false,
                                              showHelper = true,
                                          }: {
    mode?: Mode;         // "embedded" for hero, "standalone" for /check
    size?: Size;         // control input/button heights
    className?: string;
    title?: string;
    subtitle?: string;
    autoFocus?: boolean; // autofocus input (use true on /check)
    showHelper?: boolean;
}) {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const [reservationId, setReservationId] = useState("");
    const [loading, setLoading] = useState(false);
    const inputRef = useRef<HTMLInputElement | null>(null);

    const handleSearch = useCallback(async () => {
        const trimmed = reservationId.trim();
        if (!trimmed || loading) return;
        setLoading(true);
        try {
            const res = await findReservation({ referenceNumber: trimmed });
            if (res.success && res.data?.code) {
                navigate(`${ROUTES.viewBooking}?id=${res.data.code}`);
            } else {
                toast.error(res.message || t("findReservation.notFound"));
            }
        } catch {
            toast.error(t("findReservation.error") || "Error.");
        } finally {
            setLoading(false);
        }
    }, [reservationId, loading, navigate, t]);

    const onSubmit = (e: FormEvent) => {
        e.preventDefault();
        void handleSearch();
    };

    const clear = () => {
        setReservationId("");
        inputRef.current?.focus();
    };

    const heights =
        size === "lg"
            ? { input: "h-[64px]", btn: "h-[66px]" }
            : size === "sm"
                ? { input: "h-[48px]", btn: "h-[50px]" }
                : { input: "h-[56px]", btn: "h-[60px]" };

    const FormCard = (
        <motion.form
            onSubmit={onSubmit}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22 }}
            className={cn(
                "w-full rounded-2xl bg-background shadow-xl ring-1 ring-border overflow-hidden",
                "p-3 sm:p-4",
                // width limits differ when embedded vs standalone
                mode === "embedded" ? "max-w-[980px]" : "max-w-2xl mx-auto",
                className
            )}
        >
            {showHelper && (
                <div className="px-1 pb-2 text-[13px] sm:text-sm text-muted-foreground">
                    {t("findReservation.helperText") ??
                        "Your booking number is in your confirmation email (e.g. 771123125261)."}
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_auto] items-stretch gap-3">
                <div className="relative min-w-0">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground pointer-events-none" />
                    <Input
                        ref={inputRef}
                        value={reservationId}
                        autoFocus={autoFocus}
                        autoComplete="off"
                        onChange={(e) => setReservationId(e.target.value.replace(/\s+/g, ""))}
                        placeholder={
                            t("findReservation.placeholder") || "Enter Booking Number"
                        }
                        aria-label={
                            t("findReservation.placeholder") || "Enter Booking Number"
                        }
                        className={cn(
                            `${heights.input} pl-12 pr-12 rounded-xl sm:rounded-2xl`,
                            "bg-background border-border shadow-sm",
                            "text-base sm:text-lg font-medium placeholder:text-muted-foreground focus-visible:ring-0"
                        )}
                        onKeyDown={(e) => e.key === "Enter" && e.currentTarget.form?.requestSubmit()}
                    />
                    {reservationId && !loading && (
                        <button
                            type="button"
                            onClick={clear}
                            aria-label={t("common.clear") || "Clear"}
                            className="absolute right-3 top-1/2 -translate-y-1/2 h-8 w-8 rounded-full bg-muted/60 hover:bg-muted text-muted-foreground inline-flex items-center justify-center"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    )}
                </div>

                <motion.button
                    type="submit"
                    disabled={loading || !reservationId.trim()}
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    className={cn(
                        "w-full md:w-auto flex-shrink-0",
                        heights.btn,
                        "px-6 sm:px-8 md:px-9",
                        "rounded-full font-semibold text-lg shadow-md hover:shadow-lg transition-all",
                        "bg-[color:var(--primary)] text-[color:var(--primary-foreground)]",
                        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--primary)]/40",
                        "disabled:opacity-60 disabled:cursor-not-allowed"
                    )}
                >
                    {loading ? (
                        <span className="inline-flex items-center gap-2">
              <Loader2 className="h-5 w-5 animate-spin" />
                            {t("loading.default") || "Loading..."}
            </span>
                    ) : (
                        <span className="inline-flex items-center gap-2">
              <Search className="hidden sm:block h-5 w-5" />
                            {t("findReservation.button") || t("calendar.search") || "Search"}
            </span>
                    )}
                </motion.button>
            </div>
        </motion.form>
    );

    if (mode === "standalone") {
        // full-screen centered variant (for /check)
        return (
            <div className="relative min-h-[100svh]">
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-background via-background to-background" />
                <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60rem_30rem_at_50%_-10rem,rgba(59,130,246,0.08),transparent)]" />
                <main className="relative mx-auto flex min-h-[100svh] items-center justify-center px-4 py-12">
                    <div className="w-full">
                        <div className="text-center mb-6 sm:mb-8">
                            <h1 className="text-3xl sm:text-5xl font-bold tracking-tight">
                                {title ?? t("findReservation.title")}
                            </h1>
                            <p className="mt-2 text-sm sm:text-base text-muted-foreground">
                                {subtitle ?? t("findReservation.subheading")}
                            </p>
                        </div>
                        {FormCard}
                    </div>
                </main>
            </div>
        );
    }

    // embedded (hero) variant
    return FormCard;
}
