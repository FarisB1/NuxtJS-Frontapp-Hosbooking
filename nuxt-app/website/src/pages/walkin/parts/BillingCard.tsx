import {
    Button,
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui";
import { FileText, Pencil, User2, Phone, Mail } from "lucide-react";
import { useTranslation } from "react-i18next";
import { CustomerForm } from "@/components/forms";
import type { CustomerData } from "@/components/forms/CustomerForm";

type Props = {
    collapsed: boolean;
    summary: { name?: string; phone?: string; email?: string };
    initial?: CustomerData;
    errorField?: string;
    errorMessage?: string;
    loading?: boolean;
    formRef: React.RefObject<CustomerData | null>;
    onEdit: () => void;
    onContinue: (data: CustomerData) => void;
};

export default function BillingCard({
                                        collapsed,
                                        summary,
                                        initial,
                                        errorField,
                                        errorMessage,
                                        loading,
                                        formRef,
                                        onEdit,
                                        onContinue,
                                    }: Props) {
    const { t } = useTranslation();
    const notProvided = t("common.notProvided", "Not provided");

    return (
        <Card className="transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5 will-change-transform">
            <CardHeader className="flex flex-row justify-between items-center space-y-0 p-4 md:p-6">
                <div className="flex items-center gap-3">
                    <div className="p-2 rounded-full bg-primary/10">
                        <FileText className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                        <CardTitle className="text-lg md:text-xl font-semibold">
                            {t("reservation.billing")}
                        </CardTitle>
                        <CardDescription className="text-sm text-muted-foreground">
                            {t("reservation.billingDescription")}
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
                    <>
                        <CustomerForm
                            initialData={initial}
                            errorField={errorField}
                            errorMessage={errorMessage}
                            formRef={formRef}
                        />

                        <div className="flex-shrink-0 mt-5">
                            <Button
                                className="w-full h-12 sm:h-14 text-base sm:text-lg font-semibold rounded-lg shadow-md hover:shadow-lg"
                                disabled={!!loading}
                                aria-busy={!!loading}
                                onClick={() => {
                                    if (formRef.current) onContinue(formRef.current);
                                }}
                            >
                                {t("common.continue")}
                            </Button>
                        </div>
                    </>
                ) : (
                    <div className="text-sm space-y-3">
                        <SummaryRow
                            icon={<User2 className="h-4 w-4 text-muted-foreground" />}
                            label={t("walkIn.summary.name", "Name")}
                            value={summary.name || notProvided}
                            muted={!summary.name}
                        />
                        <SummaryRow
                            icon={<Phone className="h-4 w-4 text-muted-foreground" />}
                            label={t("billing.phone")}
                            value={summary.phone || notProvided}
                            muted={!summary.phone}
                        />
                        <SummaryRow
                            icon={<Mail className="h-4 w-4 text-muted-foreground" />}
                            label={t("billing.email")}
                            value={summary.email || notProvided}
                            muted={!summary.email}
                        />
                    </div>
                )}
            </CardContent>
        </Card>
    );
}

/** Compact info row for collapsed summary */
function SummaryRow({
                        icon,
                        label,
                        value,
                        muted = false,
                    }: {
    icon: React.ReactNode;
    label: string;
    value: string;
    muted?: boolean;
}) {
    return (
        <div className="flex items-start gap-3">
            <div className="mt-0.5">{icon}</div>
            <div className="min-w-0">
                <div className="text-xs text-muted-foreground">{label}</div>
                <div
                    className={`truncate ${
                        muted ? "text-muted-foreground italic" : "text-foreground font-medium"
                    }`}
                    title={value}
                >
                    {value}
                </div>
            </div>
        </div>
    );
}
