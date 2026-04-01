import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
    Badge,
} from "@/components/ui";
import { CreditCard, CheckCircle2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { ReservationPayment } from "@/components/reservation";
import { Link } from "react-router-dom";
import { ROUTES } from "@/config";

type Props = {
    available: boolean;
    reservationId: string;
    referenceNumber: string;
    isPaid: boolean;
    paidAmount?: number;
    currency?: string;
    loading?: boolean;
    containerRef?: React.Ref<HTMLDivElement>;
    onSuccess?: () => void;
};

export default function PaymentCard({
                                        available,
                                        reservationId,
                                        referenceNumber,
                                        isPaid,
                                        paidAmount = 0,
                                        currency = "EUR",
                                        loading,
                                        containerRef,
                                        onSuccess,
                                    }: Props) {
    const { t } = useTranslation();

    if (!available) {
        return;
    }

    const paidBadge =
        isPaid && (
            <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2.5 py-1 text-xs font-medium text-green-700">
        <CheckCircle2 className="h-3.5 w-3.5" />
                {t("payment.alreadyPaid", "Payment Completed")}
      </span>
        );

    return (
        <div ref={containerRef}>
            <Card className="transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5 will-change-transform">
                <CardHeader className="flex flex-row justify-between items-center space-y-0 p-4 md:p-6">
                    <div className="flex items-center gap-3">
                        <div className="p-2 rounded-full bg-primary/10">
                            <CreditCard className="w-6 h-6 text-primary" />
                        </div>
                        <div>
                            <CardTitle className="text-lg md:text-xl font-semibold">
                                {t("payment.title", "Payment")}
                            </CardTitle>

                            <CardDescription className="text-sm text-muted-foreground">
                                {isPaid
                                    ? t("payment.alreadyPaidMessage", "This reservation has already been fully paid.")
                                    : t(
                                        "payment.description",
                                        "This is a walk-in reservation. You can skip external payment and complete the reservation directly."
                                    )}
                            </CardDescription>

                            {/* meta line */}
                            <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                                {/* Klikabilni referentni broj kao link */}
                                <Link
                                    to={`${ROUTES.viewBooking}?id=${encodeURIComponent(referenceNumber)}`}
                                    className="inline-flex items-center rounded-full bg-secondary px-2.5 py-1 font-medium text-secondary-foreground hover:bg-secondary/80 focus:outline-none focus:ring-2 focus:ring-ring relative z-10"
                                    aria-label={t("payment.reservationIdLabel", "Reference number")}
                                    title={t("payment.reservationIdLabel", "Reference number")}
                                >
                                    {t("payment.reservationIdLabel", "Reference number")}:{" "}
                                    <span className="ml-1 underline">{referenceNumber}</span>
                                </Link>

                                {paidAmount > 0 && (
                                    <Badge variant="outline" className="rounded-full">
                                        {t("payment.totalPaid", "Paid")}: {paidAmount.toFixed(2)} {currency}
                                    </Badge>
                                )}

                                {paidBadge}
                            </div>
                        </div>
                    </div>
                </CardHeader>

                <CardContent className="space-y-6 p-4 md:p-6">
                    <ReservationPayment
                        reservationId={reservationId}
                        referenceNumber={referenceNumber}
                        isPaid={isPaid}
                        paidAmount={paidAmount}
                        currency={currency}
                        loading={!!loading}
                        onSubmit={onSuccess ?? (() => {})}
                    />
                </CardContent>
            </Card>
        </div>
    );
}
