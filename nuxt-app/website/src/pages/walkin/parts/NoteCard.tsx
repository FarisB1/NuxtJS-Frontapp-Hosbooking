import { Button, Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui";
import { FileText, Pencil, StickyNote, CheckCircle2, XCircle } from "lucide-react";
import { useTranslation } from "react-i18next";
import { NoteAgreement } from "@/components/reservation";

type Props = {
    collapsed: boolean;
    note: string;
    agreed: boolean;
    showError: boolean;
    onChangeNote: (v: string) => void;
    onChangeAgreed: (v: boolean) => void;
    onSubmit: () => void;
    onEdit: () => void;
    containerRef?: React.Ref<HTMLDivElement>;
};

export default function NoteCard({
                                     collapsed,
                                     note,
                                     agreed,
                                     showError,
                                     onChangeNote,
                                     onChangeAgreed,
                                     onSubmit,
                                     onEdit,
                                     containerRef,
                                 }: Props) {
    const { t } = useTranslation();

    return (
        <div ref={containerRef}>
            <Card className="transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5 will-change-transform">
                <CardHeader className="flex flex-row justify-between items-center space-y-0 p-4 md:p-6">
                    <div className="flex items-center gap-3">
                        <div className="p-2 rounded-full bg-primary/10">
                            <FileText className="w-6 h-6 text-primary" />
                        </div>
                        <div>
                            <CardTitle className="text-lg md:text-xl font-semibold">
                                {t("reservation.billing")} — {t("common.additionalInfo", "Additional Info")}
                            </CardTitle>
                            <CardDescription className="text-sm text-muted-foreground">
                                {t("walkIn.additionalInfoDesc", "Fügen Sie eine Bemerkung oder Anmerkungen zu Ihrer Buchung hinzu.")}
                            </CardDescription>
                        </div>
                    </div>

                    {collapsed && (
                        <Button
                            size="icon"
                            variant="ghost"
                            className="hover:bg-primary/10 transition-colors"
                            onClick={onEdit}
                            aria-label={t("common.edit", "Edit")}
                            title={t("common.edit", "Edit")}
                        >
                            <Pencil className="w-4 h-4" />
                        </Button>
                    )}
                </CardHeader>

                <CardContent className="p-4 md:p-6">
                    {!collapsed ? (
                        <NoteAgreement
                            note={note}
                            onNoteChange={onChangeNote}
                            agreed={agreed}
                            onAgreementChange={onChangeAgreed}
                            onSubmit={onSubmit}
                            error={showError && !agreed ? t("reservation.acceptTermsError") : ""}
                        />
                    ) : (
                        <div className="text-sm space-y-3">
                            {/* Note row */}
                            <div className="flex items-start gap-2">
                                <StickyNote className="mt-0.5 h-4 w-4 text-muted-foreground shrink-0" />
                                <div className="min-w-0">
                                    <div className="text-xs text-muted-foreground">
                                        {t("walkIn.summary.note", "Note")}
                                    </div>
                                    <div
                                        className={`whitespace-pre-wrap break-words ${
                                            note ? "text-foreground" : "italic text-muted-foreground"
                                        }`}
                                    >
                                        {note || t("walkIn.summary.noNote", "No note provided.")}
                                    </div>
                                </div>
                            </div>

                            {/* Terms row */}
                            <div className="flex items-center gap-2">
                                {agreed ? (
                                    <CheckCircle2 className="h-4 w-4 text-green-600" />
                                ) : (
                                    <XCircle className="h-4 w-4 text-destructive" />
                                )}
                                <span
                                    className={`font-medium ${
                                        agreed ? "text-green-700" : "text-destructive"
                                    }`}
                                >
                                  {agreed
                                      ? t("walkIn.summary.termsAccepted", "Terms accepted")
                                      : t("walkIn.summary.termsNotAccepted", "Terms not accepted")}
                                </span>
                            </div>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
