import { Card, Skeleton } from "@/components/ui";

export default function Skeletons() {
    return (
        <div className="grid gap-6 mt-5">
            {Array.from({ length: 2 }).map((_, idx) => (
                <Card
                    key={idx}
                    className="p-4 flex flex-col md:flex-row gap-4 bg-[color:var(--card)] text-[color:var(--card-foreground)] shadow-sm"
                >
                    {/* Image placeholder */}
                    <Skeleton className="w-full md:w-44 h-40 rounded-lg bg-[color:var(--muted)] animate-pulse" />

                    {/* Text placeholders */}
                    <div className="flex-1 space-y-3">
                        <Skeleton className="h-6 w-1/2 bg-[color:var(--muted)]" />
                        <Skeleton className="h-4 w-1/3 bg-[color:var(--muted)]" />
                        <Skeleton className="h-4 w-full bg-[color:var(--muted)]" />
                        <div className="flex gap-2 mt-2">
                            <Skeleton className="w-12 h-5 rounded-full bg-[color:var(--muted)]" />
                            <Skeleton className="w-16 h-5 rounded-full bg-[color:var(--muted)]" />
                        </div>
                    </div>

                    {/* Right side placeholders */}
                    <div className="flex flex-col justify-between items-end ml-2 min-w-[100px]">
                        <Skeleton className="h-7 w-24 bg-[color:var(--muted)]" />
                        <Skeleton className="h-9 w-9 rounded-full bg-[color:var(--muted)]" />
                    </div>
                </Card>
            ))}
        </div>
    );
}
