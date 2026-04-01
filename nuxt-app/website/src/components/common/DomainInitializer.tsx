import React, { useEffect, useState, ReactNode, useCallback } from 'react';
import { checkDomain, DomainSettings } from '@/api';
import { useDomain } from '@/hooks';
import { AVAILABLE_THEMES } from '@/contexts/ThemeContext.tsx';

interface DomainInitializerProps {
    children: (state: { loading: boolean; validDomain: boolean }) => ReactNode;
}

const DomainInitializer: React.FC<DomainInitializerProps> = ({ children }) => {
    const [loading, setLoading] = useState(true);
    const [validDomain, setValidDomain] = useState(false);
    const { setDomain } = useDomain();

    const applySettings = useCallback((s: DomainSettings) => {
        setDomain({
            theme: s.theme,
            accommodationName: s.accommodationName,
            homeDescription: s.homeDescription,
            logo: s.logo,
            reservationMail: s.reservationMail,
            contactNumber: s.contactNumber,
            address: [s.street, s.postalCode, s.city, s.country].filter(Boolean).join(', '),
            currency: s.currency,
            agbLink: s.agbLink,
            impressumLink: s.impressumLink,
            city: s.city,
            companyEmail: s.companyEmail,
            street: s.street,
            postalCode: s.postalCode,
            country: s.country,
            companyName: s.companyName,
            companyPhoneNumber: s.companyPhoneNumber,
            customerCanConfirmOffer: s.customerCanConfirmOffer,
            iban: s.iban,
            bic: s.bic,
            uid: s.uid,
        });
        document.title = (s.accommodationName?.trim()) || (s.companyName?.trim()) || "HOSBOOKING";

        const normalizeTheme = (value?: string | null): string => {
            const key = (value ?? "").toLowerCase().trim();
            const match = AVAILABLE_THEMES.find((t) => t.toLowerCase() === key);
            return match ?? "light";
        };

        const root = document.documentElement;
        root.classList.remove(
            ...AVAILABLE_THEMES.filter((t) => t !== "system" && t !== "default")
        );
        const forced = normalizeTheme(s.theme);
        root.classList.add(forced);

        setValidDomain(true);
    }, [setDomain]);

    useEffect(() => {
        const validateDomain = async () => {
            try {
                const res = await checkDomain();
                if (res.success && res.data) {
                    applySettings(res.data.settings);
                } else {
                    setValidDomain(false);
                }
            } catch (err) {
                console.error('Domain validation failed', err);
                setValidDomain(false);
            } finally {
                setLoading(false);
            }
        };
        validateDomain();
    }, [applySettings]);

    return <>{children({ loading, validDomain })}</>;
};

export default DomainInitializer;
