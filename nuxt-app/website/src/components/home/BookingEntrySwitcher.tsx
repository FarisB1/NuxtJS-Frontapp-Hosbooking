import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CalendarDays, Ticket } from "lucide-react";
import { cn } from "@/lib";
import { CalendarSearchForm } from "@/components/calendar";
import { ReservationSearch } from "@/components/home";
import { useTranslation } from "react-i18next";

type TabKey = "want" | "have";

export default function BookingEntrySwitcher({ emphasis = false }: { emphasis?: boolean }) {
    const [active, setActive] = React.useState<TabKey>("want");
    const { t, i18n } = useTranslation();

    const labels = {
        wantFull: t("bookingSwitcher.tabWant", "Želim rezervisati"),
        wantShort: t("bookingSwitcher.tabWantShort", "Rezervirati"),
        haveFull: t("bookingSwitcher.tabHave", "Imam rezervaciju"),
        haveShort: t("bookingSwitcher.tabHaveShort", "Rezervacija"),
        titleHave: t("bookingSwitcher.titleHave", "Upravljajte svojom rezervacijom"),
        titleWant: t("bookingSwitcher.titleWant", "Započnite svoju rezervaciju"),
        subHave: t("bookingSwitcher.subtitleHave", "Pronađite i uredite postojeću rezervaciju."),
        subWant: t("bookingSwitcher.subtitleWant", "Planirajte boravak – provjerite dostupnost i odmah rezervirajte."),
    };

    return (
        <section className={cn("w-full", emphasis ? "" : "px-4")}>
            {!emphasis && (
                <div className="text-center mb-6 md:mb-10">
                    <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold">
                        {active === "have" ? labels.titleHave : labels.titleWant}
                    </h1>
                    <p className="mt-3 text-base sm:text-lg md:text-xl text-[color:var(--muted-foreground)]">
                        {active === "have" ? labels.subHave : labels.subWant}
                    </p>
                </div>
            )}

            {/* Segmented control (theme-aware) */}
            <div
                className={cn(
                    "mx-auto w-full max-w-[900px] rounded-full p-1.5 shadow-lg flex gap-1",
                    "backdrop-blur supports-[backdrop-filter]:bg-background/70",
                    "bg-background/90 dark:bg-background/70",
                    // was: ring-[color:var(--border)]
                    "ring-1 ring-[color:var(--primary)]/15"
                )}
                role="tablist"
                aria-label={i18n.t("bookingSwitcher.arialabel", "Prekidač rezervacije")}
            >
                <TabButton
                    icon={CalendarDays}
                    fullLabel={labels.wantFull}
                    shortLabel={labels.wantShort}
                    isActive={active === "want"}
                    onClick={() => setActive("want")}
                    ariaControls="panel-want"
                />
                <TabButton
                    icon={Ticket}
                    fullLabel={labels.haveFull}
                    shortLabel={labels.haveShort}
                    isActive={active === "have"}
                    onClick={() => setActive("have")}
                    ariaControls="panel-have"
                />
            </div>

            {/* Panels */}
            <div className="mt-6 sm:mt-8">
              <div className="relative mx-auto max-w-[950px] min-h-[200px]">
                <AnimatePresence mode="wait">
                  {active === "have" ? (
                    <motion.div
                      key="have"
                      id="panel-have"
                      role="tabpanel"
                      aria-labelledby="tab-have"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.22 }}
                      className="absolute inset-0"
                    >
                      <ReservationSearch mode="embedded" size="md" />
                    </motion.div>
                  ) : (
                    <motion.div
                      key="want"
                      id="panel-want"
                      role="tabpanel"
                      aria-labelledby="tab-want"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.22 }}
                      className="inset-0"
                    >
                      <CalendarSearchForm mode="availability" />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
        </section>
    );
}

interface TabButtonProps {
    icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
    fullLabel: string;
    shortLabel: string;
    isActive: boolean;
    onClick: () => void;
    ariaControls: string;
}

function TabButton({
                       icon: Icon,
                       fullLabel,
                       shortLabel,
                       isActive,
                       onClick,
                       ariaControls,
                   }: TabButtonProps) {
    return (
        <button
            role="tab"
            aria-selected={isActive}
            aria-controls={ariaControls}
            onClick={onClick}
            title={fullLabel}
            className={cn(
                "group relative flex-1 min-w-0 h-12 sm:h-14 px-4 rounded-full",
                "flex items-center justify-center gap-2 font-semibold leading-none",
                "text-sm sm:text-base truncate transition-all",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--primary)]/40",
                isActive
                    ? [
                        // ACTIVE = filled with theme primary
                        "text-[color:var(--primary-foreground)]",
                        "shadow",
                    ].join(" ")
                    : [
                        // INACTIVE = subtle surface + tint ring on hover
                        "bg-transparent text-[color:var(--foreground)]/70",
                        "hover:text-[color:var(--foreground)]",
                        "hover:bg-[color:var(--surface-3)]",
                        "ring-1 ring-transparent hover:ring-[color:var(--primary)]/20",
                    ].join(" ")
            )}
        >
            {/* Animated fill uses PRIMARY instead of foreground */}
            {isActive && (
                <motion.span
                    layoutId="switcher-pill"
                    className="absolute inset-0 rounded-full bg-[color:var(--primary)]"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                />
            )}

            <span className="relative z-10 flex items-center gap-2 truncate">
        <Icon
            className={cn(
                "w-5 h-5 shrink-0",
                isActive
                    ? "opacity-95"
                    : "opacity-70 group-hover:opacity-90 transition-opacity"
            )}
        />
        <span className="sm:hidden truncate">{shortLabel}</span>
        <span className="hidden sm:inline truncate">{fullLabel}</span>
      </span>
        </button>
    );
}
