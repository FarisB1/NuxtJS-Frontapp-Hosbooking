import { ThemeProvider, DomainProvider, CartProvider, CurrencyProvider } from '@/contexts';
import * as React from "react";

export function AppProviders({ children }: { children: React.ReactNode }) {
    return (
        <ThemeProvider>
            <DomainProvider>
                <CurrencyProvider>
                    <CartProvider>
                        {children}
                    </CartProvider>
                </CurrencyProvider>
            </DomainProvider>
        </ThemeProvider>
    );
}
