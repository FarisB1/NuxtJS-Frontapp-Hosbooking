import { useState, useCallback, useEffect, useMemo } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";

// Accepts either {id,image} objects or plain strings
export type RoomImage = { id?: string | number; image?: string } | string;

interface RoomGalleryProps {
    images: RoomImage[];
    baseUrl: string;
    showControlsInline?: boolean;
    className?: string;
}

export default function RoomGallery({
                                        images,
                                        baseUrl,
                                        showControlsInline = false,
                                        className = "",
                                    }: RoomGalleryProps) {
    const [open, setOpen] = useState(false);
    const [i, setI] = useState(0);

    const hasMultiple = (images?.length ?? 0) > 1;

    const srcFor = useCallback(
        (img: RoomImage) => {
            const path =
                typeof img === "string"
                    ? img
                    : img.image ?? (typeof img.id === "string" ? img.id : String(img.id ?? ""));
            // Allow absolute URLs; otherwise prefix with baseUrl
            return /^https?:\/\//i.test(path) ? path : baseUrl + path;
        },
        [baseUrl]
    );

    const keyFor = useMemo(() => {
        const cur = images?.[i];
        return typeof cur === "string" ? cur : String(cur?.id ?? cur?.image ?? i);
    }, [images, i]);

    const prev = useCallback(() => setI((p) => (p - 1 + images.length) % images.length), [images.length]);
    const next = useCallback(() => setI((p) => (p + 1) % images.length), [images.length]);

    useEffect(() => {
        if (!open) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "ArrowLeft") prev();
            if (e.key === "ArrowRight") next();
            if (e.key === "Escape") setOpen(false);
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [open, prev, next]);

    if (!images || images.length === 0) return null;

    return (
        <>
            {/* Card image */}
            <div
                className={`relative overflow-hidden rounded-xl bg-muted cursor-pointer ${className}`}
                onClick={() => setOpen(true)}
            >
                <motion.img
                    key={keyFor}
                    src={srcFor(images[i])}
                    alt="Room image"
                    className="h-full w-full object-cover"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                />

                {hasMultiple && showControlsInline && (
                    <div className="pointer-events-none absolute inset-0 flex items-center justify-between px-2">
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                prev();
                            }}
                            className="pointer-events-auto rounded-full bg-white/80 p-1 shadow transition hover:bg-white"
                        >
                            <ChevronLeft size={22} />
                        </button>
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                next();
                            }}
                            className="pointer-events-auto rounded-full bg-white/80 p-1 shadow transition hover:bg-white"
                        >
                            <ChevronRight size={22} />
                        </button>
                    </div>
                )}
            </div>

            {/* Modal viewer */}
            <Dialog open={open} onOpenChange={setOpen}>
                <VisuallyHidden>
                    <DialogHeader>
                        <DialogTitle>Gallery</DialogTitle>
                        <DialogDescription>List of images</DialogDescription>
                    </DialogHeader>
                </VisuallyHidden>
                <DialogContent className="max-w-full p-0 sm:max-w-[1000px] bg-transparent shadow-none">
                    <div className="relative overflow-hidden rounded-2xl bg-white/5 shadow-2xl ring-1 ring-white/10 backdrop-blur-md">
                        <AnimatePresence mode="wait">
                            <motion.img
                                key={keyFor + "-modal"}
                                src={srcFor(images[i])}
                                alt="Gallery image"
                                initial={{ opacity: 0, scale: 1.03 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 1.03 }}
                                transition={{ duration: 0.4, ease: "easeInOut" }}
                                className="h-full w-full rounded-2xl object-contain"
                            />
                        </AnimatePresence>

                        {hasMultiple && (
                            <>
                                <button
                                    onClick={prev}
                                    className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-black/60 p-2 text-white shadow-xl transition hover:bg-black/80"
                                >
                                    <ChevronLeft size={24} />
                                </button>
                                <button
                                    onClick={next}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-black/60 p-2 text-white shadow-xl transition hover:bg-black/80"
                                >
                                    <ChevronRight size={24} />
                                </button>
                            </>
                        )}
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
}
