import * as React from "react";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { Badge, Button, Card, CardContent, Separator } from "@/components/ui";
import { useCurrency } from "@/hooks";
import { formatFullDate } from "@/lib";

export type SidebarAction = {
    label: string;
    variant: "pay" | "cancel";
    onClick: () => void;
    enabled?: boolean;
    icon?: React.ReactNode;
};

export interface ReservationSidebarProps {
    amounts: {
        referenceNumber?: string;
        checkIn?: string;
        checkOut?: string;
        room?: number;
        article?: number;
        insurance?: number;
        total?: number;
        paid?: number;
    };

    showTitle?: boolean;         // "Summary"
    showCard?: boolean;          // wrap in Card or render plain
    className?: string;

    action?: SidebarAction;      // pay or cancel
}

export default function ReservationSidebar({
                                               amounts,
                                               showTitle = true,
                                               showCard = true,
                                               className,
                                               action,
                                           }: ReservationSidebarProps) {
    const { t } = useTranslation();
    const { format } = useCurrency();

    const {
        referenceNumber = "",
        checkIn = "",
        checkOut = "",
        room = 0,
        article = 0,
        insurance = 0,
        total = 0,
        paid = 0,
    } = amounts || {};

    const balance = Math.max((total || 0) - (paid || 0), 0);
    const isFullyPaid = balance < 1;

    const canShowAction =
        !!action && (action.enabled ?? true) && (action.variant === "cancel" || balance >= 1);

    const Header = showTitle ? (
        <div className="mb-1 flex items-center justify-between">
            <h2 className="text-base sm:text-lg font-semibold leading-tight tracking-tight">
                {t("shoppingCart.title", "Summary")}
            </h2>
        </div>
    ) : null;

    const ThinSep = <Separator className="my-1.5" />;

    const InlineStatus = (
        <div
            className={[
                "rounded-xl border px-3 py-2 text-[13px] sm:text-sm",
                isFullyPaid
                    ? "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/40 dark:bg-emerald-900/20 dark:text-emerald-200"
                    : "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900/40 dark:bg-amber-900/20 dark:text-amber-200",
            ].join(" ")}
        >
            <div className="flex items-center gap-2">
                {isFullyPaid ? (
                    <CheckCircle2 className="h-4 w-4" />
                ) : (
                    <AlertTriangle className="h-4 w-4" />
                )}
                <span className="font-medium">
          {isFullyPaid
              ? t("payment.alreadyPaid", "Zahlung abgeschlossen")
              : t("amount.balance", "Offener Betrag")}
        </span>
                {!isFullyPaid && <span className="ml-auto font-semibold">{format(balance)}</span>}
            </div>
        </div>
    );

    const Inner = (
        <>
            {Header}

            <div className="space-y-2.5 sm:space-y-3 text-[13px] sm:text-sm tabular-nums">

                {/* Booking number as a badge/chip */}
                <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">{t("reservation.bookingNumber")}</span>
                    <Badge
                        variant="default"
                        className="rounded-md px-2.5 py-0.5 text-xs sm:text-sm font-medium"
                        title={referenceNumber || "-"}
                    >
                        {referenceNumber || "-"}
                    </Badge>
                </div>

                <div className="flex items-baseline justify-between py-0.5">
                    <span className="text-muted-foreground">{t("house.checkIn")}</span>
                    <span className="text-right">{formatFullDate(checkIn)}</span>
                </div>
                <div className="flex items-baseline justify-between py-0.5">
                    <span className="text-muted-foreground">{t("house.checkOut")}</span>
                    <span className="text-right">{formatFullDate(checkOut)}</span>
                </div>

                {ThinSep}

                <PriceRow label={t("amount.room")} value={format(room)} />
                <PriceRow label={t("amount.articles")} value={format(article)} />
                <PriceRow label={t("amount.insurance")} value={format(insurance)} />

                {ThinSep}

                <PriceRow label={t("amount.total")} value={format(total)} bold />
                {paid > 0 && <PriceRow label={t("amount.paid")} value={format(paid)} />}

                {InlineStatus}

            </div>

            {canShowAction && (
                <motion.div initial={{ scale: 1 }} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                    <Button
                        onClick={action.onClick}
                        variant={action.variant === "pay" ? "default" : "destructive"}
                        className="w-full gap-2 font-semibold text-sm sm:text-base py-2.5 sm:py-3 rounded-xl"
                    >
                        {action.label}
                        {action.icon}
                    </Button>
                </motion.div>
            )}
        </>
    );

    if (!showCard) {
        return <div className={["space-y-3 sm:space-y-4", className || ""].join(" ").trim()}>{Inner}</div>;
    }

    return (
        <Card
            className={[
                "rounded-2xl border border-border bg-card text-card-foreground shadow-sm",
                className || "",
            ].join(" ").trim()}
        >
            <CardContent className="space-y-3 sm:space-y-4">{Inner}</CardContent>
        </Card>
    );
}

function PriceRow({
                      label,
                      value,
                      bold,
                      highlight,
                  }: {
    label: string;
    value: string;
    bold?: boolean;
    highlight?: boolean;
}) {
    return (
        <div className="flex items-baseline justify-between py-0.5">
            <span className={["text-muted-foreground", bold ? "font-medium" : ""].join(" ")}>{label}</span>
            <span
                className={[
                    "text-right",
                    bold ? "font-semibold" : "",
                    highlight ? "text-destructive" : "",
                ].join(" ").trim()}
            >
        {value}
      </span>
        </div>
    );
}
