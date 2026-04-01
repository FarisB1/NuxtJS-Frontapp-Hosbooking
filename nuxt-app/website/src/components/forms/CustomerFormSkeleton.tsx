export default function CustomerFormSkeleton() {
    return (
        <div className="space-y-4 md:space-y-5 animate-pulse">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-5">
                {Array.from({ length: 8 }).map((_, i) => (
                    <div key={i} className="space-y-1.5">
                        <div className="h-4 bg-muted rounded w-1/3" />
                        <div className="h-11 bg-muted rounded" />
                    </div>
                ))}
            </div>
        </div>
    );
}
