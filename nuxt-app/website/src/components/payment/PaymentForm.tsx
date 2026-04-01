import {useCallback, useEffect, useRef, useState} from 'react'
import { useTranslation } from 'react-i18next'
import {AlertCircle, CheckCircle, RotateCcw} from 'lucide-react'
import {
    Alert,
    AlertDescription,
    AlertTitle,
    Button,
    Card,
    CardContent,
    CardHeader,
    CardTitle,
    ToggleGroup,
    ToggleGroupItem
} from '@/components/ui'
import {
    getPaymentWidgetData,
    HobexWidgetData,
    SaferPayWidgetData,
    StripeWidgetData,
    TypedPaymentWidgetResponse,
    PaymentProvider
} from '@/api'
import * as React from "react";
import {HobexWidget, SaferPayWidget, StripeWidget} from "@/components/payment";
import {setPaymentState} from "@/hooks";

interface PaymentFormProps {
    reservationId: string
    referenceNumber: string
    isPaid: boolean
    paidAmount?: number
    currency?: string
}

export const PaymentForm: React.FC<PaymentFormProps> = ({
                                                            reservationId,
                                                            referenceNumber,
                                                            isPaid,
                                                            paidAmount = 0,
                                                            currency = 'EUR'
                                                        }) => {
    const { t } = useTranslation()
    const [provider, setProvider] = useState<PaymentProvider | null>(null)
    type WidgetData = HobexWidgetData | StripeWidgetData | SaferPayWidgetData
    const [widgetData, setWidgetData] = useState<WidgetData | null>(null)
    const [status, setStatus] = useState<'loading' | 'error' | 'ready'>('loading')
    const [errorMessage, setErrorMessage] = useState<string | null>(null)
    const [splitPayments, setSplitPayments] = useState<Array<{ percentage: string, amount: number }> | null>(null)
    const [payingPercentage, setPayingPercentage] = useState<string>('100')
    const [partPaymentInfo, setPartPaymentInfo] = useState<string | null>(null)

    const hasLoaded = useRef(false)
    const LAST_PERCENTAGE_KEY = `payment:${reservationId}:percentage`

    const loadPaymentData = useCallback(
        async (selectedPercentage: string = '100') => {

            setStatus('loading');
            setErrorMessage(null);

            const isCustom = selectedPercentage !== '100' ? 'YES' : 'NO';
            const res = await getPaymentWidgetData(reservationId, isCustom, selectedPercentage);

            if (!res.success) {
                setStatus('error');
                setErrorMessage(res.message || t('payment.widgetLoadError'));
                return;
            }

            const {
                provider,
                paymentData,
                splitPayments,
                payingPercentage: serverPayingPercentage,
                partPaymentInfo
            } = res.data as TypedPaymentWidgetResponse;

            const paymentOptions = splitPayments
                ? Object.values(
                    splitPayments as Record<string, { percentage: string | number; amount: number }>
                ).map((p) => ({ percentage: String(p.percentage), amount: p.amount }))
                : null;

            setProvider(provider);
            setWidgetData(paymentData);
            setSplitPayments(paymentOptions);

            // Use the clicked percentage if available, fallback to server
            const finalPct = selectedPercentage || String(serverPayingPercentage || '100');
            setPayingPercentage(finalPct);
            localStorage.setItem(LAST_PERCENTAGE_KEY, finalPct);

            setPartPaymentInfo(finalPct !== '100' ? partPaymentInfo || null : null);
            setStatus('ready');
        },
        [reservationId, t, LAST_PERCENTAGE_KEY] // dependencies
    );

    const prevKeyRef = useRef(LAST_PERCENTAGE_KEY);
    useEffect(() => {
        if (prevKeyRef.current !== LAST_PERCENTAGE_KEY) {
            try { localStorage.removeItem(prevKeyRef.current);
            } catch (err) {
                void err;
            }
            prevKeyRef.current = LAST_PERCENTAGE_KEY;
        }
    }, [LAST_PERCENTAGE_KEY]);

    useEffect(() => {
        if (isPaid) {
            try {
                localStorage.removeItem(LAST_PERCENTAGE_KEY);
            } catch (err) {
                void err;
            }
            setStatus("ready");
            return;
        }

        if (!hasLoaded.current) {
            hasLoaded.current = true;
            const saved = localStorage.getItem(LAST_PERCENTAGE_KEY) ?? '100';
            setPayingPercentage(saved);
            void loadPaymentData(saved);
        }
    }, [isPaid, loadPaymentData, LAST_PERCENTAGE_KEY]);

    useEffect(() => {
      const onMsg = (e: MessageEvent) => {
        const data = e.data;
        if (data && typeof data === "object" && data.type === "NAVIGATE_TOP" && typeof data.url === "string") {
          window.location.replace(data.url);
        }
      };
      window.addEventListener("message", onMsg);
      return () => window.removeEventListener("message", onMsg);
    }, []);

    if (isPaid) {
        return (
            <Card className="border-green-600 shadow-md bg-green-50">
                <CardHeader className="flex flex-row items-center gap-3">
                    <CheckCircle className="text-green-600" size={32} />
                    <CardTitle>{t('payment.alreadyPaid', 'Zahlung abgeschlossen')}</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-green-700 text-sm">
                        {t('payment.alreadyPaidMessage', 'Diese Reservierung ist vollständig bezahlt.')}
                    </p>
                    <div className="mt-2 font-semibold">
                        {t('payment.totalPaid', 'Bezahlt')}: {paidAmount} {currency}
                    </div>
                </CardContent>
            </Card>
        )
    }

    if (status === 'loading') {
        return <p>{t('payment.loading', 'Zahlung wird vorbereitet...')}</p>
    }

    if (status === "error") {
        return (
            <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />

                {/* content + action aligned nicely */}
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 w-full">
                    <div className="flex-1 min-w-0">
                        <AlertTitle>{t("payment.error", "Error Loading")}</AlertTitle>
                        <AlertDescription className="mt-1 break-words">
                            {errorMessage || t("payment.widgetLoadError")}
                        </AlertDescription>
                    </div>

                    <Button
                        onClick={() => void loadPaymentData(payingPercentage)}
                        variant="destructive"
                        size="sm"
                        className="sm:self-start"
                    >
                        <RotateCcw className="mr-2 h-4 w-4" />
                        {t("payment.retry", "Retry")}
                    </Button>
                </div>
            </Alert>
        );
    }

    if (status === 'ready' && widgetData && provider) {
        const redirectUrl = `${window.location.origin}/paymentProcess/${provider}/${referenceNumber}`

        setPaymentState({
            state: "PROCESSING",
            message: "Redirecting to payment...",
            reservationId,
            isProcessing: true,
        })

        return (
            <div className="space-y-4">
                {splitPayments && splitPayments.length > 0 && (
                    <ToggleGroup
                        type="single"
                        value={payingPercentage}
                        onValueChange={(val) => {
                            if (!val || val === payingPercentage) return
                            setPayingPercentage(val)
                            localStorage.setItem(LAST_PERCENTAGE_KEY, val)
                            void loadPaymentData(val)
                        }}
                        className="flex gap-2"
                    >
                        {splitPayments.map((part, index) => (
                            <ToggleGroupItem
                                key={`split-${index}`}
                                value={String(part.percentage)}
                                className="border data-[state=on]:bg-blue-100 data-[state=on]:border-blue-600 px-4 py-2"
                            >
                                <div className="font-medium">{part.percentage}%</div>
                                <div className="text-muted-foreground text-xs">{part.amount.toFixed(2)} {currency}</div>
                            </ToggleGroupItem>
                        ))}
                    </ToggleGroup>
                )}

                {payingPercentage !== '100' && partPaymentInfo && (
                    <Alert variant="warning" className="bg-yellow-50 border-yellow-300 text-yellow-800">
                        <AlertTitle>{t("payment.partialPaymentTitle", "Teilzahlung erforderlich")}</AlertTitle>
                        <AlertDescription className="text-sm leading-relaxed">
                            {partPaymentInfo}
                        </AlertDescription>
                    </Alert>
                )}

                {provider === 'HOBEX' && (
                    <HobexWidget
                        widgetUrl={(widgetData as HobexWidgetData).widgetUrl}
                        brands={(widgetData as HobexWidgetData).brands}
                        redirectUrl={redirectUrl}
                    />
                )}

                {provider === 'STRIPE' && (
                    <StripeWidget
                        clientSecret={(widgetData as StripeWidgetData).id}
                        publishableKey={(widgetData as StripeWidgetData).publishableKey}
                        redirectUrl={redirectUrl}
                        reservationId={reservationId}
                    />
                )}

                {provider === 'SAFERPAY' && (
                    <SaferPayWidget paymentData={widgetData as SaferPayWidgetData} />
                )}
            </div>
        )
    }

    return null
}
