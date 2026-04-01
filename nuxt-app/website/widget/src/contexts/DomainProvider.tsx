import { useState, type ReactNode } from "react";
import { DomainContext, type DomainData } from "./DomainContext";

export const DomainProvider = ({ children }: { children: ReactNode }) => {
    const [domain, setDomain] = useState<DomainData | null>(null);

    return (
        <DomainContext.Provider value={{ domain, setDomain }}>
            {children}
        </DomainContext.Provider>
    );
};
