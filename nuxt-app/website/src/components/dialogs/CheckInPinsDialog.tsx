import {
    Button,
    Dialog,
    DialogContent, DialogTitle,
    DialogTrigger,
} from "@/components/ui";
import { Loader2, AlertTriangle } from "lucide-react";
import { useTranslation } from "react-i18next";
import { getCheckInPins } from "@/api";
import * as React from "react";
import { useState } from "react";
import { motion } from "framer-motion";
import {VisuallyHidden} from "@radix-ui/react-visually-hidden";

interface Props {
    reservationId: string;
    trigger: React.ReactNode;
}

export default function CheckInPinsDialog({ reservationId, trigger }: Props) {
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [pins, setPins] = useState<{ number: string; passCode: string }[] | null>(null);
    const [errorMessage, setErrorMessage] = useState("");
    const { t } = useTranslation();

    const fetchPins = async () => {
        setLoading(true);
        const result = await getCheckInPins(reservationId);

        if (result.success && result.data) {
            setPins(result.data);
            setErrorMessage("");
        } else {
            setPins(null);
            setErrorMessage(result.message || "Unable to fetch check-in pins");
        }
        setLoading(false);
    };

    return (
        <Dialog
            open={open}
            onOpenChange={(o) => {
                setOpen(o);
                if (o) fetchPins();
            }}
        >
            {/* IMPORTANT: exactly one child for DialogTrigger */}
            <DialogTrigger asChild>
                <span className="block w-full">{trigger}</span>
            </DialogTrigger>

            {/* Do NOT use asChild here – it’s what caused the error */}
            <DialogContent className="max-w-lg w-[90%] sm:w-full rounded-xl p-6 bg-card shadow-lg">
                <VisuallyHidden>
                    <DialogTitle>{t("reservation.checkInPinsTitle", "Check-in Pins")}</DialogTitle>
                </VisuallyHidden>

                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.25 }}
                >
                    {loading ? (
                        <div className="flex justify-center items-center h-40">
                            <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
                        </div>
                    ) : errorMessage ? (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.3 }}
                            className="flex flex-col items-center text-center space-y-4"
                        >
                            <AlertTriangle className="w-12 h-12 text-destructive animate-pulse" />
                            <p className="text-sm text-muted-foreground">{errorMessage}</p>
                            <Button onClick={() => setOpen(false)} className="w-full">
                                {t("common.okay", "Okay")}
                            </Button>
                        </motion.div>
                    ) : (
                        <motion.div
                            initial={{ opacity: 0, y: 15 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.3 }}
                            className="flex flex-col gap-3"
                        >
                            <p className="text-sm text-muted-foreground text-center">
                                {t(
                                    "reservation.checkInInstruction",
                                    "Use the following pin(s) at your room door to enter."
                                )}
                            </p>
                            {pins?.map((pin) => (
                                <motion.div
                                    key={pin.number}
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    transition={{ duration: 0.2 }}
                                    className="border px-4 py-2 rounded-md text-center font-semibold text-lg shadow-sm bg-muted"
                                >
                                    Room {pin.number} <span className="text-primary">#{pin.passCode}</span>
                                </motion.div>
                            ))}
                            <Button onClick={() => setOpen(false)} className="mt-4 w-full">
                                {t("common.okay", "Okay")}
                            </Button>
                        </motion.div>
                    )}
                </motion.div>
            </DialogContent>
        </Dialog>
    );
}
