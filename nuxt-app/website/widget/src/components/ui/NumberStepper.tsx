import { Minus, Plus } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface NumberStepperProps {
    value: number;
    onChange: (value: number) => void;
    min?: number;
    max?: number;
    className?: string;
}

export function NumberStepper({
                                  value,
                                  onChange,
                                  min = 0,
                                  max,
                                  className,
                              }: NumberStepperProps) {
    const decrease = () => {
        if (value > min) onChange(value - 1);
    };

    const increase = () => {
        if (max === undefined || value < max) onChange(value + 1);
    };

    return (
        <motion.div
            initial={{ opacity: 0.8 }}
            animate={{ opacity: 1 }}
            transition={{
                duration: 0.3,
                repeat: Infinity,
                repeatType: "reverse",
                repeatDelay: 3,
            }}
            className={cn(
                "flex items-center overflow-hidden border border-border bg-card text-card-foreground shadow-sm hover:shadow-md transition-colors",
                className
            )}
        >
            {/* Decrease Button – round left side */}
            <motion.button
                whileTap={{ scale: 0.9 }}
                type="button"
                onClick={decrease}
                className="w-12 h-full flex items-center justify-center hover:bg-accent hover:text-accent-foreground transition-colors rounded-l-xl"
            >
                <Minus className="w-4 h-4 text-foreground" />
            </motion.button>

            {/* Value Display – no radius */}
            <div className="w-10 h-full flex items-center justify-center text-base font-semibold text-foreground select-none">
                {value}
            </div>

            {/* Increase Button – round right side */}
            <motion.button
                whileTap={{ scale: 0.9 }}
                type="button"
                onClick={increase}
                className="w-12 h-full flex items-center justify-center hover:bg-accent hover:text-accent-foreground transition-colors rounded-r-xl"
            >
                <Plus className="w-4 h-4 text-foreground" />
            </motion.button>
        </motion.div>
    );
}
