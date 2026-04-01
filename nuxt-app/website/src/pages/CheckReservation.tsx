import { usePageTitle } from "@/hooks";
import { useTranslation } from "react-i18next";
import ReservationSearch from "@/components/home/ReservationSearch";

export default function CheckReservation() {
    const { t } = useTranslation();

    usePageTitle("pageTitle.checkReservation", {}, t("findReservation.title"));

    return (
        // Page owns the height; footer stays at the bottom
        <div className="relative flex flex-col min-h-[60svh]">
            {/* soft background (optional, no extra height) */}
            <div
                aria-hidden
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(60rem_30rem_at_50%_-10rem,rgba(59,130,246,0.08),transparent)]"
            />

            {/* Center the content in the available space */}
            <main className="relative flex-1 grid place-items-center px-4">
                <div className="w-full max-w-2xl mx-auto">
                    <div className="text-center mb-6 sm:mb-8">
                        <h1 className="text-3xl sm:text-5xl font-bold tracking-tight">
                            {t("findReservation.title")}
                        </h1>
                        <p className="mt-2 text-sm sm:text-base text-muted-foreground">
                            {t("findReservation.subheading")}
                        </p>
                    </div>

                    {/* Use embedded variant so we don't add another 100svh */}
                    <ReservationSearch
                        mode="embedded"
                        size="lg"
                        autoFocus
                        showHelper
                        className="mx-auto"
                    />
                </div>
            </main>
        </div>
    );
}
