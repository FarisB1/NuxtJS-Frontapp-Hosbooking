import { useContext } from "react";
import { CurrencyContext, type CurrencyContextType } from "@/contexts";

export function useCurrency(): CurrencyContextType {
    const ctx = useContext(CurrencyContext);
    if (!ctx) throw new Error("useCurrency must be used within a CurrencyProvider");
    return ctx;
}
