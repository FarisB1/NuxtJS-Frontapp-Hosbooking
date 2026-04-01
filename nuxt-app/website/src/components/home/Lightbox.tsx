import * as React from "react";
import { X, ChevronLeft, ChevronRight } from "lucide-react";

export interface LightboxImage {
    file: string;
    caption?: string;
}

interface LightboxProps {
    images: LightboxImage[];
    index: number | null;
    onClose: () => void;
    onPrev: () => void;
    onNext: () => void;
}

export default function Lightbox({ images, index, onClose, onPrev, onNext }: LightboxProps) {
    const img = index == null ? null : images[index];

    // Close/arrow keys
    React.useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (index == null) return;
            if (e.key === "Escape") onClose();
            if (e.key === "ArrowLeft") onPrev();
            if (e.key === "ArrowRight") onNext();
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [index, onClose, onPrev, onNext]);

    // Lock body scroll while open
    React.useEffect(() => {
        if (index == null) return;
        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        return () => { document.body.style.overflow = prevOverflow; };
    }, [index]);

    // Basic swipe inside lightbox
    const startX = React.useRef<number | null>(null);
    const onTouchStart = (e: React.TouchEvent) => { startX.current = e.touches[0]?.clientX ?? null; };
    const onTouchEnd = (e: React.TouchEvent) => {
        if (startX.current == null) return;
        const dx = (e.changedTouches[0]?.clientX ?? startX.current) - startX.current;
        if (dx > 40) onPrev();
        if (dx < -40) onNext();
        startX.current = null;
    };

    if (index == null || !img) return null;

    return (
        <div
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            onClick={onClose}
        >
            <div
                className="relative max-w-6xl w-full"
                onClick={(e) => e.stopPropagation()}
                onTouchStart={onTouchStart}
                onTouchEnd={onTouchEnd}
            >
                <img
                    src={img.file}
                    alt={img.caption || "Preview"}
                    className="w-full max-h-[80vh] object-contain rounded-2xl"
                />

                {!!img.caption && (
                    <div className="mt-3 text-center text-sm text-white/90">{img.caption}</div>
                )}

                <button
                    aria-label="Close"
                    onClick={onClose}
                    className="absolute -top-3 -right-3 h-10 w-10 rounded-full bg-white text-black shadow hover:scale-105 transition inline-flex items-center justify-center"
                >
                    <X className="h-5 w-5" />
                </button>

                <button
                    aria-label="Prev"
                    onClick={onPrev}
                    className="absolute top-1/2 -translate-y-1/2 -left-3 h-11 w-11 rounded-full bg-white text-black shadow hover:scale-105 transition inline-flex items-center justify-center"
                >
                    <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                    aria-label="Next"
                    onClick={onNext}
                    className="absolute top-1/2 -translate-y-1/2 -right-3 h-11 w-11 rounded-full bg-white text-black shadow hover:scale-105 transition inline-flex items-center justify-center"
                >
                    <ChevronRight className="h-5 w-5" />
                </button>
            </div>
        </div>
    );
}
