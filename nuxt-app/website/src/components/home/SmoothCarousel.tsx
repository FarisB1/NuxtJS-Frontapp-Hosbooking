import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib";
import Lightbox, { LightboxImage } from "./Lightbox";

export type CarouselImage = LightboxImage

interface SmoothCarouselProps {
    images: CarouselImage[];
}

/* unified pageX extractor, fully typed */
function getPageX(e: MouseEvent | TouchEvent): number {
    if ("touches" in e && e.touches[0]) return e.touches[0].pageX;
    return (e as MouseEvent).pageX;
}

export default function SmoothCarousel({ images }: SmoothCarouselProps) {
    const trackRef = React.useRef<HTMLDivElement | null>(null);
    const [active, setActive] = React.useState(0);
    const [canPrev, setCanPrev] = React.useState(false);
    const [canNext, setCanNext] = React.useState(true);

    // lightbox state
    const [lightboxIndex, setLightboxIndex] = React.useState<number | null>(null);
    const openLightbox = (i: number) => setLightboxIndex(i);
    const closeLightbox = () => setLightboxIndex(null);

    // drag-to-scroll
    React.useEffect(() => {
        const el = trackRef.current;
        if (!el) return;

        let startX = 0;
        let startScrollLeft = 0;
        let isDown = false;

        const down = (e: MouseEvent | TouchEvent) => {
            isDown = true;
            startX = getPageX(e);
            startScrollLeft = el.scrollLeft;
        };
        const move = (e: MouseEvent | TouchEvent) => {
            if (!isDown) return;
            const x = getPageX(e);
            const walk = (x - startX) * 1.1;
            el.scrollLeft = startScrollLeft - walk;
        };
        const up = () => { isDown = false; };

        el.addEventListener("mousedown", down);
        el.addEventListener("mousemove", move);
        el.addEventListener("mouseleave", up);
        el.addEventListener("mouseup", up);
        el.addEventListener("touchstart", down, { passive: true });
        el.addEventListener("touchmove", move, { passive: true });
        el.addEventListener("touchend", up);

        return () => {
            el.removeEventListener("mousedown", down);
            el.removeEventListener("mousemove", move);
            el.removeEventListener("mouseleave", up);
            el.removeEventListener("mouseup", up);
            el.removeEventListener("touchstart", down);
            el.removeEventListener("touchmove", move);
            el.removeEventListener("touchend", up);
        };
    }, []);

    const computeEdges = React.useCallback(() => {
        const el = trackRef.current;
        if (!el) return;

        setCanPrev(el.scrollLeft > 2);
        setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 2);

        const firstChild = el.firstElementChild as HTMLElement | null;
        const cardWidth = firstChild?.clientWidth ?? el.clientWidth * 0.7;
        const gap = 16; // matches gap-4
        const index = Math.round(el.scrollLeft / (cardWidth + gap));
        const clamped = Math.max(0, Math.min(images.length - 1, index));
        setActive(clamped);
    }, [images.length]);

    React.useEffect(() => {
        const el = trackRef.current;
        if (!el) return;
        computeEdges();
        const onScroll = () => computeEdges();
        el.addEventListener("scroll", onScroll, { passive: true });
        const ro = new ResizeObserver(computeEdges);
        ro.observe(el);
        return () => {
            el.removeEventListener("scroll", onScroll);
            ro.disconnect();
        };
    }, [computeEdges]);

    const scrollByCards = (dir: -1 | 1) => {
        const el = trackRef.current;
        if (!el) return;
        const amount = el.clientWidth * 0.9 * dir;
        el.scrollBy({ left: amount, behavior: "smooth" });
    };

    return (
        <div className="relative">
            {canPrev && (
                <div className="pointer-events-none absolute left-0 top-0 h-full w-10 sm:w-16 z-10 bg-gradient-to-r from-background to-transparent rounded-l-3xl" />
            )}
            {canNext && (
                <div className="pointer-events-none absolute right-0 top-0 h-full w-10 sm:w-16 z-10 bg-gradient-to-l from-background to-transparent rounded-r-3xl" />
            )}

            <div
                ref={trackRef}
                className="
          flex gap-4 sm:gap-5 overflow-x-auto scroll-smooth
          snap-x snap-mandatory
          [scrollbar-width:none] [&::-webkit-scrollbar]:hidden
          rounded-3xl py-1
        "
            >
                {images.map((img, i) => (
                    <figure
                        key={`${img.file}-${i}`}
                        className="
              snap-start shrink-0 cursor-zoom-in select-none
              min-w-[88%] xs:min-w-[76%] sm:min-w-[60%] md:min-w-[48%] lg:min-w-[38%] xl:min-w-[32%]
              rounded-3xl overflow-hidden border border-border bg-card shadow-sm
              hover:shadow-md transition
            "
                        title={img.caption || `Image ${i + 1}`}
                        onClick={() => openLightbox(i)}
                    >
                        <img
                            src={img.file}
                            alt={img.caption || `Gallery ${i + 1}`}
                            loading="lazy"
                            className="w-full h-60 sm:h-72 md:h-80 object-cover"
                        />
                    </figure>
                ))}
            </div>

            <div className="absolute inset-y-0 right-2 sm:right-4 flex items-center gap-2 z-20">
                {canPrev && (
                    <button
                        type="button"
                        onClick={() => scrollByCards(-1)}
                        aria-label="Prev"
                        className="hidden sm:inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-background shadow-sm hover:shadow transition"
                    >
                        <ChevronLeft className="h-4 w-4" />
                    </button>
                )}
                {canNext && (
                    <button
                        type="button"
                        onClick={() => scrollByCards(1)}
                        aria-label="Next"
                        className="hidden sm:inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-background shadow-sm hover:shadow transition"
                    >
                        <ChevronRight className="h-4 w-4" />
                    </button>
                )}
            </div>

            <div className="flex justify-center gap-1.5 mt-4">
                {images.map((_, i) => (
                    <span
                        key={i}
                        className={cn("h-1.5 rounded-full transition-all", i === active ? "w-6 bg-foreground/80" : "w-2 bg-border")}
                        aria-hidden
                    />
                ))}
            </div>

            <Lightbox
                images={images}
                index={lightboxIndex}
                onClose={closeLightbox}
                onPrev={() =>
                    setLightboxIndex((i) => (i == null ? null : (i + images.length - 1) % images.length))
                }
                onNext={() =>
                    setLightboxIndex((i) => (i == null ? null : (i + 1) % images.length))
                }
            />
        </div>
    );
}
