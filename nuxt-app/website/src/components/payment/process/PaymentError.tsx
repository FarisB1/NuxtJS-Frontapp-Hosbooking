import { useLocation, useNavigate, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import { Button, Card, CardContent, CardHeader, LoaderOverlay } from "@/components/ui";
import {ROUTES} from "@/config";

type NavState = { message?: string } | null;

function AnimatedErrorIcon() {
  return (
    <div className="relative inline-flex items-center justify-center">
      <motion.span
        className="absolute inset-0 rounded-full bg-[hsl(var(--destructive))/18]"
        initial={{ scale: 0.6, opacity: 0 }}
        animate={{ scale: 1.25, opacity: 0 }}
        transition={{ duration: 1.6, ease: "easeOut", repeat: Infinity, repeatDelay: 1.2 }}
        aria-hidden
      />
      <motion.svg
        width="96"
        height="96"
        viewBox="0 0 48 48"
        className="drop-shadow-sm text-destructive"
        initial="hidden"
        animate="visible"
      >
        <motion.circle
          cx="24"
          cy="24"
          r="20"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          variants={{
            hidden: { pathLength: 0, opacity: 0 },
            visible: { pathLength: 1, opacity: 1, transition: { duration: 0.8, ease: "easeInOut" } },
          }}
        />
        <motion.line
          x1="24"
          y1="14"
          x2="24"
          y2="28"
          stroke="currentColor"
          strokeLinecap="round"
          strokeWidth="3.25"
          variants={{
            hidden: { pathLength: 0, opacity: 0 },
            visible: { pathLength: 1, opacity: 1, transition: { delay: 0.3, duration: 0.6, ease: "easeInOut" } },
          }}
        />
        <motion.circle
          cx="24"
          cy="33"
          r="1.8"
          fill="currentColor"
          variants={{ hidden: { scale: 0, opacity: 0 }, visible: { scale: 1, opacity: 1, transition: { delay: 0.6, duration: 0.25 } } }}
        />
      </motion.svg>
    </div>
  );
}

function ConfettiBurst() {
  const pieces = Array.from({ length: 18 }).map((_, i) => i);
  const colorClasses = [
    "bg-[hsl(var(--destructive))]",
    "bg-[hsl(var(--primary))]",
    "bg-[hsl(var(--accent))]",
    "bg-[hsl(var(--ring))]",
    "bg-[hsl(var(--muted-foreground))]",
  ];
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {pieces.map((i) => {
        const color = colorClasses[i % colorClasses.length];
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

export default function PaymentError() {
  const { reservationId: referenceNumber } = useParams();
  const { state } = useLocation() as { state: NavState };
  const navigate = useNavigate();
  const { t } = useTranslation();

  const [message, setMessage] = useState("An unexpected error occurred");
  const [showButtons, setShowButtons] = useState(false);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const stateMsg = state?.message?.trim();
    const lsState = localStorage.getItem("PAYMENT_STATE");
    const lsId = localStorage.getItem("PAYMENT_RESERVATION_ID");
    const lsMsg = (localStorage.getItem("PAYMENT_MESSAGE") || "").trim();

    const fromState = !!stateMsg;
    const fromStorage = lsState === "ERROR" && !!referenceNumber && referenceNumber === lsId && !!lsMsg;

    if (!fromState && !fromStorage) {
      navigate(ROUTES.home, { replace: true });
      return;
    }

    setMessage(fromState ? stateMsg! : lsMsg || t("payment.errorMessage"));
    setShowButtons(!!referenceNumber && referenceNumber === lsId);
    setIsReady(true);

    const timer = setTimeout(() => {
      localStorage.removeItem("PAYMENT_RESERVATION_ID");
      localStorage.removeItem("PAYMENT_STATE");
      localStorage.removeItem("PAYMENT_MESSAGE");
    }, 800);
    return () => clearTimeout(timer);
  }, [referenceNumber, state, navigate, t]);

  if (!isReady) return <LoaderOverlay label="Loading error details..." />;

  return (
    <div className="relative isolate min-h-[70vh] px-4 py-12 grid place-items-center">
      {/* Themed background halos */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 opacity-90 [mask-image:radial-gradient(ellipse_at_center,black,transparent_70%)]">
        <div className="absolute inset-x-0 -top-24 h-72 bg-[radial-gradient(60%_60%_at_50%_0%,hsl(var(--destructive))/18,transparent)]" />
        <div className="absolute inset-x-0 -bottom-24 h-72 bg-[radial-gradient(60%_60%_at_50%_100%,hsl(var(--ring))/14,transparent)]" />
      </div>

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

          <div className="rounded-3xl p-[1.5px] bg-[linear-gradient(135deg,hsl(var(--destructive))/30,hsl(var(--ring))/20,transparent)] shadow-[0_20px_60px_-30px_hsl(var(--destructive)/40)]">
            <Card className="w-full rounded-[calc(theme(borderRadius.3xl))] border border-border/60 bg-card/80 backdrop-blur supports-[backdrop-filter]:bg-card/65">
              <CardHeader className="flex flex-col items-center text-center gap-3 pb-0">
                <motion.div
                  initial={{ scale: 0.8, rotate: -4, opacity: 0 }}
                  animate={{ scale: 1, rotate: 0, opacity: 1 }}
                  transition={{ type: "spring", stiffness: 190, damping: 16, delay: 0.05 }}
                  className="p-3"
                >
                  <AnimatedErrorIcon />
                </motion.div>

                <motion.h1
                  className="text-destructive text-2xl sm:text-3xl font-semibold leading-snug"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.25, duration: 0.35 }}
                >
                  {message || t("payment.errorMessage")}
                </motion.h1>

                {referenceNumber && (
                  <motion.div
                    className="text-xs text-muted-foreground"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.32, duration: 0.3 }}
                  >
                    <span className="inline-flex items-center gap-1 rounded-full border border-border/70 bg-muted/40 px-2 py-1 font-mono">
                      {t("payment.reservationIdLabel")} <span className="tabular-nums">{referenceNumber}</span>
                    </span>
                  </motion.div>
                )}
              </CardHeader>

              <CardContent className="mt-6 pb-8 px-6 text-center">
                <motion.p
                  className="text-sm sm:text-base text-muted-foreground leading-relaxed"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.35, duration: 0.35 }}
                >
                  {t("payment.errorMessage")}
                </motion.p>

                {/* BUTTONS — keep same actions, apply success‑page style */}
                {showButtons && (
                  <motion.div
                    className="mt-6 flex justify-center"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5, duration: 0.35 }}
                  >
                    <Button variant="outline" className="h-11 text-base rounded-xl w-full sm:w-auto" asChild>
                      <a href={`/viewBooking?id=${referenceNumber}`}>
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        {t("payment.backToBooking")}
                      </a>
                    </Button>
                  </motion.div>
                )}
              </CardContent>
            </Card>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
