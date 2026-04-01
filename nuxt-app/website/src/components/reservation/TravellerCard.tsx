import { motion } from "framer-motion";
import {Baby, User, Pencil} from "lucide-react";
import { Traveller, ReservationFormConfig } from "@/api";
import { Button } from "@/components/ui";
import { PassportScanDialog } from "@/components/dialogs";
import { useTranslation } from "react-i18next";

interface Props {
  traveller: Traveller;
  formConfig: ReservationFormConfig;
  scanPassport: string;
  onEdit: () => void;
  onPassportUploaded: (updated?: Partial<Traveller>) => void;
}

export default function TravellerCard({
                                        traveller,
                                        scanPassport,
                                        onEdit,
                                        onPassportUploaded,
                                      }: Props) {
  const { t } = useTranslation();

  const isAdult = traveller.type === "1";
  const firstName = traveller.firstName?.trim() || t("common.notProvided", "Not provided");
  const lastName = traveller.lastName?.trim() || "";
  const displayName = `${firstName} ${lastName}`.trim();

  return (
    <motion.div
      className="rounded-xl border border-border/60 bg-card p-3 md:p-4 shadow-sm hover:shadow-md transition"
    >
      <div className="flex flex-wrap items-center gap-3 md:gap-4">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <div className="size-9 md:size-10 rounded-full bg-muted flex items-center justify-center shrink-0">
            {isAdult ? (
              <User className="w-5 h-5 text-muted-foreground" />
            ) : (
              <Baby className="w-5 h-5 text-muted-foreground" />
            )}
          </div>
          <div className="min-w-0">
            <div className="text-sm md:text-base font-semibold truncate">
              {displayName}
            </div>
            <div className="text-[11px] text-muted-foreground">
              {isAdult ? t("traveller.adult") : t("traveller.child")}
            </div>
          </div>
        </div>

        <div className="ml-auto grid grid-cols-1 xs:grid-cols-2 md:inline-flex gap-2 w-full md:w-auto pt-1 md:pt-0">
          {scanPassport === "YES" && (
            <PassportScanDialog
              travellerId={traveller.id}
              onSuccess={onPassportUploaded}
            />
          )}

          <Button
            variant="outline"
            className="flex-1 h-11 text-sm border-primary hover:shadow-xl hover:border-primary/80 hover:bg-primary/10 hover:scale-[1.05] transition-all duration-200 animate-glow font-semibold rounded-lg group flex items-center justify-center gap-1"
            onClick={onEdit}
          >
            <Pencil className="w-4 h-4 transition-transform group-hover:rotate-3" />
            {t("common.edit")}
          </Button>

        </div>
      </div>
    </motion.div>
  );
}
