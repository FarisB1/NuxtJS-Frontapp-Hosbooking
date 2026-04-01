import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { buttonVariants } from "@/components/ui";
import { JSX } from "react";
import { usePageTitle } from "@/hooks";

export default function NotMatch(): JSX.Element {
  const { t } = useTranslation();
  usePageTitle("pageTitle.notFound");

  return (
    <main className="px-4 py-12">
      <div className="min-h-[70svh] grid place-items-center">
        <section className="w-full max-w-2xl text-center space-y-4">
          <h2 className="text-7xl sm:text-8xl font-bold text-primary">404</h2>
          <h1 className="text-2xl sm:text-3xl font-semibold">
            {t("notFound.title", "Oops! Page not found")}
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground">
            {t("notFound.description", "We are sorry, but the page you requested was not found.")}
          </p>

          <Link
            to="/"
            className={buttonVariants({ className: "mt-4 h-11 rounded-xl w-full sm:w-auto" })}
          >
            {t("notFound.backHome", "Back to Home")}
          </Link>
        </section>
      </div>
    </main>
  );
}
