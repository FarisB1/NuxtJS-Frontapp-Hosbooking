import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { cn } from "@/lib";
import { ROUTES } from "@/config";

const STORAGE_KEY = "cookie.acceptedAt";

export default function CookieBanner() {
  const { t } = useTranslation();
  const [show, setShow] = useState(false);
  const btnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    try {
      const accepted = localStorage.getItem(STORAGE_KEY);
      if (!accepted) setShow(true);
    } catch {
      setShow(true);
    }
  }, []);

  useEffect(() => {
    if (show) setTimeout(() => btnRef.current?.focus(), 0);
  }, [show]);

  const accept = () => {
    try {
      localStorage.setItem(STORAGE_KEY, String(Date.now()));
    } catch {
      /* ignore storage errors */
    }
    setShow(false);
  };

  if (!show) return null;

  const node = (
    <div
      className={cn(
        "fixed bottom-0 left-0 right-0 z-[9999] mb-10",
        "p-2 md:p-0"
      )}
      style={{ paddingBottom: "calc(env(safe-area-inset-bottom, 0px))" }}
      aria-live="polite"
    >
      <div
        role="region"
        aria-label={t("cookie.title")}
        className={cn(
          "pointer-events-auto w-full max-w-[560px] mx-auto",
          "rounded-2xl border shadow-[0_20px_40px_-20px_rgba(0,0,0,.35)]",
          "bg-[color:var(--card)]/95 text-[color:var(--card-foreground)]",
          "border-[color:var(--border)] backdrop-blur-sm"
        )}
      >
        <div className="px-4 py-3 sm:px-5 sm:py-4">
          <p className="text-[13px] sm:text-sm leading-relaxed text-muted-foreground">
            {t("cookie.message")}{" "}
            <Link
              to={ROUTES.impressum ?? "/impressum"}
              className="font-medium underline underline-offset-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
            >
              {t("cookie.moreInfo")}
            </Link>
            .
          </p>

          <div className="mt-3 sm:mt-4 flex items-center justify-end">
            <button
              ref={btnRef}
              type="button"
              onClick={accept}
              className={cn(
                "inline-flex h-9 px-4 items-center justify-center rounded-full",
                "text-sm font-semibold bg-primary text-primary-foreground",
                "shadow-sm ring-1 ring-primary/20",
                "transition-transform hover:-translate-y-[1px] active:translate-y-0"
              )}
              aria-label={t("cookie.accept")}
            >
              {t("cookie.accept")}
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return createPortal(node, document.body);
}
