import { useEffect, useState } from "react";
import {
  Elements,
  PaymentElement,
  useStripe,
  useElements,
  LinkAuthenticationElement,
} from "@stripe/react-stripe-js";
import { loadStripe, StripeElementsOptions } from "@stripe/stripe-js";
import * as React from "react";
import * as Sentry from "@sentry/react";
import { reportError } from "@/lib/reporting";

interface StripeWidgetProps {
  clientSecret: string;
  publishableKey: string;
  redirectUrl: string;
  reservationId: string;
  referenceNumber?: string;
  onReady?: () => void;
}

const StripeForm = ({
                      redirectUrl,
                      reservationId,
                    }: {
  redirectUrl: string;
  reservationId: string;
}) => {
  const stripe = useStripe();
  const elements = useElements();
  const [errorMessage, setErrorMessage] = useState("");
  const [processing, setProcessing] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements) return;

    setProcessing(true);

    try {
      localStorage.setItem("IS_PAYMENT_PROCESSING", "TRUE");
      localStorage.setItem("PAYMENT_RESERVATION_ID", reservationId);
      localStorage.removeItem("PAYMENT_ALREADY_DONE");
    } catch {
      /* ignore */
    }

    await Sentry.startSpan(
      { name: "Stripe: confirmPayment", op: "payment.process" },
      async () => {
        Sentry.addBreadcrumb({
          category: "payment",
          level: "info",
          message: "Stripe: calling confirmPayment",
          data: { redirectUrl },
        });

        const { error } = await stripe.confirmPayment({
          elements,
          confirmParams: { return_url: redirectUrl },
        });

        if (error) {
          const anyErr = error as unknown as {
            message?: string;
            type?: string;
            code?: string;
            decline_code?: string;
            payment_intent?: unknown;
          };

          reportError(error, "[StripeForm] ReservationPayment error", {
            tags: { area: "payment", provider: "stripe" },
            extra: {
              type: anyErr?.type,
              code: anyErr?.code,
              decline_code: anyErr?.decline_code,
            },
          });

          setErrorMessage(anyErr?.message || "An unexpected error occurred");
        }
      }
    );

    setProcessing(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <LinkAuthenticationElement />
      <PaymentElement options={{ layout: "tabs" }} />
      <button
        type="submit"
        disabled={processing || !stripe || !elements}
        className="w-full bg-primary text-white py-2 rounded"
      >
        {processing ? "Processing..." : "Pay now"}
      </button>
      {errorMessage && <div className="text-red-500">{errorMessage}</div>}
    </form>
  );
};

const StripeWidget: React.FC<StripeWidgetProps> = ({
                                                     clientSecret,
                                                     publishableKey,
                                                     redirectUrl,
                                                     reservationId,
                                                     onReady,
                                                   }) => {
  // If you want to avoid re-creating the promise on re-render, hoist this outside the component.
  const stripePromise = loadStripe(publishableKey);
  const options: StripeElementsOptions = {
    clientSecret,
    appearance: { theme: "flat" },
    locale: "auto",
  };

  useEffect(() => {
    onReady?.();
  }, [onReady]);

  return (
    <div className="not-prose bg-white p-4 rounded shadow-md">
      <Elements stripe={stripePromise} options={options}>
        <StripeForm redirectUrl={redirectUrl} reservationId={reservationId} />
      </Elements>
    </div>
  );
};

export default StripeWidget;
