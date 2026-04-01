import { Checkbox, Label, Textarea, Button } from "@/components/ui";
import { useTranslation } from "react-i18next";
import { useDomain } from "@/hooks";

interface Props {
    note: string;
    onNoteChange: (val: string) => void;
    agreed: boolean;
    onAgreementChange: (val: boolean) => void;
    error?: string;
    onSubmit?: () => void;
}

export default function NoteAgreement({
                                         note,
                                         onNoteChange,
                                         agreed,
                                         onAgreementChange,
                                         error,
                                         onSubmit,
                                     }: Props) {
    const { t } = useTranslation();
    const { domain } = useDomain();
    const agbLink = domain?.agbLink || "https://www.google.com";

    return (
        <div className="space-y-4">
            <div>
                <Label htmlFor="reservation-note" className="block text-sm font-medium mb-1">
                    {t("walkIn.noteLabel", "Bemerkung")}
                </Label>
                <Textarea
                    id="reservation-note"
                    placeholder={t("walkIn.notePlaceholder", "Fügen Sie eine Bemerkung zu Ihrer Buchung hinzu")}
                    value={note}
                    onChange={(e) => onNoteChange(e.target.value)}
                    className="h-24 resize-none"
                />
            </div>

            {/* Terms */}
            <div
                role="checkbox"
                aria-checked={agreed}
                tabIndex={0}
                className="flex items-start gap-2 cursor-pointer select-none"
                onClick={() => onAgreementChange(!agreed)}
                onKeyDown={(e) => {
                    if (e.key === " " || e.key === "Enter") {
                        e.preventDefault();
                        onAgreementChange(!agreed);
                    }
                }}
            >
                <Checkbox
                    id="terms"
                    checked={agreed}
                    onCheckedChange={(val) => onAgreementChange(!!val)}
                    className="mt-1 pointer-events-none"
                />

                <span className="text-sm leading-snug">
                    {t("walkIn.acceptTermsPrefix", "Ich akzeptiere die")}&nbsp;
                                    <a
                                        href={agbLink}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-primary underline font-semibold hover:text-primary/80"
                                        onClick={(e) => e.stopPropagation()}
                                        onKeyDown={(e) => e.stopPropagation()}
                                    >
                      {t("walkIn.titles.agb", "Allgemeinen Geschäftsbedingungen")}
                    </a>
                  </span>
            </div>

            {error && <p className="text-sm text-red-500">{error}</p>}

            {onSubmit && (
                <div className="pt-2">
                    <Button
                        className="w-full h-12 sm:h-14 text-base sm:text-lg font-semibold rounded-lg shadow-md hover:shadow-lg"
                        onClick={onSubmit}
                    >
                        {t("common.continue", "Weiter machen")}
                    </Button>
                </div>
            )}
        </div>
    );
}
