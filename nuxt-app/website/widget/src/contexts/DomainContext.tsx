import { createContext } from "react";

export type DomainData = {
    theme: string;
    accommodationName: string;
    homeDescription: string;
    logo: string;
    reservationMail: string;
    contactNumber: string;
    address: string;
    currency: string;
    agbLink: string;
    impressumLink: string;
    city: string;
    companyEmail: string;
    street: string;
    postalCode: string;
    country: string;
    companyName: string;
    companyPhoneNumber: string;
    customerCanConfirmOffer: string;
    iban: string;
    bic: string;
    uid: string;
};

export type DomainContextType = {
    domain: DomainData | null;
    setDomain: (data: DomainData) => void;
};

export const DomainContext = createContext<DomainContextType | null>(null);
