import {type ReactNode, useMemo } from "react";
import { formatPrice } from "@/lib";
import { useTranslation } from "react-i18next";
import { CurrencyContext } from "./CurrencyContext";
import {useDomain} from "@/hooks";

export const CurrencyProvider = ({ children }: { children: ReactNode }) => {
  const { domain } = useDomain();
  const { i18n } = useTranslation();

  const currency = domain?.currency || "EUR";
  const defaultLocale = i18n.language || "en-US";

  const format = useMemo(
      () => (amount: number, localeOverride?: string) =>
          formatPrice(amount, localeOverride || defaultLocale, currency),
      [currency, defaultLocale]
  );

  return (
      <CurrencyContext.Provider value={{ currency, format }}>
        {children}
      </CurrencyContext.Provider>
  );
};
