import { Alert, AlertDescription } from "@/components/ui";
import { AlertTriangle } from "lucide-react";
import { formatDateTimeLong } from "@/lib/utils";
import { Trans, useTranslation } from "react-i18next";

export default function OfferReminder({ date }: { date?: string | null }) {
    const { i18n } = useTranslation();
    if (!date) return null;

    return (
        <Alert variant="warning" className="mb-6 border border-yellow-500/60 bg-yellow-50 text-yellow-900">
            <AlertTriangle className="h-5 w-5 mt-1 text-yellow-600 shrink-0" />
            <AlertDescription className="text-sm leading-relaxed">
                <Trans
                    i18nKey="walkIn.confirmationReminder"
                    values={{ date: formatDateTimeLong(date, i18n.language) }}
                    components={{ strong: <strong className="font-semibold" /> }}
                />
            </AlertDescription>
        </Alert>
    );
}
