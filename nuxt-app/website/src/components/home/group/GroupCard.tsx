import { Badge, Button, Card, Alert, AlertTitle, AlertDescription } from "@/components/ui";
import { CalendarDays, Info } from "lucide-react";
import { format } from "date-fns";
import { Trans, useTranslation } from "react-i18next";
import { motion } from "framer-motion";

const FALLBACK_IMAGE = "https://www.europejazz.net/sites/default/files/styles/ejn_contain_cover/public/31_Asitz_KeosQuintet_MichaelGei%C3%9Fler.jpg?itok=HGhIyLMM";

type Props = {
    group: {
        name: string;
        discount?: string;
        expiry: string;
        link: string;
        isDateFixed?: boolean;
    };
    checkInDate: string;
    checkOutDate: string;
};

export default function GroupCard({ group, checkInDate, checkOutDate }: Props) {
    const { t } = useTranslation();
    const hasDiscount = parseFloat(group?.discount || "0") > 0;

    return (
        <Card className="overflow-hidden rounded-3xl border border-border shadow-md hover:shadow-lg transition-shadow bg-background">
            <div className="flex flex-col sm:flex-row">
                {/* Left image */}
                <div className="w-full sm:w-[320px] aspect-[3/2] sm:aspect-auto shrink-0">
                    <img
                        src={FALLBACK_IMAGE}
                        alt="Group Offer"
                        onError={(e) => ((e.target as HTMLImageElement).src = FALLBACK_IMAGE)}
                        className="w-full h-full object-cover sm:rounded-l-3xl"
                        loading="lazy"
                    />
                </div>

                {/* Right content */}
                <div className="flex-1 p-5 sm:p-8 flex flex-col justify-between gap-6">
                    <div className="space-y-4">
                        {/* Title + badge */}
                        <div className="flex items-center justify-between flex-wrap gap-2">
                            <h2 className="text-lg sm:text-2xl font-semibold text-balance">
                                {group.name}
                            </h2>
                            {hasDiscount && (
                                <Badge className="bg-destructive text-white text-xs sm:text-sm px-3 py-1 font-bold animate-pulse rounded-full shadow">
                                    % {group.discount}
                                </Badge>
                            )}
                        </div>

                        {/* Dates */}
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <CalendarDays className="w-4 h-4" />
                            <span>
                                {format(new Date(checkInDate), "dd.MM.yyyy")} –{" "}
                                                    {format(new Date(checkOutDate), "dd.MM.yyyy")}
                              </span>
                        </div>

                        {group.isDateFixed && (
                            <Badge
                                variant="outline"
                                className="text-xs font-medium rounded-full px-2 py-0.5"
                            >
                                {t("group.fixedDates")}
                            </Badge>
                        )}

                        {/* Info alert */}
                        <Alert className="relative border-l-4 border-[color:var(--primary)] pl-4 sm:pl-6 bg-[color:var(--popover)] text-[color:var(--popover-foreground)] border border-[color:var(--border)]">
                            <Info className="h-4 w-4" />
                            <AlertTitle className="text-sm font-semibold">
                                {t("group.exclusiveTitle")}
                            </AlertTitle>
                            <AlertDescription className="text-sm leading-snug">
                                <Trans
                                    i18nKey="group.exclusiveText"
                                    values={{ expiry: format(new Date(group.expiry), "dd.MM.yyyy") }}
                                    components={{ 1: <strong /> }}
                                />
                            </AlertDescription>
                        </Alert>
                    </div>

                    {/* CTA Button */}
                    <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.97 }}>
                        <Button
                            asChild
                            className="w-full sm:w-auto h-[48px] sm:h-[56px] px-6 rounded-full font-semibold text-sm sm:text-base shadow-md hover:shadow-lg transition-all bg-[color:var(--primary)] text-[color:var(--primary-foreground)]"
                        >
                            <a href={`/${group.link}`}>
                                {t("group.cta") || "View Special Group Offer"}
                            </a>
                        </Button>
                    </motion.div>
                </div>
            </div>
        </Card>
    );
}
