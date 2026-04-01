export default function TravellerFormSkeleton() {
    return (
        <div className="space-y-4 md:space-y-5 animate-pulse">
            {/* Gender select */}
            <div className="space-y-1.5 md:space-y-2">
                <div className="h-4 bg-muted rounded w-1/4" />
                <div className="h-11 bg-muted rounded w-full" />
            </div>

            {/* Grid fields */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-5">
                {Array.from({ length: 14 }).map((_, i) => (
                    <div key={i} className="space-y-1.5">
                        <div className="h-4 bg-muted rounded w-1/3" />
                        <div className="h-11 bg-muted rounded" />
                    </div>
                ))}
            </div>
        </div>
    );
}