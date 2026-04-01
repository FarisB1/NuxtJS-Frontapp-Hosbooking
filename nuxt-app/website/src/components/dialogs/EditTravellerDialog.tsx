import { useEffect, useMemo, useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { CalendarIcon } from 'lucide-react';
import { format, parseISO } from 'date-fns';

import { COUNTRIES, ITALY_PROVINCES } from '@/constants';
import { getStates, PassportInfo, ReservationFormConfig, Traveller } from '@/api';
import {
    Button,
    Calendar,
    Dialog,
    DialogClose,
    DialogContent,
    Input,
    Label,
    Popover,
    PopoverContent,
    PopoverTrigger,
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui';
import { ReservationCustomer } from '@/api/types';
import { toast } from 'sonner';
import type { Matcher } from 'react-day-picker';

// ───────────────────────────────────────────────────────────
// Pre-computed list of countries with flags
// ───────────────────────────────────────────────────────────
const UNIQUE_COUNTRIES = COUNTRIES.filter(
    (country, idx, self) => idx === self.findIndex((c) => c.code === country.code),
).map((c) => ({
    ...c,
    flagUrl: `https://flagcdn.com/w40/${c.code.toLowerCase()}.png`,
}));

// ───────────────────────────────────────────────────────────
// Component
// ───────────────────────────────────────────────────────────
export default function EditTravellerDialog({
    open,
    onClose,
    traveller,
    onUpdate,
    formConfig,
    customer,
    errorField,
    errorMessage,
    setLoading,
}: {
    open: boolean;
    onClose: () => void;
    traveller: Traveller | null;
    onUpdate: (updated: Partial<Traveller>) => Promise<{ success: boolean }>;
    formConfig: ReservationFormConfig;
    customer?: ReservationCustomer;
    errorField?: string;
    errorMessage?: string;
    setLoading?: (loading: boolean) => void;
}) {
    const { t } = useTranslation();

    const [form, setForm] = useState<Partial<Traveller>>(
        traveller ? structuredClone(traveller) : {},
    );

    const [states, setStates] = useState<Array<{ name: string; shortCode: string }>>([]);
    const [copyLoading, setCopyLoading] = useState(false);

    const show = (field: keyof ReservationFormConfig) => formConfig[field] === 'YES';

    const updateField = useCallback((key: keyof Traveller, value: string) => {
        setForm((p) => ({
            ...p,
            [key]: value,
            ...(key === 'country' ? { state: '', province: '' } : {}),
        }));
    }, []);

    const updatePassport = useCallback((key: keyof PassportInfo, value: string) => {
        setForm((p) => ({
            ...p,
            passport: {
                ...(p.passport ?? {}),
                [key]: value,
            },
        }));
    }, []);

    const handleSubmit = useCallback(async () => {
        setLoading?.(true);
        const res = await onUpdate(form);
        setLoading?.(false);
        if (res?.success) {
            toast.success(t('common.updated', 'Updated'));
            onClose();
        }
    }, [form, onUpdate, onClose, setLoading, t]);

    type CopyFields = Extract<
        keyof ReservationCustomer,
        'country' | 'state' | 'province' | 'city' | 'street' | 'postalCode'
    >;

    const copyFromCustomer = useCallback(async () => {
        if (!customer) return;
        setCopyLoading(true);

        const fields: CopyFields[] = [
            'country',
            'state',
            'province',
            'city',
            'street',
            'postalCode',
        ];
        const src: Partial<Record<CopyFields, string>> = {};

        for (const f of fields) {
            const raw = customer[f];
            if (raw.trim()) src[f] = raw.trim();
        }

        if (Object.keys(src).length === 0) {
            setCopyLoading(false);
            toast.info(t('traveller.noBookerData', 'Nothing to copy — booker address is empty.'));
            return;
        }

        let newCountry: string | undefined;

        setForm((prev) => {
            const next = { ...prev } as Partial<Traveller>;

            type CopyWritable = Partial<Record<CopyFields, string>>;
            const writable = next as CopyWritable;

            for (const f of fields) {
                const val = src[f];
                if (val !== undefined && writable[f] !== val) {
                    writable[f] = val;
                    if (f === 'country') newCountry = val;
                }
            }
            return next;
        });

        if (newCountry) {
            try {
                const res = await getStates(newCountry);
                if (res?.success && Array.isArray(res.data)) setStates(res.data);
            } catch (err) {
                console.error('getStates failed', err);
            }
        }

        setCopyLoading(false);
        toast.success(t('traveller.detailsApplied', 'Booker address copied.'));
    }, [customer, t]);

    useEffect(() => {
        setForm(traveller ? structuredClone(traveller) : {});
    }, [traveller]);

    useEffect(() => {
        if (!form.country) {
            setStates([]);
            return;
        }
        (async () => {
            const res = await getStates(form.country!);
            setStates(res?.success && Array.isArray(res.data) ? res.data : []);
        })();
    }, [form.country]);

    const stateOptions = useMemo(
        () => states.map((s) => ({ label: s.name, value: s.name })),
        [states],
    );

    const provinceOptions = useMemo(() => {
        if (form.country !== 'IT' || !form.state) return [];
        return ITALY_PROVINCES.filter((p) => p.region === form.state).map((p) => ({
            value: p.code,
            label: p.name,
        }));
    }, [form.country, form.state]);

    return (
        <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
            {/* NOTE: solid backgrounds, flex column, internal scroll only */}
            <DialogContent showCloseButton className="w-[95vw] p-0 sm:max-w-3xl overflow-hidden">
                
                <div className="bg-background flex max-h-[90vh] flex-col">
                    {/* Header (solid, non-sticky to avoid weird transparency) */}

                    {/* Body */}
                    <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5">
                        {/* Autofill card (improved) */}
                        {customer && (
                            <div className="border-muted/60 bg-muted/30 mb-4 rounded-md border p-3">
                                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                                    <div className="text-sm leading-tight">
                                        <div className="font-medium">
                                            {t('traveller.useGuestDetailsTitle')}
                                        </div>
                                        <div className="text-muted-foreground text-xs">
                                            {t('traveller.useGuestDetailsHint')}
                                        </div>
                                    </div>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        className="h-8 px-3 text-xs"
                                        onClick={copyFromCustomer}
                                        disabled={copyLoading}
                                        aria-label={t('traveller.autoFillAria')}
                                    >
                                        {copyLoading ? <Spinner /> : null}
                                        <span className="ml-1">{t('traveller.autoFill')}</span>
                                    </Button>
                                </div>
                            </div>
                        )}

                        {/* Fields */}
                        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                            {show('firstName') && (
                                <TextField
                                    label={t('traveller.firstName')}
                                    value={form.firstName ?? ''}
                                    onCommit={(v) => updateField('firstName', v)}
                                    error={errorField === 'firstName' ? errorMessage : ''}
                                />
                            )}
                            {show('lastName') && (
                                <TextField
                                    label={t('traveller.lastName')}
                                    value={form.lastName ?? ''}
                                    onCommit={(v) => updateField('lastName', v)}
                                    error={errorField === 'lastName' ? errorMessage : ''}
                                />
                            )}

                            {show('dateOfBirth') && (
                                <DateField
                                    label={t('traveller.dob')}
                                    value={form.dob}
                                    onSelect={(date) => updateField('dob', date)}
                                    isError={errorField === 'dob'}
                                    errorMessage={errorField === 'dob' ? errorMessage : ''}
                                    disableFuture
                                />
                            )}
                            {show('gender') && (
                                <SelectField
                                    label={t('traveller.gender')}
                                    value={
                                        ['1', '2', '3'].includes(String(form.gender))
                                            ? String(form.gender)
                                            : ''
                                    }
                                    onChange={(v) => updateField('gender', v)}
                                    options={[
                                        { label: t('traveller.male'), value: '1' },
                                        { label: t('traveller.female'), value: '2' },
                                        { label: t('traveller.other'), value: '3' },
                                    ]}
                                    error={errorField === 'gender' ? errorMessage : ''}
                                />
                            )}

                            {show('email') && (
                                <TextField
                                    type="email"
                                    label={t('traveller.email')}
                                    value={form.email ?? ''}
                                    onCommit={(v) => updateField('email', v)}
                                    error={errorField === 'email' ? errorMessage : ''}
                                />
                            )}

                            {show('country') && (
                                <CountrySelectField
                                    label={t('traveller.country')}
                                    value={form.country ?? ''}
                                    onChange={(v) => updateField('country', v)}
                                    uniqueCountries={UNIQUE_COUNTRIES}
                                    error={errorField === 'country' ? errorMessage : ''}
                                />
                            )}

                            {form.country && show('state') && (
                                <SelectField
                                    label={t('traveller.state')}
                                    value={form.state ?? ''}
                                    onChange={(v) => updateField('state', v)}
                                    options={stateOptions}
                                    disabled={!stateOptions.length}
                                    error={errorField === 'state' ? errorMessage : ''}
                                />
                            )}

                            {form.country === 'IT' && form.state && show('province') && (
                                <SelectField
                                    label={t('traveller.province')}
                                    value={form.province ?? ''}
                                    onChange={(v) => updateField('province', v)}
                                    options={provinceOptions}
                                    error={errorField === 'province' ? errorMessage : ''}
                                />
                            )}

                            {show('street') && (
                                <TextField
                                    label={t('traveller.street')}
                                    value={form.street ?? ''}
                                    onCommit={(v) => updateField('street', v)}
                                    error={errorField === 'street' ? errorMessage : ''}
                                />
                            )}

                            {show('postalCode') && (
                                <TextField
                                    label={t('traveller.postalCode')}
                                    value={form.postalCode ?? ''}
                                    onCommit={(v) => updateField('postalCode', v)}
                                    error={errorField === 'postalCode' ? errorMessage : ''}
                                />
                            )}

                            {show('city') && (
                                <TextField
                                    label={t('traveller.city')}
                                    value={form.city ?? ''}
                                    onCommit={(v) => updateField('city', v)}
                                    error={errorField === 'city' ? errorMessage : ''}
                                />
                            )}

                            {show('documentType') && (
                                <SelectField
                                    label={t('traveller.docType')}
                                    value={form.passport?.type ?? ''}
                                    onChange={(v) => updatePassport('type', v)}
                                    options={[
                                        { value: 'PASS', label: t('traveller.passport') },
                                        { value: 'ID', label: t('traveller.idCard') },
                                    ]}
                                    error={errorField === 'documentType' ? errorMessage : ''}
                                />
                            )}

                            {show('documentNumber') && (
                                <TextField
                                    label={t('traveller.documentNumber')}
                                    value={form.passport?.number ?? ''}
                                    onCommit={(v) => updatePassport('number', v)}
                                    error={errorField === 'documentNumber' ? errorMessage : ''}
                                />
                            )}

                            {show('documentIssuedDate') && (
                                <DateField
                                    label={t('traveller.documentIssuedDate')}
                                    value={form.passport?.issuedDate}
                                    onSelect={(date) => updatePassport('issuedDate', date)}
                                    isError={errorField === 'documentIssuedDate'}
                                    errorMessage={
                                        errorField === 'documentIssuedDate' ? errorMessage : ''
                                    }
                                />
                            )}

                            {show('documentIssuedPlace') && (
                                <TextField
                                    label={t('traveller.documentIssuedPlace')}
                                    value={form.passport?.issuedPlace ?? ''}
                                    onCommit={(v) => updatePassport('issuedPlace', v)}
                                    error={errorField === 'documentIssuedPlace' ? errorMessage : ''}
                                />
                            )}

                            {show('birthCountry') && (
                                <CountrySelectField
                                    label={t('traveller.birthCountry')}
                                    value={form.birthCountry ?? ''}
                                    onChange={(v) => updateField('birthCountry', v)}
                                    uniqueCountries={UNIQUE_COUNTRIES}
                                    error={errorField === 'birthCountry' ? errorMessage : ''}
                                />
                            )}

                            {show('placeOfBirth') && (
                                <TextField
                                    label={t('traveller.birthPlace')}
                                    value={form.birthPlace ?? ''}
                                    onCommit={(v) => updateField('birthPlace', v)}
                                    error={errorField === 'birthPlace' ? errorMessage : ''}
                                />
                            )}
                        </div>
                    </div>

                    {/* Footer (solid, non-sticky) */}
                    <div className="bg-background flex items-center justify-end gap-3 border-t px-6 py-4">
                        <DialogClose asChild>
                            <Button variant="outline">{t('common.cancel', 'Cancel')}</Button>
                        </DialogClose>
                        <Button onClick={handleSubmit} className="font-semibold">
                            {t('common.update')}
                        </Button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}

/* --------------------------------------------------------- */
/*                        Field components                    */
/* --------------------------------------------------------- */

function TextField({
    label,
    value,
    onCommit,
    type = 'text',
    error,
}: {
    label: string;
    value: string;
    onCommit: (v: string) => void;
    type?: string;
    error?: string;
}) {
    const [local, setLocal] = useState(value);
    useEffect(() => setLocal(value), [value]);

    return (
        <div>
            <Label className="text-muted-foreground mb-1 block text-sm font-medium">{label}</Label>
            <Input
                type={type}
                value={local}
                onChange={(e) => {
                    const v = e.target.value;
                    setLocal(v);
                    if (v !== value) onCommit(v);
                }}
                aria-invalid={!!error}
                className={`h-11 bg-white ${error ? 'border-red-500' : ''}`}
            />
            {error && <p className="mt-1 text-sm text-red-500">{error}</p>}
        </div>
    );
}

function SelectField({
    label,
    value,
    placeholder,
    onChange,
    options,
    disabled,
    error,
}: {
    label: string;
    value: string;
    placeholder?: string;
    onChange: (val: string) => void;
    options: { label: string; value: string }[];
    disabled?: boolean;
    error?: string;
}) {
    return (
        <div>
            <Label className="text-muted-foreground mb-1 block text-sm font-medium">{label}</Label>
            <Select value={value} onValueChange={onChange} disabled={disabled}>
                <SelectTrigger className={`h-11 ${error ? 'border-red-500' : ''}`}>
                    <SelectValue placeholder={placeholder} />
                </SelectTrigger>
                <SelectContent>
                    {options.map((opt) => (
                        <SelectItem key={opt.value} value={opt.value}>
                            {opt.label}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
            {error && <p className="mt-1 text-sm text-red-500">{error}</p>}
        </div>
    );
}

function CountrySelectField({
    label,
    value,
    onChange,
    error,
    uniqueCountries,
}: {
    label: string;
    value: string;
    onChange: (val: string) => void;
    error?: string;
    uniqueCountries: Array<{ code: string; name: string; flagUrl: string }>;
}) {
    return (
        <div>
            <Label className="text-muted-foreground mb-1 block text-sm font-medium">{label}</Label>
            <Select value={value} onValueChange={onChange}>
                <SelectTrigger className={`h-11 ${error ? 'border-red-500' : ''}`}>
                    <SelectValue placeholder={'Select country'} />
                </SelectTrigger>
                <SelectContent>
                    {uniqueCountries.map((c) => (
                        <SelectItem key={c.code} value={c.code}>
                            <div className="flex items-center gap-2">
                                <img src={c.flagUrl} alt={c.name} className="h-4 w-5 rounded-sm" />
                                <span>{c.name}</span>
                            </div>
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
            {error && <p className="mt-1 text-sm text-red-500">{error}</p>}
        </div>
    );
}

function DateField({
    label,
    value,
    onSelect,
    isError,
    errorMessage,
    minDate,
    maxDate,
    disableFuture,
}: {
    label: string;
    value?: string;
    onSelect: (date: string) => void;
    isError: boolean;
    errorMessage?: string;
    minDate?: Date; // optional
    maxDate?: Date; // optional
    disableFuture?: boolean; // optional
}) {
    const selectedDate = useMemo(() => (value ? parseISO(value) : undefined), [value]);

    const max = maxDate ?? (disableFuture ? new Date() : undefined);
    const disabledMatchers: Matcher[] = [];
    if (max) disabledMatchers.push({ after: max });
    if (minDate) disabledMatchers.push({ before: minDate });

    return (
        <div>
            <Label className="text-muted-foreground mb-1 block text-sm font-medium">{label}</Label>
            <Popover>
                <PopoverTrigger asChild>
                    <Button
                        variant="outline"
                        className={`h-11 w-full justify-start text-left font-normal ${!value ? 'text-muted-foreground' : ''} ${
                            isError ? 'border-red-500' : ''
                        }`}
                    >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {value ? format(parseISO(value), 'dd/MM/yyyy') : 'Select date'}
                    </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                        mode="single"
                        selected={selectedDate}
                        onSelect={(date) => onSelect(date ? format(date, 'yyyy-MM-dd') : '')}
                        captionLayout="dropdown"
                        defaultMonth={selectedDate ?? max}
                        disabled={disabledMatchers}
                    />
                </PopoverContent>
            </Popover>
            {isError && <p className="mt-1 text-sm text-red-500">{errorMessage}</p>}
        </div>
    );
}

function Spinner({ className = '' }: { className?: string }) {
    return (
        <svg
            className={`h-4 w-4 animate-spin text-current ${className}`}
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
        >
            <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
            />
            <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
            />
        </svg>
    );
}
