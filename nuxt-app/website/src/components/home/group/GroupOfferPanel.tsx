import { ReactNode } from "react";
import { cn } from "@/lib";

type Props = {
    children: ReactNode;
    className?: string;
};

export default function GroupOfferPanel({ children, className }: Props) {
    return (
        <section
            className={cn(
                "mx-auto w-full max-w-6xl px-4 sm:px-6",
                "rounded-3xl bg-card shadow-lg border border-border",
                "overflow-hidden space-y-0 divide-y divide-border",
                className
            )}
        >
            {children}
        </section>
    );
}
