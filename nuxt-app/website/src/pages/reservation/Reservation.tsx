import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";

import {
    confirmBookingByUser,
    getReservationDetails,
    printInvoice,
    saveSignature,
    updateCustomer,
    ReservationDetail,
} from "@/api";
import { ReservationCustomer } from "@/api/types";

import PaymentDialog from "@/components/reservation/PaymentDialog";
import { Button, LoaderOverlay } from "@/components/ui";
import { ClipboardList, UserRound, BedDouble, CreditCard, Pencil } from "lucide-react";
import {
    ReservationSummary,
    CustomerCard,
    SignatureStep,
    RoomGuestList,
    ReservationSidebar,
    OfferReminder,
} from "@/components/reservation";
import {usePageTitle} from "@/hooks";
import {CustomerEditDialog} from "@/components/reservation/CustomerCard.tsx";
import {Section} from "@/components/layout";

export default function Reservation() {
    const [params] = useSearchParams();
    const { t } = useTranslation();
    const reservationId = params.get("id");
    usePageTitle("pageTitle.reservation", { number: reservationId }, "Reservation");

    const [loading, setLoading] = useState(true);
    const [reservation, setReservation] = useState<ReservationDetail | null>(null);
    const [errorField, setErrorField] = useState<string>();
    const [errorMessage, setErrorMessage] = useState<string>();
    const [paymentOpen, setPaymentOpen] = useState(false);

    useEffect(() => {
        if (!reservationId) return;
        getReservationDetails(reservationId).then((res) => {
            if (!res.success || !res.data) {
                toast.error(res.message || t("reservation.loadError"));
            } else {
                setReservation(res.data.detail);
            }
            setLoading(false);
        });
    }, [reservationId, t]);

    if (loading || !reservation) {
        return (
            <LoaderOverlay
                label={t("loading.reservation", "Loading reservation...")}
            />
        );
    }

    const total   = Number(reservation.reservation.amount.total ?? 0);
    const paid    = Number(reservation.reservation.amount.paid ?? 0);
    const balance = Math.max(total - paid, 0);
    const hasSignature = Boolean(reservation.reservation.guestSheet?.signature);

    const handleCustomerUpdated = (updated: ReservationCustomer) => {
        setReservation((prev) =>
            prev ? { ...prev, reservation: { ...prev.reservation, customer: updated } } : prev
        );
    };

    const handleCustomerSubmit = async (data: Partial<ReservationCustomer>) => {
        if (!reservation.reservation.id) {
            toast.error(t("reservation.missingDetails"));
            return false;
        }
        const full = { ...reservation.reservation.customer, ...data };
        const res = await updateCustomer({
            reservationId: reservation.reservation.id,
            page: "BOOKING_DETAIL",
            customer: full,
        });
        if (!res.success) {
            if (res.errorIndex && res.message) {
                setErrorField(res.errorIndex);
                setErrorMessage(res.message);
            } else {
                toast.error(res.message || t("common.unExpectedError"));
            }
            return false;
        }
        toast.success(res.message || t("reservation.customerUpdated"));
        setReservation((prev) =>
            prev ? { ...prev, reservation: { ...prev.reservation, customer: full } } : prev
        );
        setErrorField(undefined);
        setErrorMessage(undefined);
        return true;
    };

    const handleSignatureSubmit = async (dataUrl: string) => {
        if (!reservation?.reservation.id) {
            toast.error(t("reservation.missingId"));
            return;
        }
        const toastId = toast.loading(t("signature.saving"));
        const result = await saveSignature({
            reservationId: reservation.reservation.id,
            signature: dataUrl,
        });
        toast.dismiss(toastId);
        if (!result.success) {
            toast.error(result.message || t("signature.saveError"));
            return;
        }
        toast.success(t("signature.saved"));
        if (reservation.reservation.guestSheet) {
            setReservation({
                ...reservation,
                reservation: {
                    ...reservation.reservation,
                    guestSheet: { ...reservation.reservation.guestSheet, signature: result.data },
                },
            });
        }
    };

    const handlePrintInvoice = async () => {
        if (!reservation?.reservation.id) {
            toast.error(t("reservation.missingId"));
            return;
        }
        const toastId = toast.loading(t("loading.default"));
        const result = await printInvoice(reservation.reservation.id);
        toast.dismiss(toastId);
        if (!result.success) {
            toast.error(result.message || t("common.unExpectedError"));
            return;
        }
        toast.success(t("reservation.invoiceDownloaded"));
    };

    return (
        <div className="container mx-auto px-4 pt-6 pb-10 space-y-6">
            {reservation.reservation.status?.isOffer && (
                <OfferReminder
                    offerEndDate={reservation.reservation.status.offerEndDate}
                    onConfirmBooking={async () => {
                        if (!reservation?.reservation.id) {
                            toast.error(t("reservation.missingId"));
                            return;
                        }
                        const result = await confirmBookingByUser(reservation.reservation.id);
                        if (result.success) {
                            location.reload();
                        } else {
                            toast.error(result.message || t("reservation.confirmFail"));
                        }
                    }}
                />
            )}

            <ReservationSummary
                reservation={reservation}
                onPrintInvoice={handlePrintInvoice}
            />

            {/* GRID: main (70%) + sidebar (30%) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* LEFT: MAIN CONTENT */}
                <div className="lg:col-span-8 space-y-6">
                    {/* CUSTOMER */}
                    <Section
                        icon={UserRound}
                        title={t("reservation.tabs.customer")}
                        subtitle={t(
                            "reservation.tabs.customerDescription",
                            "Update contact & billing info"
                        )}
                        actions={
                            <CustomerEditDialog
                                customer={reservation.reservation.customer}
                                reservationId={reservation.reservation.id}
                                onSubmit={handleCustomerSubmit}
                                errorField={errorField}
                                errorMessage={errorMessage}
                            >
                                <Button
                                    size="sm"
                                    variant="outline"
                                    className="px-2 md:px-3 gap-1 text-sm"
                                >
                                    <Pencil className="w-4 h-4" />
                                    <span className="hidden md:inline">{t("common.edit")}</span>
                                </Button>
                            </CustomerEditDialog>
                        }
                    >
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.35 }}
                        >
                            <CustomerCard
                                customer={reservation.reservation.customer}
                                reservationId={reservation.reservation.id}
                                onCustomerUpdate={handleCustomerUpdated}
                            />
                        </motion.div>
                    </Section>

                    {/* ROOMS & GUESTS */}
                    <Section
                        icon={BedDouble}
                        title={t("reservation.tabs.rooms")}
                        subtitle={t("reservation.tabs.roomsDescription", "Room & guest info")}
                    >
                        <RoomGuestList
                            checkIn={reservation.reservation.checkIn}
                            checkOut={reservation.reservation.checkOut}
                            rooms={reservation.rooms}
                            travellers={reservation.rooms.flatMap((r) => r.travellers || [])}
                            formConfig={reservation.reservation.formConfig}
                            customer={reservation.reservation.customer}
                        />
                    </Section>
                </div>

                {/* RIGHT: STICKY SIDEBAR (≈30%) */}
                <aside className="lg:col-span-4">
                    <div className="lg:sticky lg:top-20 space-y-6">
                        <Section
                            icon={CreditCard}
                            title={t("reservation.tabs.payment", "Zahlung")}
                            subtitle={t("reservation.tabs.paymentDescription", "Bezahlung abschließen, falls erforderlich")}
                            statusTone={balance > 0 ? "warning" : "success"}
                        >
                            <ReservationSidebar
                                showCard={false}
                                showTitle={false}
                                amounts={{
                                    referenceNumber: reservation.reservation.referenceNumber,
                                    checkIn: reservation.reservation.checkIn,
                                    checkOut: reservation.reservation.checkOut,
                                    room: reservation.reservation.amount.room,
                                    article: Number(reservation.reservation.amount.article),
                                    insurance: Number(reservation.reservation.amount.insurance),
                                    total,
                                    paid,
                                }}
                                action={{
                                    label: t("payment.title", "Zahlung"),
                                    variant: "pay",
                                    onClick: () => setPaymentOpen(true),
                                    enabled:
                                        reservation.haveOnlinePayment &&
                                        (reservation.paymentPage === "ALL_PAGE" ||
                                            reservation.paymentPage === "ALL" ||
                                            reservation.paymentPage === "ON_DETAIL_PAGE"),
                                }}
                            />
                            {paymentOpen && (
                                <PaymentDialog
                                    open={paymentOpen}
                                    onClose={() => setPaymentOpen(false)}
                                    reservationId={reservation.reservation.id}
                                    referenceNumber={reservation.reservation.referenceNumber}
                                    isPaid={!reservation.reservation.amount.haveBalance}
                                    paidAmount={Number(reservation.reservation.amount.paid)}
                                    currency={reservation.reservation.settings?.currency || "EUR"}
                                />
                            )}
                        </Section>

                        {/* Signature */}
                        <Section
                            icon={ClipboardList}
                            title={t("signature.title", "Digitale Unterschrift")}
                            subtitle={t("signature.drawPrompt", "Bitte unterschreiben Sie im Feld unten")}
                            statusTone={hasSignature ? "success" : "warning"}
                        >
                            <SignatureStep
                                signatureUrl={reservation.reservation.guestSheet?.signature}
                                onDrawSubmit={handleSignatureSubmit}
                                allowResign
                            />
                        </Section>
                    </div>
                </aside>
            </div>
        </div>
    );
}
