import { createContext } from "react";

export type CurrencyContextType = {
    currency: string;
    format: (amount: number, localeOverride?: string) => string;
};

export const CurrencyContext = createContext<CurrencyContextType | undefined>(undefined);
