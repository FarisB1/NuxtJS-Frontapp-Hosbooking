import {
    Button,
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from "@/components/ui";
import { useTranslation } from "react-i18next";
import {
    CameraIcon,
    UploadCloud,
    Camera,
    X,
    CheckCircle2,
    ScanIcon,
    ArrowLeft,
    Info,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useDropzone } from "react-dropzone";
import { uploadPassportImage } from "@/api";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "sonner";
import type { Traveller } from "@/api";
import passportSample from "@/assets/passport-sample.png";

interface Props {
    travellerId: string;
    onSuccess?: (updatedTraveller?: Partial<Traveller>) => void;
}

type Step = "intro" | "method" | "upload" | "camera";
type Status = "idle" | "uploading" | "success" | "error";

function MethodCard({
                        icon: Icon,
                        title,
                        subtitle,
                        onClick,
                    }: {
    icon: React.ComponentType<{ className?: string }>;
    title: string;
    subtitle?: string;
    onClick: () => void;
}) {
    return (
        <button
            type="button"
            onClick={onClick}
            className={[
                "group relative w-full text-left rounded-2xl",
                "border border-border/60 bg-card p-6 sm:p-8", // more padding
                "shadow-sm hover:shadow-lg transition",
                "focus:outline-none focus:ring-2 focus:ring-primary/60",
                "min-h-[140px] sm:min-h-[160px]", // bigger height
            ].join(" ")}
        >
            <div className="flex items-center gap-5">
                <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-primary/10 group-hover:bg-primary/15">
                    <Icon className="h-7 w-7 text-primary" />
                </div>

                <div className="flex-1">
                    <div className="text-lg sm:text-xl font-semibold text-foreground">
                        {title}
                    </div>
                    {subtitle && (
                        <div className="text-sm text-muted-foreground mt-1 leading-snug">
                            {subtitle}
                        </div>
                    )}
                </div>

                <svg
                    className="h-5 w-5 text-muted-foreground/70 group-hover:text-foreground transition shrink-0"
                    viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"
                >
                    <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707A1 1 0 118.707 5.293l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                </svg>
            </div>
        </button>
    );
}

export default function PassportScanDialog({ travellerId, onSuccess }: Props) {
    const { t } = useTranslation();

    const [step, setStep] = useState<Step>("intro");
    const [status, setStatus] = useState<Status>("idle");
    const [open, setOpen] = useState(false);
    const [error, setError] = useState("");
    const [capturedImage, setCapturedImage] = useState<string | null>(null);
    const [cameraReady, setCameraReady] = useState(false);

    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);

    // Reset state when modal closes
    useEffect(() => {
        if (!open) {
            setError("");
            setCapturedImage(null);
            setStatus("idle");
            setStep("intro");
            const stream = videoRef.current?.srcObject as MediaStream;
            stream?.getTracks().forEach((track) => track.stop());
        }
    }, [open]);

    // Start/stop camera
    useEffect(() => {
        let stream: MediaStream | undefined;

        const startCamera = async () => {
            try {
                stream = await navigator.mediaDevices.getUserMedia({
                    video: {
                        facingMode: { ideal: "environment" },
                        width: { ideal: 1280 },
                        height: { ideal: 720 },
                    },
                    audio: false,
                });
                if (videoRef.current) {
                    videoRef.current.srcObject = stream;
                    const onReady = () => setCameraReady(true);
                    videoRef.current.addEventListener("loadedmetadata", onReady, {
                        once: true,
                    });
                }
            } catch {
                setError(
                    t(
                        "traveller.cameraPermissionError",
                        "Unable to access camera. Please check your browser or device permissions."
                    )
                );
            }
        };

        if (step === "camera") {
            setCameraReady(false);
            startCamera();
        }

        return () => {
            stream?.getTracks().forEach((track) => track.stop());
        };
    }, [step, t]);

    const handleCapture = () => {
        const canvas = canvasRef.current;
        const video = videoRef.current;
        if (video && canvas) {
            const ctx = canvas.getContext("2d");
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            ctx?.drawImage(video, 0, 0, canvas.width, canvas.height);
            setCapturedImage(canvas.toDataURL("image/png"));
        }
    };

    const handleUpload = async (base64: string) => {
        setError("");
        setStatus("uploading");
        const result = await uploadPassportImage({ id: travellerId, passport: base64 });

        if (result.success) {
            setStatus("success");
            toast.success(t("traveller.uploadSuccess", "Passport uploaded successfully"));
            setTimeout(() => {
                setOpen(false);
                onSuccess?.(result.data);
            }, 1200);
        } else {
            setStatus("error");
            setError(result.message || t("common.unExpectedError", "Unexpected error"));
        }
    };

    // Dropzone
    const MAX_SIZE = 6 * 1024 * 1024; // 6MB
    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        accept: { "image/*": [] },
        maxSize: MAX_SIZE,
        multiple: false,
        onDrop(files) {
            const reader = new FileReader();
            reader.onloadend = () => setCapturedImage(reader.result as string);
            reader.readAsDataURL(files[0]);
        },
        onDropRejected(rejections) {
            const r = rejections[0];
            if (r?.errors?.[0]?.code === "file-too-large") {
                toast.error(t("common.fileTooLarge", "File is too large (max 6MB)."));
            } else {
                toast.error(t("common.invalidFile", "Please upload a valid image file."));
            }
        },
    });

    // Back button logic
    const canGoBack = step === "method" || step === "camera" || step === "upload";
    const goBack = () => {
        if (step === "camera" || step === "upload") setStep("method");
        else if (step === "method") setStep("intro");
    };

    return (
        <>
            <Button
                variant="outline"
                className="flex-1 h-11 text-sm border-primary hover:shadow-xl hover:border-primary/80 hover:bg-primary/10 hover:scale-[1.05] transition-all duration-200 animate-glow font-semibold rounded-lg group flex items-center justify-center gap-1"
                onClick={() => {
                    setStep("intro");
                    setCapturedImage(null);
                    setOpen(true);
                }}
            >
                <ScanIcon className="w-4 h-4 transition-transform group-hover:rotate-3" />
                {t("traveller.scanPassport")}
            </Button>

            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent
                    className="sm:max-w-3xl w-full max-h-[90vh] flex flex-col p-0"
                    aria-describedby="passport-scan-description"
                    onPointerDownOutside={(e) => {
                        if (step === "camera" || status === "uploading") e.preventDefault();
                    }}
                >
                    {/* Header with optional Back button */}
                    <DialogHeader className="px-5 py-4 border-b bg-muted/30 flex flex-row items-center gap-3">
                        {canGoBack && (
                            <Button
                                variant="ghost"
                                size="sm"
                                className="px-2 -ml-2"
                                onClick={goBack}
                                disabled={status === "uploading"}
                            >
                                <ArrowLeft className="w-4 h-4 mr-1" />
                                {t("common.back")}
                            </Button>
                        )}
                        <div className="flex-1">
                            <DialogTitle className="text-lg font-semibold">
                                {t("traveller.scanPassportTitle") || "Scan your passport"}
                            </DialogTitle>
                            <DialogDescription id="passport-scan-description" className="sr-only">
                                {t(
                                    "traveller.scanInstruction",
                                    "Please upload a clear image of your passport or take a picture using your device camera."
                                )}
                            </DialogDescription>
                        </div>
                    </DialogHeader>

                    <AnimatePresence mode="wait">
                        <motion.div
                            key={`${step}-${status}`}
                            initial={{ opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -12 }}
                            transition={{ duration: 0.25 }}
                            className="flex-1 overflow-y-auto p-5 space-y-4"
                        >
                            {/* Success */}
                            {status === "success" && (
                                <div className="flex flex-col items-center justify-center h-full text-center">
                                    <motion.div
                                        initial={{ scale: 0.8, opacity: 0 }}
                                        animate={{
                                            scale: [0.8, 1.05, 1],
                                            opacity: 1,
                                            boxShadow: [
                                                "0 0 0 0 rgba(34,197,94,0.0)",
                                                "0 0 0 12px rgba(34,197,94,0.15)",
                                                "0 0 0 0 rgba(34,197,94,0.0)",
                                            ],
                                        }}
                                        transition={{ duration: 1.1 }}
                                        className="rounded-full p-4 bg-green-100 text-green-600"
                                    >
                                        <CheckCircle2 className="w-14 h-14" />
                                    </motion.div>
                                    <p className="mt-4 font-semibold">
                                        {t("traveller.uploadSuccess", "Passport uploaded successfully")}
                                    </p>
                                </div>
                            )}

                            {/* Intro */}
                            {status !== "success" && step === "intro" && (
                                <div className="space-y-4 text-center">
                                    <img
                                        src={passportSample}
                                        alt="Scan"
                                        className="mx-auto w-full max-w-xs rounded-lg shadow"
                                    />
                                    <p className="text-muted-foreground text-sm leading-relaxed">
                                        {t("traveller.scanInstruction") ||
                                            "Please upload a clear image of your passport or take a picture using your device camera."}
                                    </p>
                                    <Button className="w-full" onClick={() => setStep("method")}>
                                        {t("common.continue") || "Continue"}
                                    </Button>
                                </div>
                            )}

                            {/* Method choice */}
                            {status !== "success" && step === "method" && (
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 w-full">
                                    <MethodCard
                                        icon={(props) => (
                                            <div className="p-3 rounded-full bg-purple-500/10 flex items-center justify-center">
                                                <Camera className="w-8 h-8 text-purple-500" strokeWidth={2.5} {...props} />
                                            </div>
                                        )}
                                        title={t("traveller.useCamera", "Use Camera")}
                                        subtitle={t("traveller.takePhoto", "Take a photo with your device")}
                                        onClick={() => setStep("camera")}
                                    />

                                    <MethodCard
                                        icon={(props) => (
                                            <div className="p-3 rounded-full bg-purple-500/10 flex items-center justify-center">
                                                <UploadCloud className="w-8 h-8 text-purple-500" strokeWidth={2.5} {...props} />
                                            </div>
                                        )}
                                        title={t("traveller.uploadImage", "Upload Image")}
                                        subtitle={t("traveller.selectFile")}
                                        onClick={() => setStep("upload")}
                                    />
                                </div>
                            )}

                            {/* Upload – improved UI */}
                            {status !== "success" && step === "upload" && (
                                <div className="space-y-4">
                                    {!capturedImage ? (
                                        <div
                                            {...getRootProps()}
                                            className={[
                                                "relative rounded-xl border-2 border-dashed p-8 sm:p-10 text-center cursor-pointer transition",
                                                "bg-muted/40 hover:bg-muted/60",
                                                isDragActive ? "border-primary" : "border-border/70",
                                                "shadow-sm hover:shadow-md",
                                            ].join(" ")}
                                        >
                                            <input {...getInputProps()} />
                                            <UploadCloud className="w-8 h-8 mx-auto mb-3 text-primary" />
                                            <p className="font-medium">
                                                {t("common.dragDrop", "Drag & drop or click to select image")}
                                            </p>
                                            <p className="text-xs text-muted-foreground mt-1">
                                                JPG, PNG • Max 6MB
                                            </p>

                                            <div className="mt-4 inline-flex items-center gap-2 text-xs text-muted-foreground">
                                                <Info className="w-3.5 h-3.5" />
                                                <span>
                          {t(
                              "traveller.uploadHint",
                              "Make sure the photo is sharp, flat, and readable."
                          )}
                        </span>
                                            </div>

                                            <div className="absolute inset-0 rounded-xl pointer-events-none" />
                                        </div>
                                    ) : (
                                        <div className="space-y-4">
                                            <img
                                                src={capturedImage}
                                                className="w-full rounded-xl border shadow-md"
                                                alt="Preview"
                                            />
                                            <div className="grid grid-cols-2 gap-2 sticky bottom-0 bg-background p-2 rounded-b-xl">
                                                <Button variant="outline" onClick={() => setCapturedImage(null)}>
                                                    <X className="w-4 h-4 mr-1" />
                                                    {t("common.reupload") || "Re-upload"}
                                                </Button>
                                                <Button
                                                    onClick={() => capturedImage && handleUpload(capturedImage)}
                                                    disabled={status === "uploading"}
                                                >
                                                    <UploadCloud className="w-4 h-4 mr-1" />
                                                    {status === "uploading"
                                                        ? t("common.loading", "Loading...")
                                                        : t("traveller.upload") || "Upload"}
                                                </Button>
                                            </div>
                                        </div>
                                    )}

                                    {/* Quick switch back to method */}
                                    {!capturedImage && (
                                        <Button
                                            variant="ghost"
                                            className="w-full"
                                            onClick={() => setStep("method")}
                                        >
                                            <ArrowLeft className="w-4 h-4 mr-1" />
                                            {t("common.back")}
                                        </Button>
                                    )}
                                </div>
                            )}

                            {/* Camera */}
                            {status !== "success" && step === "camera" && (
                                <div className="flex flex-col items-center gap-4">
                                    {!cameraReady && !capturedImage && (
                                        <div className="w-full aspect-video rounded-lg bg-muted animate-pulse" />
                                    )}

                                    <video
                                        ref={videoRef}
                                        autoPlay
                                        playsInline
                                        muted
                                        className={`w-full rounded-lg aspect-video bg-black ${
                                            cameraReady ? "block" : "hidden"
                                        }`}
                                    />

                                    <canvas ref={canvasRef} className="hidden" />

                                    {!capturedImage ? (
                                        <div className="sticky bottom-0 left-0 right-0 w-full bg-background p-2">
                                            <Button
                                                onClick={handleCapture}
                                                className="w-full gap-2"
                                                disabled={!cameraReady}
                                            >
                                                <CameraIcon className="w-4 h-4" />
                                                {cameraReady
                                                    ? t("traveller.capture") || "Capture"
                                                    : t("common.loading", "Loading...")}
                                            </Button>

                                            <Button
                                                variant="ghost"
                                                className="w-full mt-2"
                                                onClick={() => setStep("method")}
                                            >
                                                <ArrowLeft className="w-4 h-4 mr-1" />
                                                {t("common.back")}
                                            </Button>
                                        </div>
                                    ) : (
                                        <>
                                            <img
                                                src={capturedImage}
                                                alt="Preview"
                                                className="w-full rounded-lg border shadow-md"
                                            />
                                            <div className="grid grid-cols-2 gap-2 sticky bottom-0 left-0 right-0 bg-background p-2">
                                                <Button variant="outline" onClick={() => setCapturedImage(null)}>
                                                    <Camera className="w-4 h-4 mr-1" />
                                                    {t("traveller.retake") || "Re-Take"}
                                                </Button>
                                                <Button
                                                    onClick={() => capturedImage && handleUpload(capturedImage)}
                                                    disabled={status === "uploading"}
                                                >
                                                    <UploadCloud className="w-4 h-4 mr-1" />
                                                    {status === "uploading"
                                                        ? t("common.loading", "Loading...")
                                                        : t("traveller.upload") || "Upload"}
                                                </Button>
                                            </div>

                                            <Button
                                                variant="ghost"
                                                className="w-full"
                                                onClick={() => setStep("method")}
                                            >
                                                <ArrowLeft className="w-4 h-4 mr-1" />
                                                {t("common.back")}
                                            </Button>
                                        </>
                                    )}
                                </div>
                            )}

                            {!!error && (
                                <p className="text-sm text-red-500 text-center">{error}</p>
                            )}
                        </motion.div>
                    </AnimatePresence>
                </DialogContent>
            </Dialog>
        </>
    );
}
