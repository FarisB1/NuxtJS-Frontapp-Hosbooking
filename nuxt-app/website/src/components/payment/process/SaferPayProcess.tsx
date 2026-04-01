import { useEffect } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import * as Sentry from "@sentry/react";
import { postSaferPayToken } from "@/api";
import { reportMessage } from "@/lib";

export default function SaferPayProcess() {
  const { reservationId } = useParams();
  const [searchParams] = useSearchParams();

  useEffect(() => {
    void Sentry.startSpan(
      { name: "SaferPay: process token", op: "payment.process" },
      async () => {
        const token = searchParams.get("id") || undefined;
        const referenceNumber = reservationId || undefined;

        if (!token || !referenceNumber) {
          reportMessage("SaferPay: missing token or referenceNumber", {
            tags: { flow: "payment", provider: "saferpay" },
            extra: {
              hasToken: !!token,
              hasReference: !!referenceNumber,
              query: searchParams.toString(),
            },
          });
          return;
        }

        try {
          localStorage.setItem("IS_PAYMENT_PROCESSING", "TRUE");
        } catch {
          /* ignore storage errors */
        }

        Sentry.addBreadcrumb({
          category: "payment",
          level: "info",
          message: "Posting SaferPay token",
          data: { referenceNumber },
        });

        try {
          await postSaferPayToken({ referenceNumber, token });
        } catch {
          Sentry.addBreadcrumb({
            category: "payment",
            level: "error",
            message: "SaferPay token post failed (handled locally)",
            data: { referenceNumber },
          });
        } finally {
          const url =
            `${window.location.origin}` +
            `/paymentProcess/SAFERPAY/${referenceNumber}` +
            `?token=${encodeURIComponent(token)}`;

          let navigated = false;

          // 1) Try to break out of iframe by navigating the top window
          try {
            const isFramed = !!(window.top && window.top !== window.self);
            if (isFramed) {
              // May throw on some cross-origin setups, hence the try/catch
              window.top!.location.replace(url);
              navigated = true;
            }
          } catch {
            // ignore — we'll try fallbacks
          }

          // 2) Ask parent to navigate top window
          if (!navigated) {
            try {
              window.parent?.postMessage({ type: "NAVIGATE_TOP", url }, "*");
              navigated = true;
            } catch {
              // ignore — continue to last fallback
            }
          }

          // 3) Final fallback — at least navigate this frame
          if (!navigated) {
            window.location.replace(url);
          }
        }
      }
    );
  }, [reservationId, searchParams]);

  return (
    <div className="h-screen flex items-center justify-center">

    </div>
  );
}
