import { MapPin, ExternalLink, Download, KeySquare } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui";
import { CheckInPinsDialog } from "@/components/dialogs";
import type { ReservationDetail } from "@/api";
import { formatFullDate } from "@/lib";

type Props = {
    reservation: ReservationDetail;
    onPrintInvoice: () => void;
    className?: string;
};

export default function ReservationSummary({
                                               reservation,
                                               onPrintInvoice,
                                               className = "",
                                           }: Props) {
    const { t, i18n } = useTranslation();
    const house = reservation.house;
    const res = reservation.reservation;

    const locale = i18n?.language || "en-US";

    const img = house?.image || "";
    const addrLine = [
        house?.contact?.street,
        [house?.contact?.postalCode, house?.contact?.city].filter(Boolean).join(" "),
        house?.contact?.country,
    ]
        .filter(Boolean)
        .join(", ");

    const mapHref =
        house?.contact?.latitude && house?.contact?.longitude
            ? `https://maps.google.com/?q=${house.contact.latitude},${house.contact.longitude}`
            : undefined;

    const checkInFull = res.checkIn ? formatFullDate(res.checkIn, locale) : "—";
    const checkOutFull = res.checkOut ? formatFullDate(res.checkOut, locale) : "—";

    return (
        <div className={`space-y-4 ${className}`}>
            {/* HERO */}
            <div className="overflow-hidden rounded-2xl border border-border shadow-lg">
                <div className="relative h-56 md:h-72">
                    {/* image */}
                    <div
                        className="absolute inset-0 bg-cover bg-center"
                        style={{ backgroundImage: img ? `url(${img})` : undefined }}
                    />
                    {/* stronger overlay for readability */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/40 to-transparent" />

                    {/* content over image */}
                    <div className="absolute inset-0 flex flex-col gap-3 px-4 md:px-6 py-4 md:py-6">
                        {/* top row: booking badge (no copy) */}
                        {res.referenceNumber && (
                            <div className="inline-flex items-center rounded-full bg-white/16 ring-1 ring-white/20 border border-white/20 px-3 py-1 backdrop-blur text-white self-start">
                <span className="text-[11px] tracking-wide uppercase opacity-90">
                  {t("reservation.bookingNumber", "Broj rezervacije")}
                </span>
                                <span className="ml-2 font-mono text-sm font-semibold">
                  {res.referenceNumber}
                </span>
                            </div>
                        )}

                        {/* title + address */}
                        <div className="mt-auto text-white drop-shadow-[0_2px_3px_rgba(0,0,0,0.65)]">
                            <h1 className="text-2xl md:text-4xl font-semibold leading-tight line-clamp-2">
                                {house?.name || "—"}
                            </h1>
                            {addrLine && <p className="text-sm opacity-90">{addrLine}</p>}
                            {!!mapHref && (
                                <a
                                    href={mapHref}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 text-xs mt-1 underline decoration-white/60 hover:opacity-90"
                                >
                                    <MapPin className="w-4 h-4" />
                                    {t("reservation.viewOnMap", "Pogledaj na Google karti")}
                                    <ExternalLink className="w-3.5 h-3.5" />
                                </a>
                            )}
                        </div>
                    </div>
                </div>

                {/* WHITE BAR: dates (left) + actions (right on desktop / full width on mobile) */}
                <div className="p-3 md:p-6">
                    <div className="rounded-lg bg-card/95 backdrop-blur border border-border px-4 md:px-5 py-3.5 shadow-sm">
                        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 md:gap-6">
                            {/* dates */}
                            <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-6">
                                <div>
                                    <p className="text-[11px] uppercase tracking-wide text-muted-foreground">
                                        {t("calendar.checkIn", "Prijava")}
                                    </p>
                                    <p className="text-sm sm:text-base font-semibold whitespace-normal break-words leading-tight">
                                        {checkInFull}
                                    </p>
                                </div>
                                <div className="sm:text-right">
                                    <p className="text-[11px] uppercase tracking-wide text-muted-foreground">
                                        {t("calendar.checkOut", "Odjava")}
                                    </p>
                                    <p className="text-sm sm:text-base font-semibold whitespace-normal break-words leading-tight">
                                        {checkOutFull}
                                    </p>
                                </div>
                            </div>

                            {/* actions */}
                            <div className="w-full md:w-auto flex flex-col sm:flex-row gap-2 md:gap-3">
                                <Button
                                    variant="outline"
                                    className="w-full sm:w-auto min-w-[180px] h-11 rounded-xl"
                                    onClick={onPrintInvoice}
                                >
                                    <Download className="w-4 h-4" />
                                    {t("reservation.invoice", "Dostavnica")}
                                </Button>

                                <CheckInPinsDialog
                                    reservationId={res.id}
                                    trigger={
                                        <Button
                                            variant="outline"
                                            className="w-full sm:w-auto min-w-[180px] h-11 rounded-xl"
                                        >
                                            <KeySquare className="w-4 h-4" />
                                            {t("reservation.checkInPins", "Pinovi za prijavu")}
                                        </Button>
                                    }
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
