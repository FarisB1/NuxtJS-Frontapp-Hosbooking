import { Minus, Plus } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import * as React from "react";

export interface NumberStepperProps {
    value: number;
    onChange: (value: number) => void;
    min?: number;
    max?: number;
    className?: string;
    ariaLabel?: string;
}

export function NumberStepper({
                                  value,
                                  onChange,
                                  min = 0,
                                  max,
                                  className,
                                  ariaLabel,
                              }: NumberStepperProps) {
    const canDec = value > min;
    const canInc = max === undefined ? true : value < max;

    const clamp = (v: number) =>
        Math.max(min, max === undefined ? v : Math.min(v, max));

    const dec = () => canDec && onChange(clamp(value - 1));
    const inc = () => canInc && onChange(clamp(value + 1));

    const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
        if (e.key === "ArrowLeft" || e.key === "-") {
            e.preventDefault();
            dec();
        } else if (e.key === "ArrowRight" || e.key === "+") {
            e.preventDefault();
            inc();
        }
    };

    return (
        <div
            role="spinbutton"
            tabIndex={0}
            onKeyDown={onKeyDown}
            aria-label={ariaLabel}
            aria-valuenow={value}
            aria-valuemin={min}
            aria-valuemax={max}
            className={cn(
                // base
                "group/stepper relative isolate flex h-12 w-full items-stretch overflow-hidden",
                "rounded-2xl border border-[color:var(--border)] bg-[color:var(--input)] text-[color:var(--foreground)] shadow-sm",
                "focus-within:ring-2 focus-within:ring-[color:var(--primary)]/30 touch-manipulation",
                // let parent override last
                className
            )}
        >
            {/* – */}
            <motion.button
                whileTap={{ scale: 0.96 }}
                type="button"
                onClick={dec}
                disabled={!canDec}
                className={cn(
                    "grid h-full w-12 place-items-center rounded-l-2xl transition-colors",
                    "hover:bg-muted/60 focus:outline-none",
                    !canDec && "opacity-40 cursor-not-allowed"
                )}
                aria-label="Decrease"
            >
                <Minus className="h-4 w-4" />
            </motion.button>

            {/* Value */}
            <div className="grid flex-1 select-none place-items-center px-3 text-base font-semibold tabular-nums">
                {value}
            </div>

            {/* + */}
            <motion.button
                whileTap={{ scale: 0.96 }}
                type="button"
                onClick={inc}
                disabled={!canInc}
                className={cn(
                    "grid h-full w-12 place-items-center rounded-r-2xl transition-colors",
                    "hover:bg-muted/60 focus:outline-none",
                    !canInc && "opacity-40 cursor-not-allowed"
                )}
                aria-label="Increase"
            >
                <Plus className="h-4 w-4" />
            </motion.button>
        </div>
    );
}

export default NumberStepper;
