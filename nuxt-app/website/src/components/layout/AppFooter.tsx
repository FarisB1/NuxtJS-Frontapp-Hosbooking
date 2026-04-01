import {
  Mail, Phone, MapPin, ScrollText, FileText,
} from "lucide-react";
import { appConfig } from "@/config";
import { useTranslation } from "react-i18next";
import { useDomain } from "@/hooks";
import * as React from "react";
import { cn } from "@/lib";

function InfoRow({
                   icon: Icon,
                   children,
                   href,
                   ariaLabel,
                 }: {
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  children: React.ReactNode;
  href?: string;
  ariaLabel?: string;
}) {
  const content = (
    <span className="self-center text-[13px] md:text-sm leading-6 break-words">
      {children}
    </span>
  );

  return (
    <li className="flex items-center gap-3 md:gap-4">
      <span
        className={cn(
          "flex shrink-0 items-center justify-center rounded-xl",
          "w-8 h-8 md:w-9 md:h-9",
          "bg-surface-3 ring-1 ring-border/60 text-foreground/80"
        )}
        aria-hidden
      >
        <Icon className="w-5 h-5" />
      </span>

      {href ? (
        <a
          href={href}
          aria-label={ariaLabel}
          className="hover:underline underline-offset-2 self-center"
          rel="noreferrer"
          target={href.startsWith("http") ? "_blank" : undefined}
        >
          {content}
        </a>
      ) : (
        content
      )}
    </li>
  );
}

export function AppFooter() {
  const { domain } = useDomain();
  const { t } = useTranslation();
  if (!domain) return null;

  const {
    contactNumber,
    reservationMail,
    address,
    companyName,
    agbLink,
    impressumLink,
  } = domain;

  // Use companyName (fallback to "Hos Booking demo") for the strip label
  const brandLabel = companyName?.trim() || "Hos Booking demo";

  return (
    <footer
      className={cn(
        "w-full border-t border-border/70 text-muted-foreground",
        "bg-surface-2 bg-top-gradient"
      )}
    >
      <div className="max-w-screen-xl mx-auto px-4 py-10 sm:px-6 md:px-8">
        {/* Top: brand strip (no titles, just the company name) */}
        <div className="mb-8 flex items-center gap-3">
          <span className="text-sm font-medium text-foreground/80">
            <span
              aria-hidden
              className="inline-block w-8 h-1 rounded-full mr-2 align-middle"
              style={{ background: "var(--color-tint)" }}
            />
            {brandLabel}
          </span>
        </div>

        {/* Three-column contact grid (Phone / Email / Location) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-y-6 gap-x-12">
          <ul className="space-y-3">
            <InfoRow
              icon={Phone}
              href={contactNumber ? `tel:${contactNumber.replace(/\s+/g, "")}` : undefined}
              ariaLabel={t("footer.contactTitle")}
            >
              {contactNumber}
            </InfoRow>
          </ul>

          <ul className="space-y-3">
            <InfoRow
              icon={Mail}
              href={reservationMail ? `mailto:${reservationMail}` : undefined}
              ariaLabel="Email"
            >
              {reservationMail}
            </InfoRow>
          </ul>

          <ul className="space-y-3">
            <InfoRow
              icon={MapPin}
              href={
                address ? `https://maps.google.com/?q=${encodeURIComponent(address)}` : undefined
              }
              ariaLabel="Open address on map"
            >
              {address}
            </InfoRow>
          </ul>
        </div>

        {/* Divider */}
        <div className="my-8 border-t border-border" />

        {/* Bottom row (AGB / Impressum + Powered by) */}
        <div className="grid gap-4 sm:grid-cols-2 items-center">
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-6">
            {agbLink && (
              <a
                href={agbLink}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 hover:underline"
              >
                <ScrollText className="w-4 h-4" />
                {t("footer.agb")}
              </a>
            )}
            {impressumLink && (
              <a
                href={impressumLink}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 hover:underline"
              >
                <FileText className="w-4 h-4" />
                {t("footer.impressum")}
              </a>
            )}
          </div>

          <p className="text-xs text-center sm:text-right">
            {t("footer.poweredBy")}{" "}
            <a
              href={appConfig.author.url}
              target="_blank"
              rel="noreferrer"
              className="font-medium underline underline-offset-4 hover:text-primary"
            >
              {appConfig.author.name}
            </a>
            .
          </p>
        </div>
      </div>
    </footer>
  );
}
