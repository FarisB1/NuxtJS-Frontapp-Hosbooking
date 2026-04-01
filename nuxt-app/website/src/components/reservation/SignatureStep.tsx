import { useEffect, useRef, useState, useCallback } from "react";
import SignatureCanvas from "react-signature-canvas";
import { Button } from "@/components/ui";
import { Trash2, Upload, CheckCircle, RotateCcw, AlertTriangle, CornerUpLeft } from "lucide-react";
import { useTranslation } from "react-i18next";
import { motion, AnimatePresence } from "framer-motion";

interface SignatureStepProps {
  signatureUrl?: string;
  onDrawSubmit: (dataUrl: string) => void;
  onDeleteSignature?: () => void | Promise<void>;
  /** Hide/show the Re-sign button (default: false = hidden) */
  allowResign?: boolean;
}

export default function SignatureStep({
                                        signatureUrl,
                                        onDrawSubmit,
                                        onDeleteSignature,
                                        allowResign = false,
                                      }: SignatureStepProps) {
  const { t } = useTranslation();
  const sigRef = useRef<SignatureCanvas>(null);

  const [mode, setMode] = useState<"view" | "draw">(signatureUrl ? "view" : "draw");
  const [canSubmit, setCanSubmit] = useState(false);
  const isSigned = Boolean(signatureUrl);

  const hasResign = !!allowResign;
  const hasDelete = !!onDeleteSignature;
  const actionsCols = hasResign && hasDelete ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-1";

  useEffect(() => setMode(signatureUrl ? "view" : "draw"), [signatureUrl]);

  const checkValid = useCallback(() => {
    const ok = !!sigRef.current && !sigRef.current.isEmpty();
    setCanSubmit(ok);
  }, []);

  const handleClear = () => {
    sigRef.current?.clear();
    setCanSubmit(false);
  };

  const handleSubmit = () => {
    if (!sigRef.current || sigRef.current.isEmpty()) return;
    const dataUrl = sigRef.current.getCanvas().toDataURL("image/png");
    onDrawSubmit(dataUrl);
  };

  // go back to the previous (already saved) signature
  const cancelResign = () => {
    setMode("view"); // signatureUrl still points to the old signature
    // (optional) also clear whatever the user scribbled
    setTimeout(() => sigRef.current?.clear(), 0);
    setCanSubmit(false);
  };

  const StatusRow = (
    <div
      className={[
        "rounded-xl border px-3 py-2 text-[13px] sm:text-sm",
        isSigned
          ? "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/40 dark:bg-emerald-900/20 dark:text-emerald-200"
          : "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900/40 dark:bg-amber-900/20 dark:text-amber-200",
      ].join(" ")}
    >
      <div className="flex items-center gap-2">
        {isSigned ? <CheckCircle className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
        <span className="font-medium">
          {isSigned
            ? t("signature.common.verified", "Signed")
            : t("signature.missing", "Not signed")}
        </span>
      </div>
    </div>
  );

  return (
    <div>
      <AnimatePresence mode="wait">
        {mode === "view" && isSigned ? (
          <motion.div
            key="preview"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            className="space-y-4"
          >
            <div className="rounded-lg overflow-hidden bg-white p-2 mx-auto border max-w-sm hover:shadow-md transition">
              <img
                src={signatureUrl}
                alt="Signature Preview"
                className="w-full max-h-[220px] object-contain rounded-md"
              />
            </div>

            {(hasResign || hasDelete) && (
              <div className={`grid ${actionsCols} gap-3`}>
                {hasResign && (
                  <Button
                    variant="outline"
                    onClick={() => {
                      setMode("draw");
                      setTimeout(() => sigRef.current?.clear(), 0);
                      setCanSubmit(false);
                    }}
                    className="h-10 sm:h-11 w-full text-sm px-3 whitespace-nowrap"
                  >
                    <RotateCcw className="w-4 h-4 mr-1" />
                    <span className="md:inline">{t("signature.reSign", "Re-sign")}</span>
                  </Button>
                )}

                {hasDelete && (
                  <Button
                    variant="destructive"
                    onClick={onDeleteSignature}
                    className="h-10 sm:h-11 w-full text-sm px-3 whitespace-nowrap"
                  >
                    <Trash2 className="w-4 h-4 mr-1" />
                    <span className="md:inline">{t("common.delete", "Delete")}</span>
                  </Button>
                )}
              </div>
            )}

            {StatusRow}
          </motion.div>
        ) : (
          <motion.div
            key="canvas"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.18 }}
            className="space-y-5"
          >
            {/* If we came from an existing signature, offer a quick back button */}
            {signatureUrl && (
              <div className="flex justify-end">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={cancelResign}
                  className="h-9 px-2 text-xs"
                >
                  <CornerUpLeft className="w-4 h-4 mr-1" />
                  {t("signature.cancelResign", "Back to previous signature")}
                </Button>
              </div>
            )}

            <div className="border rounded-lg overflow-hidden shadow-sm bg-background">
              <SignatureCanvas
                penColor="black"
                ref={sigRef}
                onEnd={checkValid}
                canvasProps={{
                  className:
                    "w-full h-[160px] sm:h-[190px] md:h-[210px] bg-white rounded-md cursor-crosshair",
                }}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Button
                variant="outline"
                onClick={handleClear}
                className="h-10 sm:h-11 w-full px-3 text-sm whitespace-nowrap"
              >
                <Trash2 className="w-4 h-4 mr-1" />
                <span className="hidden md:inline">{t("signature.clearButton", "Clear")}</span>
              </Button>

              <Button
                onClick={handleSubmit}
                disabled={!canSubmit}
                className="h-10 sm:h-11 w-full px-3 text-sm whitespace-nowrap"
              >
                <Upload className="w-4 h-4 mr-1" />
                {t("common.save", "Save")}
              </Button>
            </div>

            {StatusRow}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
