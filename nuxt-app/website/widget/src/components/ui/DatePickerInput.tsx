import { Button, Calendar, Popover, PopoverTrigger, PopoverContent } from "@/components/ui";
import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export interface DatePickerInputProps {
    selected: Date | undefined;
    onChange: (date: Date | undefined) => void;
    minDate?: Date;
    calendar?: Record<string, number>;
    className?: string;
    buttonClassName?: string;
    popoverClassName?: string;
}

export function DatePickerInput({
                                    selected,
                                    onChange,
                                    minDate,
                                    calendar,
                                    className,
                                    buttonClassName,
                                    popoverClassName,
                                }: DatePickerInputProps) {
    return (
        <div className={cn("w-full", className)}>
            <Popover>
                <PopoverTrigger asChild>
                    <Button
                        variant="outline"
                        className={cn(
                            "w-full justify-start text-left font-normal h-[60px] bg-card text-card-foreground rounded-lg shadow-sm hover:bg-muted",
                            buttonClassName
                        )}
                    >
                        <CalendarIcon className="mr-2 h-4 w-4 text-foreground" />
                        {selected ? (
                            format(selected, "dd.MM.yyyy")
                        ) : (
                            <span className="text-muted-foreground">Datum wählen</span>
                        )}
                    </Button>
                </PopoverTrigger>
                <PopoverContent className={cn("w-auto p-0", popoverClassName)}>
                    <Calendar
                        mode="single"
                        selected={selected}
                        onSelect={onChange}
                        disabled={(date) => (minDate ? date < minDate : date < new Date())}
                        calendar={calendar}
                    />
                </PopoverContent>
            </Popover>
        </div>
    );
}
