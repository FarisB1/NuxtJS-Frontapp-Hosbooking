import { Alert, AlertDescription } from "@/components/ui";
import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui";
import { useTranslation, Trans } from "react-i18next";
import { formatDateTimeLong } from "@/lib";
import { useDomain } from "@/hooks";
import { useState, useEffect } from "react";

interface OfferReminderAlertProps {
    offerEndDate?: string;
    onConfirmBooking?: () => void;
}

export default function OfferReminder({
                                          offerEndDate,
                                          onConfirmBooking,
                                      }: OfferReminderAlertProps) {
    const { t, i18n } = useTranslation();
    const { domain } = useDomain();
    const [expanded, setExpanded] = useState(false);
    const [isMobile, setIsMobile] = useState(false);

    useEffect(() => {
        const checkMobile = () => {
            setIsMobile(window.innerWidth < 640);
        };
        checkMobile();
        window.addEventListener("resize", checkMobile);
        return () => window.removeEventListener("resize", checkMobile);
    }, []);

    if (!offerEndDate) return null;

    const showButton =
        onConfirmBooking && String(domain?.customerCanConfirmOffer) === "1";

    return (
        <Alert
            variant="warning"
            className="mb-4 rounded-xl px-4 py-3 sm:px-5 sm:py-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
        >
            <div className="flex items-start gap-3 text-sm sm:text-base w-full">
                <AlertTriangle className="w-5 h-5 mt-0.5 text-amber-500 dark:text-amber-400 shrink-0" />

                <div className="flex flex-col flex-1">
                    <AlertDescription
                        className={
                            isMobile && !expanded
                                ? "line-clamp-2"
                                : "line-clamp-none"
                        }
                    >
                        <Trans
                            i18nKey="walkIn.confirmationReminder"
                            values={{
                                date: formatDateTimeLong(offerEndDate, i18n.language),
                            }}
                            components={{
                                strong: <strong className="font-semibold" />,
                            }}
                        />
                    </AlertDescription>

                    {isMobile && (
                        <button
                            onClick={() => setExpanded((prev) => !prev)}
                            className="self-start text-xs font-medium underline text-muted-foreground hover:text-primary mt-1"
                        >
                            {expanded
                                ? t("common.showLess", "Show less")
                                : t("common.showMore", "Show more")}
                        </button>
                    )}
                </div>
            </div>

            {showButton && (
                <div className="w-full sm:w-auto">
                    <Button
                        onClick={onConfirmBooking}
                        className="w-full sm:w-auto px-4 py-2 text-sm font-medium bg-amber-500 hover:bg-amber-600 text-white rounded-full shadow"
                    >
                        {t("walkIn.confirmBooking", "Confirm Booking")}
                    </Button>
                </div>
            )}
        </Alert>
    );
}
