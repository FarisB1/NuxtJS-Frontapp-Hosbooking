import { useEffect } from "react";
import {
    Card,
    CardContent,
} from "@/components/ui";
import { PaymentForm } from "@/components/payment";

interface PaymentProps {
    reservationId: string;
    referenceNumber: string;
    isPaid: boolean;
    paidAmount?: number;
    currency?: string;
    loading: boolean;
    onSubmit: () => void;
    disabled?: boolean;
}

export default function ReservationPayment({
                                    reservationId,
                                    referenceNumber,
                                    isPaid,
                                    paidAmount = 0,
                                    currency = "EUR",
                                }: PaymentProps) {

    useEffect(() => {
        window.scrollTo({ top: 0, behavior: "smooth" });
    }, []);

    return (
        <Card className="w-full max-w-2xl mx-auto mt-6">

            <CardContent className="space-y-6">
                <PaymentForm
                    reservationId={reservationId}
                    referenceNumber={referenceNumber}
                    isPaid={isPaid}
                    paidAmount={paidAmount}
                    currency={currency}
                />
            </CardContent>
        </Card>
    );
}
