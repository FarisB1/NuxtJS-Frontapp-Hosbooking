import { useEffect, useState, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { AlertTriangle, X } from "lucide-react";
import { Button } from "@/components/ui";
import { getActiveReservation, clearActiveReservation } from "@/lib/active-reservation";
import { ROUTES } from "@/config";
import { useTranslation } from "react-i18next";

export default function ResumeBookingBanner() {
    const [data, setData] = useState(getActiveReservation());
    const nav = useNavigate();
    const loc = useLocation();
    const { t, i18n } = useTranslation();

    // keep in sync across tabs
    useEffect(() => {
        const onStorage = (e: StorageEvent) => {
            if (e.key === "activeReservation:v1") setData(getActiveReservation());
        };
        window.addEventListener("storage", onStorage);
        return () => window.removeEventListener("storage", onStorage);
    }, []);

    useEffect(() => {
        if (!data?.expiresAt) return;

        const ms = Date.parse(data.expiresAt) - Date.now();
        if (ms <= 0) {
            clearActiveReservation();
            setData(null);
            return;
        }

        const id = window.setTimeout(() => {
            clearActiveReservation();
            setData(null);
        }, ms);

        return () => window.clearTimeout(id);
    }, [data?.expiresAt]);

    // refresh when route changes (e.g., after confirming/canceling)
    useEffect(() => {
        setData(getActiveReservation());
    }, [loc.key]);

    const resume = useCallback(() => {
        if (!data) return;
        nav(`${ROUTES.viewBooking}?id=${data.ref}`);
    }, [data, nav]);

    const dismiss = useCallback(() => {
        clearActiveReservation();
        setData(null);
    }, []);

    const visible =
        !!data &&
        data.step !== "done" &&
        !loc.pathname.startsWith(ROUTES.booking) &&
        !loc.pathname.startsWith(ROUTES.viewBooking);

    const formattedExpiry = data?.expiresAt
        ? new Date(data.expiresAt).toLocaleString(i18n.language, { dateStyle: "medium", timeStyle: "short" })
        : null;

    return (
        <AnimatePresence>
            {visible && (
                <motion.div
                    initial={{ y: -16, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -16, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    role="region"
                    aria-label={t("resumeBanner.ariaLabel")}
                    className={[
                        "w-full sticky top-14 z-40 border-b backdrop-blur",
                        // theme-aware surface using your CSS vars
                        "bg-[color:var(--card)]/90 border-[color:var(--border)]"
                    ].join(" ")}
                >
                    <div className="max-w-7xl mx-auto px-4 md:px-8 py-2 flex items-center gap-3">
                        {/* ping dot using theme primary */}
                        <span className="relative inline-flex items-center justify-center">
              <span className="absolute inline-flex h-3 w-3 rounded-full bg-[color:var(--primary)] opacity-75 animate-ping" />
              <span className="relative inline-flex rounded-full h-3 w-3 bg-[color:var(--primary)]" />
            </span>

                        <AlertTriangle className="w-4 h-4 text-[color:var(--primary)]" />

                        <div className="text-sm text-[color:var(--foreground)] flex-1">
                            <strong className="font-semibold">{t("resumeBanner.title")}</strong>
                            {data?.ref ? (
                                <>
                                    {" — "}
                                    {t("resumeBanner.ref")}{" "}
                                    <span className="font-mono">{data.ref}</span>
                                </>
                            ) : null}
                            {formattedExpiry ? (
                                <>
                                    {" · "}
                                    {t("resumeBanner.holdUntil", { date: formattedExpiry })}
                                </>
                            ) : null}
                        </div>

                        <Button size="sm" className="h-8" onClick={resume}>
                            {t("resumeBanner.resume")}
                        </Button>

                        <button
                            aria-label={t("resumeBanner.dismiss")}
                            onClick={dismiss}
                            className="p-1 rounded hover:bg-[color:var(--muted)] transition"
                        >
                            <X className="w-4 h-4 text-[color:var(--foreground)]/80" />
                        </button>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
