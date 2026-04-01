import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
    Dialog,
    DialogTrigger,
    DialogContent,
    Skeleton,
    DialogTitle,
    DialogDescription,
} from "@/components/ui";
import { ChevronLeft, ChevronRight} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";

interface ImageItem {
    id: string;
    image: string;
    isCover: boolean;
}
interface Props {
    images: ImageItem[];
}

export default function Gallery({ images }: Props) {
    const [open, setOpen] = useState(false);
    const [currentIndex, setCurrentIndex] = useState(0);

    const hasImages = Array.isArray(images) && images.length > 0;

    const { cover, thumbs } = useMemo(() => {
        if (!hasImages) return { cover: null as ImageItem | null, thumbs: [] as ImageItem[] };
        const coverImage = images.find((img) => img.isCover) || images[0];
        const rest = images.filter((img) => img.id !== coverImage.id);
        return { cover: coverImage, thumbs: rest.slice(0, 4) };
    }, [hasImages, images]);

    const handlePrev = useCallback(
        () => setCurrentIndex((prev) => (prev - 1 + (images.length || 1)) % (images.length || 1)),
        [images.length]
    );
    const handleNext = useCallback(
        () => setCurrentIndex((prev) => (prev + 1) % (images.length || 1)),
        [images.length]
    );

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

    const imgCache = useRef<Set<string>>(new Set()); // shared cache across all FadeImage instances

    const handleOpenGallery = (rightIndex: number) => {
        const image = rightIndex === -1 ? cover : thumbs[rightIndex];
        const absoluteIndex = image ? images.findIndex((img) => img.id === image.id) : -1;
        if (absoluteIndex >= 0) {
            setCurrentIndex(absoluteIndex);
            setOpen(true);
        }
    };

    return (
        <>
            <DesktopPreview
                hasImages={hasImages}
                cover={cover}
                thumbs={thumbs}
                images={images}
                onOpenGallery={handleOpenGallery}
                imgCache={imgCache}
            />
            <MobilePreview
                hasImages={hasImages}
                images={images}
                currentIndex={currentIndex}
                onPrev={handlePrev}
                onNext={handleNext}
                onOpen={() => setOpen(true)}
                imgCache={imgCache}
            />

            <Dialog open={open} onOpenChange={setOpen}>
                <DialogTrigger asChild />
                <DialogContent className="sm:max-w-[1000px] max-w-full p-0 bg-transparent shadow-none">
                    <VisuallyHidden>
                        <DialogTitle>Image Gallery</DialogTitle>
                        <DialogDescription>
                            Use arrow keys to navigate. Press Escape to close.
                        </DialogDescription>
                    </VisuallyHidden>
                    <div className="relative rounded-lg flex items-center justify-center bg-gradient-to-br from-black/50 via-gray-900/40 to-black/50 backdrop-blur-md p-1">
                        <AnimatePresence mode="wait">
                            {hasImages && (
                                <motion.img
                                    key={images[currentIndex].id}
                                    src={images[currentIndex].image}
                                    alt="Gallery"
                                    initial={{ opacity: 0, scale: 1.03 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 1.03 }}
                                    transition={{ duration: 0.4, ease: "easeInOut" }}
                                    className="w-full h-full object-contain rounded-lg shadow-lg"
                                    style={{ boxShadow: "0 0 12px rgba(255,255,255,0.15), 0 4px 20px rgba(0,0,0,0.3)" }}
                                />
                            )}
                        </AnimatePresence>

                        {hasImages && (
                            <>
                                <button
                                    onClick={handlePrev}
                                    className="absolute top-1/2 left-2 -translate-y-1/2 bg-white/80 hover:bg-white rounded-full p-2 shadow transition"
                                >
                                    <ChevronLeft size={24} />
                                </button>
                                <button
                                    onClick={handleNext}
                                    className="absolute top-1/2 right-2 -translate-y-1/2 bg-white/80 hover:bg-white rounded-full p-2 shadow transition"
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

/* -------------------- Subcomponents (hoisted + memoized) -------------------- */

const DesktopPreview = memo(function DesktopPreview(props: {
    hasImages: boolean;
    cover: ImageItem | null;
    thumbs: ImageItem[];
    images: ImageItem[];
    onOpenGallery: (rightIndex: number) => void;
    imgCache: React.MutableRefObject<Set<string>>;
}) {
    const { images, onOpenGallery, imgCache } = props;
    const [desktopIndex, setDesktopIndex] = useState(0);
    const next = () => setDesktopIndex((i) => (i + 1) % images.length);
    const prev = () => setDesktopIndex((i) => (i - 1 + images.length) % images.length);
    if (images.length > 4) {
        return (
            <motion.div className="hidden md:grid grid-cols-2 gap-2 rounded-2xl overflow-hidden">
                <div className="relative">
                    <FadeImage src={images[0].image} alt={'House Image'} cache={imgCache} />
                    <div className="absolute z-[1] bottom-0 bg-black/20 text-white h-full w-full"></div>
                </div>
                <div className={"grid grid-cols-2 gap-2"}>
                    <div className={"aspect-[4/3] object-cover relative overflow-hidden"}>
                        <FadeImage src={images[1].image} alt={'House Image'} cache={imgCache} />
                        <div className="absolute z-[10] bottom-0 bg-black/10 text-white h-full w-full"></div>
                    </div>
                    <div className={"aspect-[4/3] object-cover relative overflow-hidden"}>
                        <FadeImage src={images[2].image} alt={'House Image'} cache={imgCache} />
                        <div className="absolute z-[10] bottom-0 bg-black/10 text-white h-full w-full"></div>
                    </div>
                    <div className={"aspect-[4/3] object-cover relative overflow-hidden"}>
                        <FadeImage src={images[3].image} alt={'House Image'} cache={imgCache} />
                        <div className="absolute z-[10] bottom-0 bg-black/10 text-white h-full w-full"></div>
                    </div>
                    <div className={"aspect-[4/3] relative overflow-hidden object-cover"}>
                        <FadeImage src={images[4].image} alt={'House Image'} cache={imgCache} />
                        <div className="absolute z-[10] bottom-0 bg-black/10 text-white h-full w-full"></div>
                        <a
                            onClick={() => onOpenGallery(-1)}
                            className={"absolute z-[10] bottom-[10px] right-[10px] text-xs cursor-pointer hover:bg-gray-200 bg-white px-2 py-1 rounded-2xl"}>
                            View all Photo
                        </a>
                    </div>
                </div>
            </motion.div>
        )
    } else {
        return <div className="hidden md:block relative w-full mx-auto overflow-hidden rounded-2xl shadow-lg">
            <AnimatePresence mode="wait">
                <motion.img
                    key={desktopIndex}
                    src={images[desktopIndex].image}
                    alt=""
                    className="w-full aspect-6/2 object-cover"
                    initial={{ opacity: 0, x: 100 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -100 }}
                    transition={{ duration: 0.2 }}
                />
            </AnimatePresence>

            <button onClick={prev}
                className="absolute top-1/2 left-3 -translate-y-1/2 bg-white/80 hover:bg-white rounded-full p-1 shadow transition">
                <ChevronLeft size={22} />
            </button>

            <button onClick={next}
                className="absolute top-1/2 right-3 -translate-y-1/2 bg-white/80 hover:bg-white rounded-full p-1 shadow transition">
                <ChevronRight size={22} />
            </button>

        </div>
    }
});

const MobilePreview = memo(function MobilePreview(props: {
    hasImages: boolean;
    images: ImageItem[];
    currentIndex: number;
    onPrev: () => void;
    onNext: () => void;
    onOpen: () => void;
    imgCache: React.MutableRefObject<Set<string>>;
}) {
    const { images, currentIndex, onPrev, onNext, onOpen, imgCache } = props;
    return (
        <div className="block md:hidden relative">
            <div
                className="relative w-full aspect-[4/3] overflow-hidden rounded-xl bg-muted cursor-pointer group"
                onClick={onOpen}
            >
                <FadeImage src={images[currentIndex].image} alt={`Gallery ${currentIndex + 1}`} cache={imgCache} />

                <div className="absolute inset-0 flex items-center justify-between px-2">
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            onPrev();
                        }}
                        className="bg-white/80 hover:bg-white rounded-full p-1 shadow transition"
                    >
                        <ChevronLeft size={22} />
                    </button>
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            onNext();
                        }}
                        className="bg-white/80 hover:bg-white rounded-full p-1 shadow transition"
                    >
                        <ChevronRight size={22} />
                    </button>
                </div>
            </div>
        </div>
    );
});

/* -------------------- Utilities -------------------- */

function FadeImage({
                       src,
                       alt,
                       cache,
                   }: {
    src: string;
    alt: string;
    cache: React.MutableRefObject<Set<string>>;
}) {
    const [loaded, setLoaded] = useState<boolean>(() => cache.current.has(src));

    // If src changes, re-check cache
    useEffect(() => {
        if (cache.current.has(src)) {
            setLoaded(true);
        } else {
            setLoaded(false);
        }
    }, [src, cache]);

    return (
        <div className="w-full h-full overflow-hidden">
            {!loaded && <Skeleton className="w-full h-full" />}
            <motion.img
                src={src}
                alt={alt}
                initial={{ opacity: 0.2, scale: 1.05 }}
                animate={{ opacity: loaded ? 1 : 0, scale: 1 }}
                transition={{ duration: 0.4 }}
                onLoad={() => {
                    cache.current.add(src);
                    setLoaded(true);
                }}
                className="block w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-300"
                style={{ display: loaded ? "block" : "none" }}
            />
        </div>
    );
}

