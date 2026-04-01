
function Row({ h = 12, w = "w-full" }: { h?: number; w?: string }) {
    return <div className={`rounded-md bg-muted/60 ${w}`} style={{ height: h }} />;
}

export function WalkInSkeleton() {
    return (
        <div className="container mx-auto px-4 py-6" aria-busy="true" aria-live="polite">
            {/* alert skeleton */}
            <div className="mb-6 rounded-lg border border-yellow-200 bg-yellow-50 p-4">
                <div className="flex items-start gap-3">
                    <Row h={20} w="w-5" />
                    <Row h={16} />
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-6">
                {/* LEFT */}
                <div className="lg:col-span-2 flex flex-col gap-6">
                    {/* Billing card */}
                    <div className="rounded-2xl border bg-card p-4 md:p-6 shadow-sm">
                        <div className="flex items-center justify-between mb-5">
                            <div className="flex items-center gap-3">
                                <Row h={40} w="w-10" />
                                <div className="space-y-2">
                                    <Row h={16} w="w-48" />
                                    <Row h={12} w="w-64" />
                                </div>
                            </div>
                            <Row h={32} w="w-9" />
                        </div>

                        {/* form grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-5">
                            {Array.from({ length: 8 }).map((_, i) => (
                                <div className="space-y-2" key={i}>
                                    <Row h={14} w="w-24" />
                                    <Row h={44} />
                                </div>
                            ))}
                            {/* country / state */}
                            <div className="space-y-2">
                                <Row h={14} w="w-24" />
                                <Row h={44} />
                            </div>
                            <div className="space-y-2">
                                <Row h={14} w="w-24" />
                                <Row h={44} />
                            </div>
                        </div>

                        <div className="mt-6">
                            <Row h={56} />
                        </div>
                    </div>

                    {/* Note card */}
                    <div className="rounded-2xl border bg-card p-4 md:p-6 shadow-sm">
                        <div className="flex items-center gap-3 mb-5">
                            <Row h={40} w="w-10" />
                            <div className="space-y-2">
                                <Row h={16} w="w-64" />
                                <Row h={12} w="w-80" />
                            </div>
                        </div>
                        <Row h={96} />
                        <div className="mt-4 flex items-center gap-3">
                            <Row h={20} w="w-5" />
                            <Row h={16} w="w-72" />
                        </div>
                        <div className="mt-6">
                            <Row h={56} />
                        </div>
                    </div>

                    {/* Payment card */}
                    <div className="rounded-2xl border bg-card p-4 md:p-6 shadow-sm">
                        <div className="flex items-center gap-3 mb-5">
                            <Row h={40} w="w-10" />
                            <div className="space-y-2">
                                <Row h={16} w="w-40" />
                                <Row h={12} w="w-64" />
                            </div>
                        </div>
                        <div className="space-y-3">
                            {Array.from({ length: 4 }).map((_, i) => (
                                <Row key={i} h={44} />
                            ))}
                        </div>
                    </div>
                </div>

                {/* RIGHT (sticky sidebar) */}
                <div className="lg:col-span-1 lg:sticky lg:top-24 self-start">
                    <div className="rounded-2xl border bg-card p-5 shadow-sm space-y-4">
                        <Row h={18} w="w-28" />
                        {Array.from({ length: 8 }).map((_, i) => (
                            <div key={i} className="flex justify-between">
                                <Row h={14} w="w-24" />
                                <Row h={14} w="w-24" />
                            </div>
                        ))}
                        <Row h={44} />
                    </div>
                </div>
            </div>
        </div>
    );
}
