import { useState, useRef, useEffect } from "react";
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/Dialog";
import { Button, Input, Label } from "@/components/ui";
import { Pencil } from "lucide-react";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";
import { checkEmail } from "@/api";
import { ReservationCustomer } from "@/api/types";
import { motion } from "framer-motion";

interface Props {
    reservationId: string;
    customerId: string;
    type?: "MAIN_MAIL" | "SECONDARY_MAIL";
    initialEmail?: string;
    onSuccess?: (updatedCustomer: ReservationCustomer) => void;
}

export default function UpdateEmailDialog({
                                              reservationId,
                                              customerId,
                                              type = "MAIN_MAIL",
                                              initialEmail = "",
                                              onSuccess,
                                          }: Props) {
    const { t } = useTranslation();
    const [email, setEmail] = useState(initialEmail);
    const [otp, setOtp] = useState<string[]>([]);
    const [otpLength] = useState(4);
    const [step, setStep] = useState<"EMAIL" | "OTP">("EMAIL");
    const [message, setMessage] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [open, setOpen] = useState(false);

    const isPrimary = type === "MAIN_MAIL";
    const otpRefs = useRef<Array<HTMLInputElement | null>>([]);

    const emailInputRef = useRef<HTMLInputElement | null>(null);

    useEffect(() => {
        if (step === "OTP") {
            setOtp(Array(otpLength).fill(""));
            setTimeout(() => otpRefs.current[0]?.focus(), 0);
        }
    }, [step, otpLength]);

    const handleContinue = async () => {
        if (!email) {
            toast.error(t("common.enterEmail", "Please enter your email"));
            return;
        }

        setLoading(true);
        const response = await checkEmail({
            type,
            reservationId,
            customerId,
            email,
            step: 1,
        });

        if (response.message) {
            setMessage(response.message);
        }

        if (!response.success) {
            toast.error(response.message || "Unknown error");
            setLoading(false);
            return;
        }

        if (type === "SECONDARY_MAIL") {
            if (response.data?.customer) {
                toast.success(response.message || t("emailUpdated", "Secondary E-Mail Updated"));
                onSuccess?.(response.data.customer);
                setOpen(false);
            }
        } else {
            setMessage(
                response.message ||
                t("common.otpSentMessage", { otpLength })
            );
            setStep("OTP");
        }

        setLoading(false);
    };

    const handleUpdate = async () => {
        const otpValue = otp.join("");
        if (otpValue.length < otpLength) {
            toast.error(t("common.enterOtp", "Please enter the OTP"));
            return;
        }

        setLoading(true);
        const response = await checkEmail({
            type,
            reservationId,
            customerId,
            email,
            otp: otpValue,
            step: 2,
        });

        if (response.message) {
            setMessage(response.message);
        }

        if (response.success && response.data?.customer) {
            toast.success(response.message || t("emailUpdated", "Customer Mail Updated"));
            onSuccess?.(response.data.customer);
            setOpen(false);
        } else if (!response.success) {
            toast.error(response.message || "Invalid OTP");
        }
        setLoading(false);
    };

    const handleOtpChange = (index: number, value: string) => {
        if (!/^\d?$/.test(value)) return;

        const updated = [...otp];
        updated[index] = value;
        setOtp(updated);

        if (value && index < otpLength - 1) {
            otpRefs.current[index + 1]?.focus();
        }
    };

    const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Backspace" && !otp[index] && index > 0) {
            otpRefs.current[index - 1]?.focus();
        }
        if (e.key === "ArrowLeft" && index > 0) {
            otpRefs.current[index - 1]?.focus();
        }
        if (e.key === "ArrowRight" && index < otpLength - 1) {
            otpRefs.current[index + 1]?.focus();
        }
    };

    const handleOtpPaste = (e: React.ClipboardEvent<HTMLDivElement>) => {
        e.preventDefault();
        const pasted = e.clipboardData.getData("Text").replace(/\D/g, "");
        if (!pasted) return;

        const digits = pasted.split("").slice(0, otpLength);
        const filled = [...digits, ...Array(Math.max(otpLength - digits.length, 0)).fill("")].slice(0, otpLength);
        setOtp(filled);

        const lastIndex = Math.min(digits.length, otpLength) - 1;
        if (lastIndex >= 0) {
            otpRefs.current[lastIndex]?.focus();
        }
    };

    return (
        <Dialog
            open={open}
            onOpenChange={(isOpen) => {
                setOpen(isOpen);
                if (isOpen) {
                    setEmail(initialEmail || "");
                    setOtp(Array(otpLength).fill(""));
                    setStep("EMAIL");
                    setMessage(null);
                }
            }}
        >
            <DialogTrigger asChild>
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.97 }}>
                    <Button variant="outline" size="icon" className="text-destructive border-destructive">
                        <Pencil className="w-4 h-4" />
                    </Button>
                </motion.div>
            </DialogTrigger>

            <DialogContent
                className="
                sm:max-w-[420px] w-[92vw]
                max-h-[90svh] overflow-y-auto
                max-sm:!top-[12svh] max-sm:!translate-y-0   /* move a bit higher only on mobile */
                "
            >
                <DialogHeader>
                    <DialogTitle>{t("reservation.updateEmailTitle", "Update Email")}</DialogTitle>
                    <DialogDescription>
                        {isPrimary
                            ? t("reservation.updateEmailDesc", "Dear guest, we need to verify your E-Mail to create your personal profile.")
                            : t("reservation.updateSecondaryEmailDesc", "Add or update your secondary email.")}
                    </DialogDescription>
                </DialogHeader>

                <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="email">{t("billing.email")}</Label>
                        <Input
                            id="email"
                            type="email"
                            ref={emailInputRef}
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            disabled={step === "OTP"}
                            required
                        />
                    </div>

                    {isPrimary && step === "OTP" && (
                        <div className="space-y-2">
                            <Label>{t("common.enterOtp")}</Label>
                            <div
                                className="flex gap-3"
                                onPaste={handleOtpPaste}
                            >
                                {otp.map((digit, i) => (
                                    <motion.input
                                        key={i}
                                        ref={(el) => {
                                            otpRefs.current[i] = el;
                                        }}
                                        maxLength={1}
                                        value={digit}
                                        onChange={(e) => handleOtpChange(i, e.target.value)}
                                        onKeyDown={(e) => handleOtpKeyDown(i, e)}
                                        className="w-12 h-12 text-center text-lg font-bold rounded-md border border-input shadow focus:outline-none focus:ring-2 focus:ring-primary bg-background transition-all duration-150"
                                        animate={{ scale: digit ? 1.05 : 1 }}
                                        transition={{ type: "spring", stiffness: 300 }}
                                    />
                                ))}
                            </div>
                        </div>
                    )}

                    {message && <p className="text-blue-600 text-sm mt-1">{message}</p>}

                    <div className="flex justify-end gap-2 pt-4">
                        <DialogClose asChild>
                            <Button variant="ghost">{t("common.cancel", "Cancel")}</Button>
                        </DialogClose>
                        {isPrimary && step === "OTP" ? (
                            <Button variant="destructive" onClick={handleUpdate} disabled={loading}>
                                {t("common.update")}
                            </Button>
                        ) : (
                            <Button variant="destructive" onClick={handleContinue} disabled={loading}>
                                {t("common.continue")}
                            </Button>
                        )}
                    </div>
                </motion.div>
            </DialogContent>
        </Dialog>
    );
}
