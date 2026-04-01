import { useContext } from "react";
import { DomainContext, DomainContextType } from "@/contexts";

export function useDomain(): DomainContextType {
    const ctx = useContext(DomainContext);
    if (!ctx) throw new Error("useDomain must be used within a DomainProvider");
    return ctx;
}
