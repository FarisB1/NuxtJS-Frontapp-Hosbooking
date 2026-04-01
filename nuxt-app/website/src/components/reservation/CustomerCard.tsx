import * as React from 'react';
import { useState, useRef } from 'react';
import { UserCog, ArrowRight, Info, Phone } from 'lucide-react';
import {
    Button,
    Dialog,
    DialogTrigger,
    DialogContent,
    DialogDescription,
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
    Badge,
} from '@/components/ui';
import { useTranslation } from 'react-i18next';
import { CustomerForm, CustomerFormSkeleton, CustomerData } from '@/components/forms';
import { UpdateEmailDialog } from '@/components/dialogs';
import type { ReservationCustomer } from '@/api/types';
import { toast } from 'sonner';

export function CustomerEditDialog({
    customer,
    onSubmit,
    errorField,
    errorMessage,
    children,
}: {
    customer: ReservationCustomer;
    reservationId: string;
    onSubmit: (customer: Partial<ReservationCustomer>) => Promise<boolean>;
    errorField?: string;
    errorMessage?: string;
    children: React.ReactNode;
}) {
    const { t } = useTranslation();
    const [open, setOpen] = useState(false);
    const [formReady, setFormReady] = useState(false);
    const formRef = useRef<CustomerData | null>(null);

    const handleUpdate = async () => {
        if (!formRef.current) return toast.error('Missing form data');
        const ok = await onSubmit(formRef.current);
        if (ok) setOpen(false);
    };

    return (
        <Dialog
            open={open}
            onOpenChange={(val) => {
                setOpen(val);
                if (val) {
                    setFormReady(false);
                    setTimeout(() => setFormReady(true), 50);
                }
            }}
        >
            <DialogTrigger asChild>{children}</DialogTrigger>

            <DialogContent className="flex max-h-[90vh] flex-col overflow-y-auto rounded-xl p-0 sm:max-w-2xl">
                <div className="flex items-center gap-2 px-6 pt-6 pb-2 text-lg">
                    <UserCog className="text-primary h-5 w-5" />
                    {t('common.editCustomerDetails')}
                </div>
                <DialogDescription className="sr-only">
                    {t('reservation.editCustomerDialogDescription')}
                </DialogDescription>

                <div className="flex-1 overflow-y-auto px-6 py-5">
                    {formReady ? (
                        <CustomerForm
                            key={customer.id}
                            initialData={customer}
                            errorField={errorField}
                            errorMessage={errorMessage}
                            showEmail={false}
                            formRef={formRef}
                        />
                    ) : (
                        <CustomerFormSkeleton />
                    )}
                </div>

                <div className="bg-muted border-t p-4">
                    <Button onClick={handleUpdate} className="w-full gap-2 text-base font-semibold">
                        {t('common.continue')}
                        <ArrowRight className="h-4 w-4" />
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}

export function CustomerCard({
    customer,
    reservationId,
    onCustomerUpdate,
}: {
    customer: ReservationCustomer;
    reservationId: string;
    onCustomerUpdate?: (customer: ReservationCustomer) => void;
}) {
    const { t } = useTranslation();
    const fullName = `${customer.firstName ?? ''} ${customer.lastName ?? ''}`.trim() || '-';

    const handleCustomerUpdate = (updated: ReservationCustomer) => {
        onCustomerUpdate?.(updated);
    };

    const phoneNumber = (() => {
        const dcRaw = (customer as CustomerData).dialCode ?? '';
        const dc = dcRaw.trim()
            ? dcRaw.trim().startsWith('+')
                ? dcRaw.trim()
                : `+${dcRaw.trim()}`
            : '';
        const num = (customer as CustomerData).contactNumber ?? '';
        return [dc, String(num || '').trim()].filter(Boolean).join(' ');
    })();

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-center gap-3">
                    {customer.country ? (
                        <img
                            src={`https://flagcdn.com/w80/${customer.country.toLowerCase()}.png`}
                            alt={customer.country}
                            className="ring-border bg-muted h-9 w-9 rounded-full object-cover ring-1"
                            loading="lazy"
                        />
                    ) : (
                        <div className="ring-border bg-muted h-9 w-9 rounded-full ring-1" />
                    )}
                    <div className="min-w-0">
                        <div className="truncate text-lg leading-tight font-semibold">
                            {fullName}
                        </div>
                    </div>
                </div>

                {phoneNumber && (
                    <div className="sm:self-center">
                        <Badge variant="secondary" className="gap-1.5 pr-2.5 pl-1.5">
                            <span className="bg-primary/15 grid h-5 w-5 place-items-center rounded-full">
                                <Phone className="text-primary h-3.5 w-3.5" />
                            </span>
                            {phoneNumber}
                        </Badge>
                    </div>
                )}
            </div>

            {/* E-mails */}
            <EmailField
                value={customer.email}
                type="MAIN_MAIL"
                reservationId={reservationId}
                customerId={customer.id || ''}
                onSuccess={handleCustomerUpdate}
                helpText={t(
                    'reservation.tooltipPrimaryEmail',
                    'Email required for digital profile and login. An OTP will be sent for verification.',
                )}
            />
            <EmailField
                value={customer.secondaryEmail}
                type="SECONDARY_MAIL"
                reservationId={reservationId}
                customerId={customer.id || ''}
                onSuccess={handleCustomerUpdate}
                helpText={t(
                    'reservation.tooltipSecondaryEmail',
                    'Optional email to receive reservation details. Does not create a digital profile.',
                )}
            />
        </div>
    );
}

/* ---------------- Email field with badge + edit ---------------- */

function EmailField({
    value,
    type,
    reservationId,
    customerId,
    onSuccess,
    helpText,
}: {
    value?: string;
    type: 'MAIN_MAIL' | 'SECONDARY_MAIL';
    reservationId: string;
    customerId: string;
    onSuccess: (c: ReservationCustomer) => void;
    helpText?: string;
}) {
    const { t } = useTranslation();
    const isPrimary = type === 'MAIN_MAIL';
    const hasEmail = !!value?.trim();

    const badgeText = hasEmail
        ? isPrimary
            ? t('common.verified', 'Verified')
            : t('common.info', 'Info')
        : t('common.notProvided', 'Missing');

    const badgeColorClass = hasEmail
        ? isPrimary
            ? 'bg-green-100 text-green-800 dark:bg-green-900/60 dark:text-green-200'
            : 'bg-blue-100 text-blue-800 dark:bg-blue-900/60 dark:text-blue-200'
        : 'bg-red-100 text-red-800 dark:bg-red-900/65 dark:text-red-200';

    return (
        <div className="border-border bg-muted/50 hover:bg-muted/70 grid grid-cols-[1fr_auto] items-start gap-3 rounded-xl border p-4 transition-colors">
            <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-medium">
                        {isPrimary ? t('billing.email') : t('billing.secondaryEmail')}
                    </span>
                    <span
                        className={`inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-xs font-medium ${badgeColorClass}`}
                    >
                        {badgeText}
                    </span>
                </div>

                <p className="text-sm font-semibold break-all">
                    {hasEmail ? value : <span className="italic opacity-60">-</span>}
                </p>

                {helpText && (
                    <p className="text-muted-foreground mt-1 flex items-start gap-1.5 text-xs">
                        <Info className="mt-[2px] h-3.5 w-3.5" />
                        <span>{helpText}</span>
                    </p>
                )}
            </div>

            <div className="mt-1">
                <TooltipProvider>
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <UpdateEmailDialog
                                reservationId={reservationId}
                                customerId={customerId}
                                type={type}
                                initialEmail={value || ''}
                                onSuccess={onSuccess}
                            />
                        </TooltipTrigger>
                        <TooltipContent side="left">
                            <p>{t('common.edit')}</p>
                        </TooltipContent>
                    </Tooltip>
                </TooltipProvider>
            </div>
        </div>
    );
}
