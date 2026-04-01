import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib";

const alertVariants = cva(
    "relative w-full rounded-xl px-4 sm:px-5 py-3 sm:py-4 shadow-sm transition-colors duration-200 grid has-[>svg]:grid-cols-[auto_1fr] grid-cols-[0_1fr] has-[>svg]:gap-x-3 items-start [&>svg]:size-5 [&>svg]:mt-0.5",
    {
        variants: {
            variant: {
                default:
                    "bg-neutral-50 border border-neutral-200 text-neutral-800 dark:bg-neutral-900 dark:border-neutral-800 dark:text-neutral-100",
                warning:
                    "bg-amber-50 border border-amber-300 text-amber-900 " +
                    "dark:bg-amber-950/50 dark:border-amber-600 dark:text-amber-100",
                success:
                    "bg-emerald-50 border border-emerald-300 text-emerald-900 " +
                    "dark:bg-emerald-950/50 dark:border-emerald-700 dark:text-emerald-100",
                destructive:
                    "bg-rose-50 border border-rose-300 text-rose-900 " +
                    "dark:bg-rose-950/50 dark:border-rose-700 dark:text-rose-100",
            },
        },
        defaultVariants: {
            variant: "default",
        },
    }
);

function Alert({
                   className,
                   variant,
                   ...props
               }: React.ComponentProps<"div"> & VariantProps<typeof alertVariants>) {
    return (
        <div
            data-slot="alert"
            role="alert"
            className={cn(alertVariants({ variant }), className)}
            {...props}
        />
    );
}

function AlertTitle({ className, ...props }: React.ComponentProps<"div">) {
    return (
        <div
            data-slot="alert-title"
            className={cn(
                "text-base font-semibold leading-5 col-start-2 tracking-tight",
                className
            )}
            {...props}
        />
    );
}

function AlertDescription({
                              className,
                              ...props
                          }: React.ComponentProps<"div">) {
    return (
        <div
            data-slot="alert-description"
            className={cn(
                "text-sm leading-snug col-start-2 text-neutral-700 dark:text-neutral-200 [&_strong]:font-semibold sm:text-sm sm:leading-normal",
                className
            )}
            {...props}
        />
    );
}

export { Alert, AlertTitle, AlertDescription };
