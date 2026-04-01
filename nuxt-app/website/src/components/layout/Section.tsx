// components/layout/Section.tsx
import { type ComponentType, type SVGProps, type ReactNode } from "react";

export type SectionTone = "success" | "warning" | "danger" | undefined;

export interface SectionProps {
    icon: ComponentType<SVGProps<SVGSVGElement>>;
    title: string;
    subtitle?: string;
    actions?: ReactNode;
    children: ReactNode;
    className?: string;

    /** Colors the top stripe + badge/banner */
    statusTone?: SectionTone;

    /** Small pill on the right side of the header.
     *  Ignored if statusBannerText is set (to avoid duplication). */
    statusBadge?: string;

    /** Preferred: full-width colored banner under the header row. */
    statusBannerText?: string;
}

export function Section({
                            icon: Icon,
                            title,
                            subtitle,
                            actions,
                            children,
                            className = "",
                            statusTone,
                            statusBadge,
                            statusBannerText,
                        }: SectionProps) {
    const toneTopBar =
        statusTone === "success"
            ? "bg-emerald-500/60"
            : statusTone === "warning"
                ? "bg-amber-500/60"
                : statusTone === "danger"
                    ? "bg-red-500/60"
                    : "bg-[oklch(60%_0_0/.4)]";

    const badgeClass =
        statusTone === "success"
            ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-200"
            : statusTone === "warning"
                ? "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-200"
                : statusTone === "danger"
                    ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-200"
                    : "bg-muted text-foreground/80";

    const bannerClass =
        statusTone === "success"
            ? "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/40 dark:bg-emerald-900/20 dark:text-emerald-200"
            : statusTone === "warning"
                ? "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900/40 dark:bg-amber-900/20 dark:text-amber-200"
                : statusTone === "danger"
                    ? "border-red-200 bg-red-50 text-red-700 dark:border-red-900/40 dark:bg-red-900/20 dark:text-red-200"
                    : "border-border bg-muted text-foreground";

    return (
        <section
            className={`relative overflow-hidden rounded-2xl border border-border bg-card shadow-sm ${className}`}
        >
            {/* Thin colored stripe on top */}
            <span
                aria-hidden
                className={`pointer-events-none absolute inset-x-0 -top-px h-[3px] ${toneTopBar}`}
            />

            {/* Header row */}
            <div className="flex items-center gap-3 px-4 py-3 md:px-5 md:py-4 border-b border-border">
                <Icon className="w-6 h-6 text-muted-foreground" />
                <div>
                    <div className="font-semibold">{title}</div>
                    {!!subtitle && (
                        <div className="text-xs text-muted-foreground">{subtitle}</div>
                    )}
                </div>

                {/* Actions first */}
                {!!actions && <div className="ml-auto mr-2">{actions}</div>}

                {/* Optional small pill; hidden if banner is present */}
                {!!statusBadge && !statusBannerText && (
                    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${badgeClass}`}>
            {statusBadge}
          </span>
                )}
            </div>

            {/* Optional full-width colored banner under header */}
            {!!statusBannerText && (
                <div
                    className={`mx-4 md:mx-5 mt-3 rounded-xl border px-3 py-2 text-[13px] sm:text-sm ${bannerClass}`}
                >
                    {statusBannerText}
                </div>
            )}

            {/* Body */}
            <div className="p-4 md:p-6">{children}</div>
        </section>
    );
}
