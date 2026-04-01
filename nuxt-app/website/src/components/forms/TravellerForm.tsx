import {
    useEffect,
    useMemo,
    useState,
    useCallback,
} from "react";
import { useTranslation } from "react-i18next";
import { format, parseISO } from "date-fns";
import { getStates, Traveller, ReservationFormConfig } from "@/api";
import { ITALY_PROVINCES, COUNTRIES } from "@/constants";
import {
    Input,
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
    Label,
    Popover,
    PopoverTrigger,
    PopoverContent,
    Button,
    Calendar,
} from "@/components/ui";
import { CalendarIcon } from "lucide-react";

export type TravellerData = Partial<Traveller>;

interface Props {
    initialData?: TravellerData;
    errorField?: string;
    errorMessage?: string;
    formConfig: ReservationFormConfig;
    formRef?: React.RefObject<TravellerData | null>;
}

const uniqueCountries = COUNTRIES.filter(
    (c, i, arr) => arr.findIndex((x) => x.code === c.code) === i
);

export default function TravellerForm({
                                          initialData,
                                          errorField,
                                          errorMessage,
                                          formConfig,
                                          formRef,
                                      }: Props) {
    const { t } = useTranslation();

    const [form, setForm] = useState<TravellerData>({
        firstName: "",
        lastName: "",
        dob: "",
        gender: "",
        email: "",
        country: "",
        state: "",
        province: "",
        street: "",
        postalCode: "",
        city: "",
        birthCountry: "",
        birthPlace: "",
        passport: {
            type: "",
            number: "",
            issuedDate: "",
            issuedPlace: "",
        },
        ...initialData,
    });

    const [stateOptions, setStateOptions] = useState<{ name: string; shortCode: string }[]>([]);

    const show = (field: keyof ReservationFormConfig) => formConfig[field] === "YES";

    const handleChange = useCallback(
        (field: keyof TravellerData, value: string) => {
            setForm((prev) => ({
                ...prev,
                [field]: value,
                ...(field === "country" ? { state: "", province: "" } : {}),
            }));
        },
        []
    );

    const handlePassportChange = useCallback(
        (field: keyof TravellerData["passport"], value: string) => {
            setForm((prev) => ({
                ...prev,
                passport: {
                    ...(prev.passport ?? {}),
                    [field]: value,
                },
            }));
        },
        []
    );

    useEffect(() => {
        if (formRef) formRef.current = form;
    }, [form, formRef]);

    useEffect(() => {
        if (!form.country) return setStateOptions([]);
        getStates(form.country).then((res) => {
            const options = res.success && Array.isArray(res.data) ? res.data : [];
            setStateOptions(options);
        });
    }, [form.country]);

    const provinceOptions = useMemo(() => {
        if (form.country !== "IT" || !form.state) return [];
        return ITALY_PROVINCES.filter((p) => p.region === form.state);
    }, [form.country, form.state]);

    const inputClass = (field: string) =>
        `h-11 px-3 text-sm rounded-md transition-all focus:ring-2 focus:ring-primary/40 ${
            errorField === field ? "border-red-500 focus:ring-red-500" : ""
        }`;

    const Field = ({
                       label,
                       field,
                       type = "text",
                       passport,
                   }: {
        label: string;
        field: string;
        type?: string;
        passport?: boolean;
    }) => {
        const value = passport
            ? String(form.passport?.[field as keyof TravellerData["passport"]] ?? "")
            : String(form[field as keyof TravellerData] ?? "");

        const onChange = passport
            ? (val: string) => handlePassportChange(field as keyof TravellerData["passport"], val)
            : (val: string) => handleChange(field as keyof TravellerData, val);

        return (
            <div className="space-y-1.5 md:space-y-2">
                <Label htmlFor={`input-${field}`}>{label}</Label>
                <Input
                    id={`input-${field}`}
                    type={type}
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    className={inputClass(field)}
                />
                {errorField === field && (
                    <p className="text-sm text-red-500">{errorMessage}</p>
                )}
            </div>
        );
    };

    const DateField = ({
                           label,
                           field,
                           passport,
                       }: {
        label: string;
        field: string;
        passport?: boolean;
    }) => {
        const value = passport
            ? form.passport?.[field as keyof TravellerData["passport"]] ?? ""
            : form[field as keyof TravellerData] ?? "";

        const selectedDate = typeof value === "string" && value ? parseISO(value) : undefined;

        const onSelect = (date: Date | undefined) => {
            const iso = date ? format(date, "yyyy-MM-dd") : "";
            if (passport) {
                handlePassportChange(field as keyof TravellerData["passport"], iso);
            } else {
                handleChange(field as keyof TravellerData, iso);
            }
        };

        return (
            <div className="space-y-1.5 md:space-y-2">
                <Label>{label}</Label>
                <Popover>
                    <PopoverTrigger asChild>
                        <Button
                            variant="outline"
                            className={`w-full h-11 justify-start text-left font-normal ${
                                !value ? "text-muted-foreground" : ""
                            } ${inputClass(field)}`}
                        >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {typeof value === "string" && value ? format(parseISO(value), "dd/MM/yyyy") : t("traveller.selectDate")}
                        </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                            mode="single"
                            selected={selectedDate}
                            onSelect={onSelect}
                            captionLayout="dropdown"
                            defaultMonth={selectedDate}
                        />
                    </PopoverContent>
                </Popover>
                {errorField === field && <p className="text-sm text-red-500">{errorMessage}</p>}
            </div>
        );
    };

    return (
        <div className="space-y-4 md:space-y-5">
            {show("gender") && (
                <div className="space-y-1.5 md:space-y-2">
                    <Label>{t("traveller.gender")}</Label>
                    <Select value={form.gender} onValueChange={(val) => handleChange("gender", val)}>
                        <SelectTrigger className={inputClass("gender")}>
                            <SelectValue placeholder={t("traveller.selectGender")} />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="1">{t("traveller.male")}</SelectItem>
                            <SelectItem value="2">{t("traveller.female")}</SelectItem>
                            <SelectItem value="3">{t("traveller.other")}</SelectItem>
                        </SelectContent>
                    </Select>
                    {errorField === "gender" && <p className="text-sm text-red-500">{errorMessage}</p>}
                </div>
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-5">
                {show("firstName") && <Field label={t("traveller.firstName")} field="firstName" />}
                {show("lastName") && <Field label={t("traveller.lastName")} field="lastName" />}
                {show("dob") && <DateField label={t("traveller.dob")} field="dob" />}
                {show("email") && <Field label={t("traveller.email")} field="email" type="email" />}
                {show("street") && <Field label={t("traveller.street")} field="street" />}
                {show("postalCode") && <Field label={t("traveller.postalCode")} field="postalCode" />}
                {show("city") && <Field label={t("traveller.city")} field="city" />}

                {show("country") && (
                    <div className="space-y-1.5 md:space-y-2">
                        <Label>{t("traveller.country")}</Label>
                        <Select value={form.country} onValueChange={(val) => handleChange("country", val)}>
                            <SelectTrigger className={inputClass("country")}>
                                <SelectValue placeholder={t("traveller.selectCountry")} />
                            </SelectTrigger>
                            <SelectContent>
                                {uniqueCountries.map((c) => (
                                    <SelectItem key={c.code} value={c.code}>{c.name}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        {errorField === "country" && <p className="text-sm text-red-500">{errorMessage}</p>}
                    </div>
                )}

                {show("state") && form.country && (
                    <div className="space-y-1.5 md:space-y-2">
                        <Label>{t("traveller.state")}</Label>
                        <Select value={form.state} onValueChange={(val) => handleChange("state", val)} disabled={!stateOptions.length}>
                            <SelectTrigger className={inputClass("state")}>
                                <SelectValue placeholder={t("traveller.selectState")} />
                            </SelectTrigger>
                            <SelectContent>
                                {stateOptions.map((s) => (
                                    <SelectItem key={s.shortCode} value={s.name}>{s.name}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        {errorField === "state" && <p className="text-sm text-red-500">{errorMessage}</p>}
                    </div>
                )}

                {form.country === "IT" && form.state && show("province") && (
                    <div className="space-y-1.5 md:space-y-2">
                        <Label>{t("traveller.province")}</Label>
                        <Select value={form.province ?? ""} onValueChange={(val) => handleChange("province", val)}>
                            <SelectTrigger className={inputClass("province")}>
                                <SelectValue placeholder={t("traveller.selectProvince")} />
                            </SelectTrigger>
                            <SelectContent>
                                {provinceOptions.map((p) => (
                                    <SelectItem key={p.code} value={p.code}>{p.name}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        {errorField === "province" && <p className="text-sm text-red-500">{errorMessage}</p>}
                    </div>
                )}

                {show("birthCountry") && <Field label={t("traveller.birthCountry")} field="birthCountry" />}
                {show("placeOfBirth") && <Field label={t("traveller.birthPlace")} field="birthPlace" />}

                {show("documentType") && <Field label={t("traveller.docType")} field="type" passport />}
                {show("documentNumber") && <Field label={t("traveller.documentNumber")} field="number" passport />}
                {show("documentIssuedDate") && <DateField label={t("traveller.documentIssuedDate")} field="issuedDate" passport />}
                {show("documentIssuedPlace") && <Field label={t("traveller.documentIssuedPlace")} field="issuedPlace" passport />}
            </div>
        </div>
    );
}
