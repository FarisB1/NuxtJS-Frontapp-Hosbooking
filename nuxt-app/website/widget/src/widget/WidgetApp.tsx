import { MemoryRouter } from "react-router-dom";
import { I18nextProvider } from "react-i18next";
import i18n from "@/i18n";
import { CartProvider, CurrencyProvider, DomainProvider } from "@/contexts";
import type { SearchParams } from "@/types";
import { InnerApp } from "@/widget";
import { Toaster } from "sonner";

export type WidgetAppProps = {
    houseId: string;
    domain: string;
    search: SearchParams;
    lang?: string;
    shadowRoot?: ShadowRoot;
};

export function WidgetApp({ houseId, domain, search, lang = "hr", shadowRoot }: WidgetAppProps) {
    localStorage.setItem("domain", domain);
    i18n.changeLanguage(lang);

    return (
        <MemoryRouter>
            <I18nextProvider i18n={i18n}>
                <DomainProvider>
                    <CurrencyProvider>
                        <CartProvider>
                            <>
                                <Toaster
                                    position="top-center"
                                    theme="light"
                                    appendTo={shadowRoot}
                                />
                                <InnerApp houseId={houseId} searchParams={search} />
                            </>
                        </CartProvider>
                    </CurrencyProvider>
                </DomainProvider>
            </I18nextProvider>
        </MemoryRouter>
    );
}
