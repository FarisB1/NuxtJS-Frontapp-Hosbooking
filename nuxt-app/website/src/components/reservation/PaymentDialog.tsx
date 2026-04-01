import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui";
import { Button } from "@/components/ui";
import ReservationPayment from "@/components/reservation/ReservationPayment.tsx";
import { useTranslation } from "react-i18next";

interface PaymentDialogProps {
    open: boolean;
    onClose: () => void;
    reservationId: string;
    referenceNumber: string;
    isPaid: boolean;
    paidAmount?: number;
    currency?: string;
}

export default function PaymentDialog({
                                          open,
                                          onClose,
                                          reservationId,
                                          referenceNumber,
                                          isPaid,
                                          paidAmount = 0,
                                          currency = "EUR",
                                      }: PaymentDialogProps) {
    const { t } = useTranslation();

    return (
        <Dialog open={open} onOpenChange={(value) => !value && onClose()}>
            <DialogContent
                className="
                    w-full h-[100dvh] max-h-[100dvh] p-0 rounded-none border-none
                    sm:max-w-3xl sm:h-auto sm:max-h-[90vh]
                    sm:rounded-lg sm:border sm:p-6
                    flex flex-col
                "
            >
                {/* Header */}
                <DialogHeader className="flex-shrink-0 p-4 sm:p-0">
                    <DialogTitle className="text-lg font-semibold sm:text-xl">
                        {t("payment.title", "Payment")}
                    </DialogTitle>
                </DialogHeader>

                {/* Scrollable Content */}
                <div className="flex-1 overflow-y-auto px-4 sm:px-0">
                    <ReservationPayment
                        reservationId={reservationId}
                        referenceNumber={referenceNumber}
                        isPaid={isPaid}
                        paidAmount={paidAmount}
                        currency={currency}
                        loading={false}
                        onSubmit={() => onClose()}
                    />
                </div>

                {/* Footer */}
                <div className="flex-shrink-0 p-4 border-t sm:border-0 sm:mt-4">
                    <Button onClick={onClose} variant="outline" className="w-full sm:w-auto">
                        {t("common.close", "Close")}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}
