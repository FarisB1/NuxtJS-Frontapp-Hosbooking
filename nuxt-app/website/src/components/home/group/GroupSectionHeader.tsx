import { Users } from "lucide-react";
import { Badge } from "@/components/ui";
import { useTranslation } from "react-i18next";

export default function GroupSectionHeader() {
    const { t } = useTranslation();

    return (
        <div className="px-4 sm:px-6 pt-6 sm:pt-10 pb-4 border-b border-border">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                {/* Left: Icon + title */}
                <div className="flex items-start sm:items-center gap-3 sm:gap-4">
                    <div className="p-2 sm:p-2.5 bg-primary/10 text-primary rounded-xl">
                        <Users className="w-5 h-5 sm:w-6 sm:h-6" />
                    </div>
                    <div>
                        <h2 className="text-xl sm:text-2xl font-bold text-foreground leading-tight">
                            {t("group.offerTitle") || "Upcoming Group Offer"}
                        </h2>
                        <p className="text-sm text-muted-foreground mt-1">
                            {t("group.offerSubtitle") ||
                                "Book your group stay with an exclusive deal"}
                        </p>
                    </div>
                </div>

                {/* Right: "New Deal" badge */}
                <Badge className="bg-destructive text-white font-semibold text-xs sm:text-sm px-3 py-1.5 rounded-full shadow-md">
                    {t("group.newBadge") || "New Deal"}
                </Badge>
            </div>
        </div>
    );
}
