import { useSearchParams, useNavigate } from "react-router-dom";
import { useLayoutEffect, useEffect, useRef, useState } from "react";

import { useTranslation } from "react-i18next";
import { toast } from "sonner";

import { useCart, usePageTitle } from "@/hooks";
import {
    cancelBooking,
    confirmBooking,
    getReservationDetails,
    saveWalkInCustomer,
    verifyReservationExists,
} from "@/api";
import type { ReservationCustomer } from "@/api/types";
import { ROUTES } from "@/config";
import type { CustomerData } from "@/components/forms/CustomerForm";
import { clearActiveReservation, setActiveReservation } from "@/lib/active-reservation";

import {
  WalkInSkeleton,
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from "@/components/ui";
import { BillingCard, NoteCard, PaymentCard, OfferReminder } from "@/pages/walkin/parts";
import { ReservationSidebar } from "@/components/reservation";

export default function WalkIn() {
    const { t, i18n } = useTranslation();
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    usePageTitle("pageTitle.walkIn");

    const formRef = useRef<CustomerData | null>(null);
    const noteSectionRef = useRef<HTMLDivElement | null>(null);
    const paymentSectionRef = useRef<HTMLDivElement | null>(null);

    const referenceNumber = searchParams.get("id") || "";

    const [note, setNote] = useState("");
    const [agreed, setAgreed] = useState(false);
    const [showTermsError, setShowTermsError] = useState(false);

    const [loading, setLoading] = useState(false);
    const [ready, setReady] = useState(false);

    const [errorField, setErrorField] = useState<string | undefined>();
    const [errorMessage, setErrorMessage] = useState<string | undefined>();

    const [billingCollapsed, setBillingCollapsed] = useState(false);
    const [noteCollapsed, setNoteCollapsed] = useState(false);

    const cart = useCart();
    const reservationDetail = cart.reservationDetail;
    const reservation = reservationDetail?.detail?.reservation
        ? {
            ...reservationDetail.detail.reservation,
            haveOnlinePayment: reservationDetail.detail.haveOnlinePayment,
            paymentPage: reservationDetail.detail.paymentPage,
        }
        : undefined;

    const customer = reservation?.customer;
    const customerName = [customer?.firstName, customer?.lastName].filter(Boolean).join(" ");
    const customerPhone = `${customer?.dialCode ?? ""} ${customer?.contactNumber ?? ""}`.trim();
    const customerEmail = customer?.email;

    const fetchedOnce = useRef(false);

    const currentStep: "billing" | "note" | "payment" =
        !billingCollapsed ? "billing" : !noteCollapsed ? "note" : "payment";

    const scrollToTopNow = () => {
      // avoid mobile browsers auto-scrolling to focused inputs
      (document.activeElement as HTMLElement | null)?.blur?.();

      // do all the usual suspects so iOS/Safari cooperate
      window.scrollTo({ top: 0, left: 0, behavior: "auto" });
      document.documentElement.scrollTop = 0;
      (document.scrollingElement || document.documentElement).scrollTop = 0;
      document.body.scrollTop = 0;
    };

    useLayoutEffect(() => {
      const prev = (history as History & { scrollRestoration?: ScrollRestoration }).scrollRestoration;
      if ("scrollRestoration" in history) history.scrollRestoration = "manual";

      // after mount/layout, jump to top (double-tap to beat Safari timing)
      requestAnimationFrame(scrollToTopNow);
      const id = setTimeout(scrollToTopNow, 0);

      return () => {
        clearTimeout(id);
        if ("scrollRestoration" in history) history.scrollRestoration = prev;
      };
    }, []);

    useEffect(() => {
      if (ready) requestAnimationFrame(scrollToTopNow);
    }, [ready]);

    // Initial fetch / verify
    useEffect(() => {
        if (!referenceNumber || fetchedOnce.current) return;
        fetchedOnce.current = true;

        (async () => {
            const isValid = await verifyReservationExists(referenceNumber);
            if (!isValid) {
                navigate(ROUTES.notFound);
                return;
            }

            setLoading(true);
            const res = await getReservationDetails(referenceNumber, "fullView");

            if (!res.success || !res.data?.detail?.reservation) {
                setErrorMessage(res.message || t("reservation.notFound"));
                navigate(ROUTES.notFound);
                return;
            }

            cart.setReservationDetail(res.data);

            const r = res.data.detail.reservation;
            setActiveReservation({
                id: r.id,
                ref: r.referenceNumber,
                expiresAt: r.status?.offerEndDate,
            });

            setErrorMessage("");
            setLoading(false);
            setReady(true);
        })();
    }, [referenceNumber, t, cart, navigate]);

    // Persist step/locale
    const reservationId = reservation?.id ?? null;
    const reservationRef = reservation?.referenceNumber ?? null;
    const offerEnd = reservation?.status?.offerEndDate ?? null;

    useEffect(() => {
        if (!ready || !reservationId || !reservationRef) return;

        setActiveReservation({
            id: String(reservationId),
            ref: String(reservationRef),
            expiresAt: offerEnd || undefined,
            step: currentStep,
            locale: i18n.language,
        });
    }, [ready, reservationId, reservationRef, offerEnd, currentStep, i18n.language]);

    // Actions
    const handleCustomerSubmit = async (customerData: Partial<ReservationCustomer>) => {
        if (!reservation?.id) {
            toast.error("Missing reservation details");
            return;
        }

        setLoading(true);
        const result = await saveWalkInCustomer({
            reservationId: reservation.id,
            page: "BOOKING",
            customer: customerData as ReservationCustomer,
        });
        setLoading(false);

        if (!result.success) {
            if (result.errorIndex && result.message) {
                setErrorField(result.errorIndex);
                setErrorMessage(result.message);
            } else {
                toast.error(result.message || t("common.unExpectedError"));
            }
            return;
        }

        toast.success(result.message || "Customer updated");

        cart.setReservationDetail({
            ...cart.reservationDetail!,
            detail: {
                ...cart.reservationDetail!.detail,
                reservation: {
                    ...cart.reservationDetail!.detail.reservation,
                    customer: customerData as ReservationCustomer,
                },
            },
        });

        setBillingCollapsed(true);
        setActiveReservation({
            id: reservation.id,
            ref: reservation.referenceNumber,
            step: "note",
        });
        setErrorField(undefined);
        setErrorMessage(undefined);

        setTimeout(() => noteSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
    };

    const handleNoteSubmit = async () => {
        if (!agreed) {
            setShowTermsError(true);
            return;
        }

        if (!reservation?.id) {
            toast.error("Missing reservation ID");
            return;
        }

        setLoading(true);
        const result = await confirmBooking({
            reservationId: reservation.id.toString(),
            note,
            agree: "1",
        });
        setLoading(false);

        if (!result.success) {
            toast.error(result.message || t("walkIn.confirmError"));
            return;
        }

        toast.success(result.message || "Booking confirmed");
        setNoteCollapsed(true);
        setActiveReservation({
            id: reservation.id,
            ref: reservation.referenceNumber,
            step: "payment",
        });

        setTimeout(() => paymentSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
    };

    const handleCancelBooking = async () => {
      if (!reservation?.id) return;

      const result = await cancelBooking(reservation.id);
      if (result.success) {
        clearActiveReservation();
        toast.success(t("walkIn.cancelSuccess", "Booking cancelled successfully"));
        navigate(-1);
      } else {
        toast.error(result.message || t("walkIn.cancelError", "Failed to cancel booking"));
      }
    };

    const [cancelOpen, setCancelOpen] = useState(false);
    const requestCancel = () => setCancelOpen(true);
    const confirmCancel = async () => {
      setCancelOpen(false);
      await handleCancelBooking();
    };

    if (!ready) return <WalkInSkeleton />;

    const paymentAvailable =
        !!reservation?.haveOnlinePayment &&
        (reservation?.paymentPage === "ALL_PAGE" ||
            reservation?.paymentPage === "ALL" ||
            reservation?.paymentPage === "ON_WALK_IN");

    return (
        <div className="container mx-auto px-4 py-6">
            {reservation?.status?.isActive &&
            !reservation?.status?.isConfirmed &&
            reservation?.status?.isOffer ? (
                <OfferReminder date={reservation.status.offerEndDate} />
            ) : null}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-6">
                {/* LEFT column */}
                <div className="lg:col-span-2 flex flex-col gap-6">
                    <BillingCard
                        collapsed={billingCollapsed}
                        summary={{ name: customerName, phone: customerPhone, email: customerEmail }}
                        initial={customer}
                        errorField={errorField}
                        errorMessage={errorMessage}
                        loading={loading}
                        formRef={formRef}
                        onEdit={() => setBillingCollapsed(false)}
                        onContinue={(data) => handleCustomerSubmit(data as ReservationCustomer)}
                    />

                    {billingCollapsed ? (
                        <NoteCard
                            collapsed={noteCollapsed}
                            note={note}
                            agreed={agreed}
                            showError={showTermsError}
                            onChangeNote={setNote}
                            onChangeAgreed={(v) => {
                                setAgreed(Boolean(v));
                                if (v) setShowTermsError(false);
                            }}
                            onSubmit={handleNoteSubmit}
                            onEdit={() => setNoteCollapsed(false)}
                            containerRef={noteSectionRef}
                        />
                    ) : null}

                    {billingCollapsed && noteCollapsed && reservation ? (
                        <PaymentCard
                            available={paymentAvailable}
                            reservationId={reservation.id.toString()}
                            referenceNumber={reservation.referenceNumber}
                            isPaid={!reservation.amount?.haveBalance}
                            paidAmount={reservation.amount?.paid}
                            currency={reservation.settings?.currency || "EUR"}
                            loading={loading}
                            containerRef={paymentSectionRef}
                            onSuccess={() => {
                                clearActiveReservation();
                                toast.success(t("walkIn.paymentConfirmed") || "Reservation confirmed");
                            }}
                        />
                    ) : null}
                </div>

                {/* RIGHT column (sticky) */}
                <div className="lg:col-span-1 lg:sticky lg:top-28 self-start">
                    <ReservationSidebar
                        showCard
                        showTitle
                        amounts={{
                            referenceNumber: reservation?.referenceNumber ?? "",
                            checkIn: reservation?.checkIn ?? "",
                            checkOut: reservation?.checkOut ?? "",
                            room: reservation?.amount?.room ?? 0,
                            article: Number(reservation?.amount?.article ?? 0),
                            insurance: Number(reservation?.amount?.insurance ?? 0),
                            total: Number(reservation?.amount?.total ?? 0),
                            paid: Number(reservation?.amount?.paid ?? 0),
                        }}
                        action={{
                            label: t("walkIn.cancelBooking"),
                            variant: "cancel",
                            onClick: requestCancel,
                        }}
                    />
                </div>
            </div>

          <Dialog open={cancelOpen} onOpenChange={setCancelOpen}>
            <DialogContent
              a11yTitle={t("walkIn.confirmCancelTitle", "Cancel booking?")}
              a11yDescription={t(
                "walkIn.confirmCancelDesc",
                "Are you sure you want to cancel this booking?"
              )}
              className="sm:max-w-md"
            >
              <DialogHeader>
                <DialogTitle>{t("walkIn.confirmCancelTitle", "Cancel booking?")}</DialogTitle>
                <DialogDescription>
                  {t(
                    "walkIn.confirmCancelDesc",
                    "Are you sure you want to cancel this booking?"
                  )}
                  {reservation?.referenceNumber ? (
                    <span className="mt-2 block text-xs text-muted-foreground">
                  {t("walkIn.reference", "Reference")}: <strong>{reservation.referenceNumber}</strong>
                </span>
                  ) : null}
                </DialogDescription>
              </DialogHeader>

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setCancelOpen(false)}
                  disabled={loading}
                >
                  {t("common.keep", "Keep booking")}
                </Button>
                <Button
                  type="button"
                  variant="destructive"
                  onClick={confirmCancel}
                  disabled={loading}
                >
                  {t("walkIn.cancelBooking", "Cancel booking")}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

        </div>
    );
}
