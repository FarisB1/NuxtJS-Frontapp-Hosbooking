import { useParams, useSearchParams, useNavigate } from "react-router-dom";
import { useEffect, useRef } from "react";
import { postProcessPayment, PostProcessPaymentPayload } from "@/api";
import { setPaymentState, getStoredPaymentData } from "@/hooks";
import { ROUTES } from "@/config";
import { clearActiveReservation } from "@/lib/active-reservation";
import { reportError, reportMessage } from "@/lib/reporting";

export default function PaymentProcess() {
  const { provider, reservationId: referenceNumber } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const hasProcessedRef = useRef(false);

  useEffect(() => {
    if (hasProcessedRef.current) {
      return;
    }
    hasProcessedRef.current = true;

    const stored = getStoredPaymentData();

    // Fallback if not already stored
    if (!stored.reservationId && referenceNumber) {
      try {
        localStorage.setItem("PAYMENT_RESERVATION_ID", referenceNumber);
      } catch {
        /* ignore */
      }
    }

    const isStripe = provider === "STRIPE";
    const fromStripeRedirect = !!searchParams.get("payment_intent_client_secret");

    if (!provider || !referenceNumber) {
      reportMessage("[PaymentProcess] Missing provider or reference", {
        tags: { area: "payment" },
      });
      return handleError("Unsupported payment provider or missing reference.");
    }

    const canProcess =
      stored.isProcessing === "TRUE" || (isStripe && fromStripeRedirect);

    if (!canProcess && stored.alreadyDone !== "TRUE") {
      reportMessage("[PaymentProcess] Not allowed to process payment", {
        tags: { area: "payment", provider: provider },
        extra: { stored },
      });
      return handleError(
        "Unexpected error – ReservationPayment not initialized or already processed"
      );
    }

    const payload: PostProcessPaymentPayload = {
      provider: provider as PostProcessPaymentPayload["provider"],
      reservationId: referenceNumber,
    };

    switch (payload.provider) {
      case "STRIPE":
        payload.paymentIntent = searchParams.get("payment_intent") || "";
        payload.paymentIntentClientSecret =
          searchParams.get("payment_intent_client_secret") || "";
        payload.redirectStatus = searchParams.get("redirect_status") || "";
        break;
      case "HOBEX":
        payload.paymentIntent = searchParams.get("id") || "";
        payload.resourcePath = searchParams.get("resourcePath") || "";
        break;
      case "SAFERPAY":
        payload.token = searchParams.get("token") || "";
        break;
      case "MOLLIE":
        payload.status = searchParams.get("status") || "";
        break;
      case "PAYPAL":
        payload.orderID = searchParams.get("id") || "";
        break;
      default:
        reportMessage("[PaymentProcess] Unsupported provider", {
          tags: { area: "payment", provider: String(provider) },
        });
        return handleError("Unsupported payment provider");
    }

    postProcessPayment(payload)
      .then((res) => {
        if (!res.success) {
          reportMessage("[PaymentProcess] Post-process returned failure", {
            tags: { area: "payment", provider: provider },
            extra: { payload, res },
          });
          return handleError(res.message || "ReservationPayment failed");
        }

        setPaymentState({
          state: "SUCCESS",
          message:
            res.data?.message || "ReservationPayment completed successfully",
          reservationId: referenceNumber,
          alreadyDone: true,
        });

        clearActiveReservation();

        try {
          localStorage.removeItem(`payment:${referenceNumber}:percentage`);
        } catch {
          /* ignore */
        }

        navigate(ROUTES.paymentSuccess(referenceNumber), { replace: true });
      })
      .catch((err) => {
        reportError(err, "[PaymentProcess] Processing failed", {
          tags: { area: "payment", provider: provider },
          extra: { payload },
        });
        handleError(err?.message || "Processing error");
      });

    function handleError(msg: string) {
      const safeMsg = msg || "Payment error";
      const id = referenceNumber ?? "";

      try {
        localStorage.setItem("PAYMENT_STATE", "ERROR");
        localStorage.setItem("PAYMENT_MESSAGE", safeMsg);
        localStorage.setItem("PAYMENT_RESERVATION_ID", id);
      } catch {
        /* ignore */
      }

      setPaymentState({
        state: "ERROR",
        message: safeMsg,
        reservationId: id,
      });

      navigate(ROUTES.paymentError(id), {
        replace: true,
        state: { message: safeMsg },
      });
    }
  }, [provider, referenceNumber, searchParams, navigate]);

  const isEmbedded = searchParams.get('embed') === '1';

  console.log("isEmbed" , isEmbedded);

  return true
}
