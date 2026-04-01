import { CalendarCheck2 } from "lucide-react";
import { Card } from "@/components/ui";
import { formatFullDate } from "@/lib";
import type { ReservationFormConfig, ReservationRoom, Traveller } from "@/api";
import TravellerCard from "./TravellerCard";
import { useTranslation } from "react-i18next";

interface Props {
  room: ReservationRoom;
  travellers: Traveller[];
  formConfig: ReservationFormConfig;
  checkIn: string;
  checkOut: string;
  onEdit: (traveller: Traveller) => void;
  onPassportUploaded: (updated?: Partial<Traveller>) => void;
  variant?: "plain" | "card";
}

export default function RoomCard({
                                   room,
                                   travellers,
                                   formConfig,
                                   checkIn,
                                   checkOut,
                                   onEdit,
                                   onPassportUploaded,
                                   variant = "plain",
                                 }: Props) {
  const { t } = useTranslation();

  const adults = travellers.filter((t) => t.type === "1").length;
  const kids = travellers.filter((t) => t.type === "2").length;

  const adultsLabel = adults === 1 ? t("traveller.adult") : t("calendar.adults");
  const kidsLabel = kids === 1 ? t("traveller.child") : t("calendar.children");

  const Wrapper = ({ children }: { children: React.ReactNode }) =>
    variant === "card" ? (
      <Card className="border border-border/60 shadow-sm rounded-2xl p-4 md:p-5 bg-card">
        {children}
      </Card>
    ) : (
      <div>{children}</div>
    );

  return (
    <Wrapper>
      {/* HEADER */}
      {variant === "card" && (
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4 md:mb-5">
          <div className="flex items-center gap-2 text-lg sm:text-xl font-semibold text-foreground">
            {room.category}
          </div>

          <div className="flex flex-wrap gap-2 text-xs sm:text-sm">
              <span className="px-2.5 py-1 rounded-full bg-muted/50 border border-border/60 text-muted-foreground flex items-center gap-1">
                <CalendarCheck2 className="w-3.5 h-3.5" />
                {formatFullDate(checkIn)} – {formatFullDate(checkOut)}
              </span>
            <span className="px-2.5 py-1 rounded-full bg-muted/50 border border-border/60 text-muted-foreground flex items-center gap-1">
            {adults} {adultsLabel}
      </span>

            {kids > 0 && (
              <span className="px-2.5 py-1 rounded-full bg-muted/50 border border-border/60 text-muted-foreground flex items-center gap-1">
          {kids} {kidsLabel}
        </span>
            )}
          </div>
        </div>
      )}

      {/* TRAVELLERS */}
      <div className="space-y-4">
        {travellers.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border/60 px-4 py-6 text-center text-sm text-muted-foreground">
            {t("noTravellersAssigned")}
          </div>
        ) : (
          travellers.map((trav) => (
            <TravellerCard
              key={trav.id}
              traveller={trav}
              formConfig={formConfig}
              scanPassport={formConfig.scanPassport}
              onEdit={() => onEdit(trav)}
              onPassportUploaded={onPassportUploaded}
            />
          ))
        )}
      </div>
    </Wrapper>
  );
}
