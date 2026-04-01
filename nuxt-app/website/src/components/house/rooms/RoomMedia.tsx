// components/house/RoomMedia.tsx
import * as React from "react";
import { ChevronLeft, ChevronRight, Image as ImageIcon } from "lucide-react";
import { Dialog, DialogContent } from "@/components/ui";

export type RoomImage = { id?: number | string; image?: string } | string;

function getSrc(img: RoomImage, baseUrl: string): string {
    if (typeof img === "string") {
        return /^https?:\/\//i.test(img) ? img : baseUrl + img;
    }
    const path = img.image ?? (typeof img.id === "string" ? img.id : String(img.id ?? ""));
    return /^https?:\/\//i.test(path) ? path : baseUrl + path;
}

type RoomMediaProps = {
    images?: RoomImage[];
    baseUrl: string;
    className?: string;
    aspectClass?: string; // e.g. "aspect-[16/9]" (default) or "md:aspect-[21/9]"
    enableLightbox?: boolean;
};

const RoomMedia: React.FC<RoomMediaProps> = ({
                                                 images,
                                                 baseUrl,
                                                 className = "",
                                                 aspectClass = "aspect-[16/9] md:aspect-[21/9]",
                                                 enableLightbox = true,
                                             }) => {
    const list = Array.isArray(images) ? images : [];
    const total = list.length;
    const hasImages = total > 0;

    const [i, setI] = React.useState(0);
    const prev = () => setI((p) => (p - 1 + (total || 1)) % (total || 1));
    const next = () => setI((p) => (p + 1) % (total || 1));

    const [open, setOpen] = React.useState(false);

    return (
        <>
            <div
                className={`relative w-full overflow-hidden rounded-xl bg-muted ${aspectClass} ${className}`}
                onClick={() => enableLightbox && hasImages && setOpen(true)}
            >
                {hasImages ? (
                    <>
                        <img
                            src={getSrc(list[i], baseUrl)}
                            alt="Room"
                            className="absolute inset-0 h-full w-full object-cover"
                        />

                        {total > 1 && (
                            <>
                                <button
                                    type="button"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        prev();
                                    }}
                                    className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-black/60 p-2 text-white shadow transition hover:bg-black/80"
                                    aria-label="Previous"
                                >
                                    <ChevronLeft className="h-5 w-5" />
                                </button>
                                <button
                                    type="button"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        next();
                                    }}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-black/60 p-2 text-white shadow transition hover:bg-black/80"
                                    aria-label="Next"
                                >
                                    <ChevronRight className="h-5 w-5" />
                                </button>

                                <div className="absolute bottom-2 right-2 rounded-md bg-black/55 px-2 py-0.5 text-xs font-medium text-white">
                                    {i + 1} / {total}
                                </div>
                            </>
                        )}
                    </>
                ) : (
                    <div className="absolute inset-0 grid place-items-center text-muted-foreground">
                        <ImageIcon className="h-8 w-8" />
                    </div>
                )}
            </div>

            {/* Lightbox */}
            {enableLightbox && hasImages && (
                <Dialog open={open} onOpenChange={setOpen}>
                    <DialogContent className="max-w-full bg-transparent p-0 shadow-none sm:max-w-[1000px]">
                        <div className="relative overflow-hidden rounded-2xl bg-white/5 shadow-2xl ring-1 ring-white/10 backdrop-blur-md">
                            <img
                                src={getSrc(list[i], baseUrl)}
                                alt="Room large"
                                className="h-full w-full rounded-2xl object-contain"
                            />
                            {total > 1 && (
                                <>
                                    <button
                                        onClick={prev}
                                        className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-black/60 p-2 text-white shadow-xl transition hover:bg-black/80"
                                    >
                                        <ChevronLeft className="h-6 w-6" />
                                    </button>
                                    <button
                                        onClick={next}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-black/60 p-2 text-white shadow-xl transition hover:bg-black/80"
                                    >
                                        <ChevronRight className="h-6 w-6" />
                                    </button>
                                </>
                            )}
                        </div>
                    </DialogContent>
                </Dialog>
            )}
        </>
    );
};

export default RoomMedia;
