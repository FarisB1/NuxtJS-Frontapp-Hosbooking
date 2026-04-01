import {
    useEffect,
    useState,
    useCallback,
    useMemo,
} from "react";
import { useTranslation } from "react-i18next";
import Flag from "react-world-flags";

import { COUNTRIES, ITALY_PROVINCES } from "@/constants/location-data";
import { ReservationCustomer } from "@/api/types";
import { getStates } from "@/api";
import {
    Input,
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
    Label,
} from "@/components/ui";
import * as React from "react";
import {DialCodeCombobox} from "@/components/forms/DialCodeCombobox.tsx";

export type CustomerData = Partial<Pick<
    ReservationCustomer,
    | "id"
    | "title"
    | "company"
    | "firstName"
    | "lastName"
    | "secondaryEmail"
    | "email"
    | "dialCode"
    | "contactNumber"
    | "country"
    | "state"
    | "province"
    | "street"
    | "postalCode"
    | "city"
>>;

interface Props {
    initialData?: CustomerData;
    errorField?: string;
    errorMessage?: string;
    showEmail?: boolean;
    formRef?: React.RefObject<CustomerData | null>;
}

const uniqueCountries = COUNTRIES.filter(
    (c, i, arr) => arr.findIndex((x) => x.code === c.code) === i
);

const dialCodeOptions = uniqueCountries.map((c) => ({
    code: c.code,
    dialCode: c.dialCode,
}));

export default function CustomerForm({
                                         initialData,
                                         errorField,
                                         errorMessage,
                                         showEmail = true,
                                         formRef,
                                     }: Props) {
    const { t } = useTranslation();

    const [form, setForm] = useState<CustomerData>({
        title: "",
        company: "",
        firstName: "",
        lastName: "",
        email: "",
        dialCode: "",
        contactNumber: "",
        country: "",
        state: "",
        province: "",
        street: "",
        postalCode: "",
        city: "",
        ...initialData,
    });

    const [stateOptions, setStateOptions] = useState<
        { name: string; shortCode: string }[]
    >([]);
    const [stateCache, setStateCache] = useState<
        Record<string, { name: string; shortCode: string }[]>
    >({});

    useEffect(() => {
        const timeout = setTimeout(() => {
            if (formRef) formRef.current = form;
        }, 100);
        return () => clearTimeout(timeout);
    }, [form, formRef]);

    useEffect(() => {
        if (!form.country) return setStateOptions([]);
        if (stateCache[form.country]) {
            setStateOptions(stateCache[form.country]);
            return;
        }

        getStates(form.country).then((res) => {
            const options = res.success && Array.isArray(res.data) ? res.data : [];
            setStateCache((prev) => {
                const updated = { ...prev, [form.country!]: options };
                setStateOptions(updated[form.country!]);
                return updated;
            });
        });
    }, [form.country, stateCache]);

    const handleChange = useCallback(
        (field: keyof CustomerData, value: string) => {
            setForm((prev) =>
                prev[field] === value ? prev : { ...prev, [field]: value }
            );
        },
        []
    );

    const inputClass = (field: keyof CustomerData) =>
        `h-11 px-3 text-sm rounded-md transition-all focus:ring-2 focus:ring-primary/40 ${
            errorField === field ? "border-red-500 focus:ring-red-500" : ""
        }`;

    const memoizedCountryItems = useMemo(() => {
        return uniqueCountries.map((c) => (
            <SelectItem key={c.code} value={c.code}>
                <div className="flex items-center gap-2">
                    <Flag code={c.code} style={{ width: 20, height: 14, borderRadius: 2 }} />
                    <span>{c.name}</span>
                </div>
            </SelectItem>
        ));
    }, []);

    return (
        <div className="space-y-4 md:space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-5">
                <Field label={t("billing.firstName")} field="firstName" form={form} handleChange={handleChange} inputClass={inputClass} error={errorField === "firstName" ? errorMessage : undefined} />
                <Field label={t("billing.lastName")} field="lastName" form={form} handleChange={handleChange} inputClass={inputClass} error={errorField === "lastName" ? errorMessage : undefined} />
                {showEmail && <Field label={t("billing.email")} field="email" type="email" form={form} handleChange={handleChange} inputClass={inputClass} error={errorField === "email" ? errorMessage : undefined} />}

                <div className="space-y-1.5 md:space-y-2">
                    <Label htmlFor="dial-code-select">{t("billing.phone")}</Label>

                    {/* one-row layout */}
                    <div className="flex items-center gap-2 min-w-0">
                        <DialCodeCombobox
                            value={form.dialCode ?? ""}
                            onChange={(v) => handleChange("dialCode", v)}
                            options={dialCodeOptions}
                            placeholder="+XX"
                            label={t("billing.phone")}
                            className="w-[112px] sm:w-[128px] md:w-[160px]"  // optional: override sizes from parent
                        />

                        <Input
                            type="tel"
                            value={form.contactNumber ?? ""}
                            onChange={(e) => handleChange("contactNumber", e.target.value)}
                            className={`h-11 flex-1 min-w-0 ${inputClass("contactNumber")}`}   // <- flex-1 + min-w-0 keeps it on the same row
                        />
                    </div>

                    {errorField === "contactNumber" && (
                        <p className="text-sm text-red-500">{errorMessage}</p>
                    )}
                </div>

                <Field label={t("billing.street")} field="street" form={form} handleChange={handleChange} inputClass={inputClass} error={errorField === "street" ? errorMessage : undefined} />
                <Field label={t("billing.zip")} field="postalCode" form={form} handleChange={handleChange} inputClass={inputClass} error={errorField === "postalCode" ? errorMessage : undefined} />
                <Field label={t("billing.city")} field="city" form={form} handleChange={handleChange} inputClass={inputClass} error={errorField === "city" ? errorMessage : undefined} />

                <div className="col-span-full grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-5">
                    <div className="space-y-1.5 md:space-y-2">
                        <Label htmlFor="country-select">{t("billing.country")}</Label>
                        <Select value={form.country} onValueChange={(val) => {
                            handleChange("country", val);
                            handleChange("state", "");
                            handleChange("province", "");
                        }}>
                            <SelectTrigger id="country-select" className={`h-11 w-full ${inputClass("country")}`}>
                                <SelectValue placeholder={t("billing.selectCountry")} />
                            </SelectTrigger>
                            <SelectContent>{memoizedCountryItems}</SelectContent>
                        </Select>
                        {errorField === "country" && (
                            <p className="text-sm text-red-500">{errorMessage}</p>
                        )}
                    </div>

                    <div className="space-y-1.5 md:space-y-2">
                        <Label htmlFor="state-select">{t("billing.state")}</Label>
                        <Select value={form.state} onValueChange={(v) => handleChange("state", v)} disabled={stateOptions.length === 0}>
                            <SelectTrigger id="state-select" className={`h-11 w-full min-w-[180px] ${inputClass("state")}`}>
                                <SelectValue placeholder={t("billing.selectState")} />
                            </SelectTrigger>
                            <SelectContent>
                                {stateOptions.map((s) => (
                                    <SelectItem key={s.shortCode} value={s.name}>{s.name}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        {errorField === "state" && (
                            <p className="text-sm text-red-500">{errorMessage}</p>
                        )}
                    </div>

                    {form.country === "IT" && (
                        <div className="col-span-full">
                            <Label htmlFor="province-select">{t("traveller.selectProvince")}</Label>
                            <Select value={form.province ?? ""} onValueChange={(val) => handleChange("province", val)}>
                                <SelectTrigger id="province-select" className={`h-11 w-full ${inputClass("province")}`}>
                                    <SelectValue placeholder={t("traveller.selectProvince")} />
                                </SelectTrigger>
                                <SelectContent>
                                    {ITALY_PROVINCES.filter((p) => p.region === form.state).map((p) => (
                                        <SelectItem key={p.code} value={p.code}>{p.name}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            {errorField === "province" && (
                                <p className="text-sm text-red-500">{errorMessage}</p>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

const Field = React.memo(function Field({
                                            label,
                                            field,
                                            form,
                                            handleChange,
                                            inputClass,
                                            type = "text",
                                            error,
                                        }: {
    label: string;
    field: keyof CustomerData;
    form: CustomerData;
    handleChange: (field: keyof CustomerData, value: string) => void;
    inputClass: (field: keyof CustomerData) => string;
    type?: string;
    error?: string;
}) {
    return (
        <div className="space-y-1.5 md:space-y-2">
            <Label htmlFor={`input-${field}`}>{label}</Label>
            <Input
                id={`input-${field}`}
                type={type}
                value={form[field] ?? ""}
                onChange={(e) => handleChange(field, e.target.value)}
                className={inputClass(field)}
                aria-invalid={!!error}
            />
            {error && <p className="text-sm text-red-500">{error}</p>}
        </div>
    );
});
