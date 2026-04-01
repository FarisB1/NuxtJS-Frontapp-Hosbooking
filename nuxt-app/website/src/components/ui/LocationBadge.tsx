import { MapPin } from "lucide-react";

export function LocationBadge({ href, label }: { href: string; label: string }) {
    return (
        <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full border bg-background/85 backdrop-blur px-3 py-1.5 text-xs sm:text-sm font-medium shadow-sm hover:shadow-md ring-1 ring-black/5"
            title="Open in Google Maps"
        >
            <MapPin className="h-4 w-4 text-primary" />
            <span className="truncate max-w-[60vw]">{label}</span>
        </a>
    );
}
