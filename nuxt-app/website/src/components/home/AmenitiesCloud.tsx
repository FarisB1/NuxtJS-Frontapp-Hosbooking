import * as React from "react";

export interface Amenity {
    path: string;
    name: string;
}

interface AmenitiesCloudProps {
    items: Amenity[];
    initialCount?: number;
    tShowMore: (n: number) => string;
    tShowLess: string;
}

export default function AmenitiesCloud({
                                           items,
                                           initialCount = 12,
                                           tShowMore,
                                           tShowLess,
                                       }: AmenitiesCloudProps) {
    const [expanded, setExpanded] = React.useState(false);
    const list = expanded ? items : items.slice(0, initialCount);
    const remaining = Math.max(0, items.length - initialCount);

    return (
        <>
            <ul className="flex flex-wrap gap-2">
                {list.map((a) => (
                    <li key={`${a.path}-${a.name}`}>
                        <button
                            type="button"
                            className="
                inline-flex items-center gap-2 h-9 px-3 rounded-full
                border border-border bg-background/80 hover:bg-muted
                text-sm font-medium shadow-sm hover:shadow transition
              "
                            title={a.name}
                        >
              <span className="h-6 w-6 rounded-full bg-muted inline-flex items-center justify-center overflow-hidden">
                <img src={a.path} alt="" className="h-4 w-4 object-contain" />
              </span>
                            <span className="line-clamp-1">{a.name}</span>
                        </button>
                    </li>
                ))}
            </ul>

            {items.length > initialCount && (
                <div className="flex justify-center">
                    <button
                        onClick={() => setExpanded((v) => !v)}
                        className="mt-6 inline-flex items-center gap-2 rounded-full border border-border bg-background px-4 py-2 text-sm font-medium shadow-sm hover:shadow transition"
                    >
                        {expanded ? tShowLess : tShowMore(remaining)}
                    </button>
                </div>
            )}
        </>
    );
}
