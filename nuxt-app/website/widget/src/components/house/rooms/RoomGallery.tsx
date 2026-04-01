import { useState, useCallback, useEffect } from "react";
import {Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle} from "@/components/ui";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import {VisuallyHidden} from "@radix-ui/react-visually-hidden";

interface RoomImage {
    id: string;
    image: string;
}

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
    const [currentIndex, setCurrentIndex] = useState(0);

    const hasMultiple = images.length > 1;

    const handlePrev = useCallback(() => {
        setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
    }, [images.length]);

    const handleNext = useCallback(() => {
        setCurrentIndex((prev) => (prev + 1) % images.length);
    }, [images.length]);

    useEffect(() => {
        if (!open) return;
        const handleKey = (e: KeyboardEvent) => {
            if (e.key === "ArrowLeft") handlePrev();
            if (e.key === "ArrowRight") handleNext();
            if (e.key === "Escape") setOpen(false);
        };
        window.addEventListener("keydown", handleKey);
        return () => window.removeEventListener("keydown", handleKey);
    }, [open, handlePrev, handleNext]);

    if (!images.length) return null;

    return (
        <>
            {/* Display first image with arrows (in card) */}
            <div className={`relative aspect-[4/3] overflow-hidden rounded-xl bg-muted cursor-pointer ${className}`} onClick={() => setOpen(true)}>
                <motion.img
                    key={images[currentIndex].id}
                    src={baseUrl + images[currentIndex]}
                    alt="Room Image"
                    className="w-full h-full object-cover transition-all duration-300"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                />

                {hasMultiple && showControlsInline && (
                    <div className="absolute inset-0 flex items-center justify-between px-2">
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                handlePrev();
                            }}
                            className="bg-white/80 hover:bg-white rounded-full p-1 shadow transition"
                        >
                            <ChevronLeft size={22} />
                        </button>
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                handleNext();
                            }}
                            className="bg-white/80 hover:bg-white rounded-full p-1 shadow transition"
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
                <DialogContent className="sm:max-w-[1000px] max-w-full p-0 bg-transparent shadow-none">
                    <div className="relative rounded-2xl overflow-hidden shadow-2xl ring-1 ring-white/10 backdrop-blur-md bg-white/5">
                        <AnimatePresence mode="wait">
                            <motion.img
                                key={images[currentIndex].id}
                                src={baseUrl + images[currentIndex]}
                                alt="Gallery"
                                initial={{ opacity: 0, scale: 1.03 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 1.03 }}
                                transition={{ duration: 0.4, ease: "easeInOut" }}
                                className="w-full h-full object-contain rounded-2xl backdrop-blur-md"
                            />
                        </AnimatePresence>

                        {hasMultiple && (
                            <>
                                <button
                                    onClick={handlePrev}
                                    className="absolute top-1/2 left-3 -translate-y-1/2 bg-black/60 hover:bg-black/80 text-white rounded-full p-2 shadow-xl transition"
                                >
                                    <ChevronLeft size={24} />
                                </button>
                                <button
                                    onClick={handleNext}
                                    className="absolute top-1/2 right-3 -translate-y-1/2 bg-black/60 hover:bg-black/80 text-white rounded-full p-2 shadow-xl transition"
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
