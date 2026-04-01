import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ClipboardCopy, Check } from "lucide-react";
import { useTranslation } from "react-i18next";

import { LoaderOverlay } from "@/components/ui";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui";
import { ROUTES } from "@/config";

function AnimatedSuccessIcon() {
  return (
    <div className="relative inline-flex items-center justify-center">
      {/* Subtle pulse ring */}
      <motion.span
        className="absolute inset-0 rounded-full bg-emerald-500/20"
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1.25, opacity: 0 }}
        transition={{ duration: 1.6, ease: "easeOut", repeat: Infinity, repeatDelay: 1.2 }}
        aria-hidden
      />
      {/* Main icon */}
      <motion.svg
        width="96"
        height="96"
        viewBox="0 0 48 48"
        className="drop-shadow-sm"
        initial="hidden"
        animate="visible"
      >
        <motion.circle
          cx="24"
          cy="24"
          r="20"
          fill="none"
          stroke="currentColor"
          className="text-emerald-600"
          strokeWidth="3"
          variants={{
            hidden: { pathLength: 0, opacity: 0 },
            visible: { pathLength: 1, opacity: 1, transition: { duration: 0.8, ease: "easeInOut" } },
          }}
        />
        <motion.path
          d="M16 24.5l5 5 11-12"
          fill="none"
          stroke="currentColor"
          className="text-emerald-600"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="3"
          variants={{
            hidden: { pathLength: 0, opacity: 0 },
            visible: {
              pathLength: 1,
              opacity: 1,
              transition: { delay: 0.35, duration: 0.7, ease: "easeInOut" },
            },
          }}
        />
      </motion.svg>
    </div>
  );
}

function ConfettiBurst() {
  const pieces = Array.from({ length: 18 }).map((_, i) => i);
  const base = [
    "bg-emerald-500",
    "bg-green-500",
    "bg-lime-500",
    "bg-cyan-500",
    "bg-amber-500",
    "bg-pink-500",
    "bg-violet-500",
  ];
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {pieces.map((i) => {
        const color = base[i % base.length];
        const left = `${(i * 100) / (pieces.length - 1)}%`;
        const delay = (i % 6) * 0.06;
        const rotate = (i % 2 === 0 ? 1 : -1) * (15 + (i % 5) * 7);
        const size = i % 3 === 0 ? "w-2 h-2" : i % 3 === 1 ? "w-1.5 h-3" : "w-1.5 h-1.5";
        return (
          <motion.span
            key={i}
            className={`absolute top-1/2 ${size} ${color} rounded-sm`}
            style={{ left }}
            initial={{ y: 0, opacity: 0, rotate: 0 }}
            animate={{ y: [0, -80, 140], opacity: [0, 1, 0.0], rotate }}
            transition={{ duration: 1.4 + (i % 3) * 0.2, delay, ease: "easeOut" }}
          />
        );
      })}
    </div>
  );
}

export default function PaymentSuccess() {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const [message, setMessage] = useState<string | null>(null);
  const [reservationId, setReservationId] = useState<string | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const storedState = localStorage.getItem("PAYMENT_STATE");
    const storedMessage = localStorage.getItem("PAYMENT_MESSAGE");
    const storedReservationId = localStorage.getItem("PAYMENT_RESERVATION_ID");

    if (!storedState || !storedMessage || !storedReservationId) {
      navigate(ROUTES.paymentError("SESSION_ERROR"));
      return;
    }

    setMessage(storedMessage);
    setReservationId(storedReservationId);

    const timeout = setTimeout(() => {
      localStorage.removeItem("PAYMENT_STATE");
      localStorage.removeItem("PAYMENT_MESSAGE");
      localStorage.removeItem("PAYMENT_RESERVATION_ID");
      setIsReady(true);
    }, 200);

    return () => clearTimeout(timeout);
  }, [navigate]);

  const goToReservation = () => {
    if (reservationId) {
      navigate(`${ROUTES.viewBooking}?id=${reservationId}`);
    }
  };

  const copyRef = async () => {
    if (!reservationId) return;
    try {
      await navigator.clipboard.writeText(reservationId);
      setCopied(true);
      setTimeout(() => setCopied(false), 1200);
    } catch {
      //
    }
  };

  if (!isReady) {
    return <LoaderOverlay label={t("loading.default")} />;
  }

  return (
    <div className="relative min-h-[70vh] flex items-center justify-center px-3 py-8">
      {/* soft background gradient */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent to-muted/40" aria-hidden />

      <AnimatePresence>
        <motion.div
          key="card"
          initial={{ opacity: 0, y: 12, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: "spring", stiffness: 140, damping: 20, mass: 0.8 }}
          className="relative w-full max-w-xl"
          aria-live="polite"
        >
          <ConfettiBurst />
          <Card className="w-full rounded-2xl shadow-2xl border border-white/20 bg-card/80 backdrop-blur">
            <CardHeader className="flex flex-col items-center text-center pb-0">
              {/* subtle entrance for the icon */}
              <motion.div
                initial={{ scale: 0.7, rotate: -6, opacity: 0 }}
                animate={{ scale: 1, rotate: 0, opacity: 1 }}
                transition={{ type: "spring", stiffness: 190, damping: 16, delay: 0.05 }}
                className="p-3"
              >
                <AnimatedSuccessIcon />
              </motion.div>

              <motion.h1
                className="bg-gradient-to-r from-emerald-700 to-emerald-600 bg-clip-text text-transparent text-2xl sm:text-3xl font-extrabold mt-1"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25, duration: 0.35 }}
              >
                {t("payment.successTitle", "Payment Successful")}
              </motion.h1>
            </CardHeader>

            <CardContent className="text-center space-y-5 px-5 pb-7">
              <motion.p
                className="text-muted-foreground text-sm sm:text-base leading-relaxed"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35, duration: 0.35 }}
              >
                {message || t("payment.successMessage", "Payment Processed Successfully")}
              </motion.p>

              {reservationId && (
                <motion.div
                  className="flex flex-col items-center gap-2"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.42, duration: 0.35 }}
                >
                  <span className="text-sm uppercase tracking-wide text-muted-foreground">
                    {t("payment.reservationIdLabel", "Reference number")}
                  </span>

                  <button
                    onClick={copyRef}
                    className="group inline-flex items-center gap-2 rounded-lg border border-muted bg-background/60 hover:bg-background px-3 py-2 transition focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
                    title={t("common.copy", "Copy") as string}
                  >
                    <span className="font-mono text-base sm:text-lg tracking-tight">
                      {reservationId}
                    </span>
                    <AnimatePresence initial={false} mode="wait">
                      {copied ? (
                        <motion.span
                          key="copied"
                          className="inline-flex items-center gap-1 text-emerald-600"
                          initial={{ opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                        >
                          <Check className="h-4 w-4" />
                          <span className="text-xs">{t("common.copied", "Copied!")}</span>
                        </motion.span>
                      ) : (
                        <motion.span
                          key="copy"
                          className="inline-flex items-center text-muted-foreground"
                          initial={{ opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                        >
                          <ClipboardCopy className="h-4 w-4 transition group-hover:scale-110" />
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </button>
                </motion.div>
              )}

              <motion.div
                className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5, duration: 0.35 }}
              >
                {reservationId && (
                  <Button
                    className="w-full h-11 text-base rounded-xl"
                    onClick={goToReservation}
                    asChild={false}
                  >
                    {t("pageTitle.checkReservation", "Go to reservation")}
                  </Button>
                )}
                <Button
                  variant="secondary"
                  className="w-full h-11 text-base rounded-xl"
                  onClick={() => navigate(ROUTES.home)}
                >
                  {t("notFound.backHome", "Back to Home")}
                </Button>
              </motion.div>
            </CardContent>
          </Card>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
