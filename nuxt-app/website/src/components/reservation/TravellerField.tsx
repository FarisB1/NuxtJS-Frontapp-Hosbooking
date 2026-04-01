import { ReactNode } from "react";

interface Props {
    label: string;
    value: string;
    icon?: ReactNode;
}

export default function TravellerField({ label, value, icon }: Props) {
    return (
        <div className="flex items-start gap-3">
            {icon && (
                <div className="size-7 rounded-md bg-muted text-muted-foreground flex items-center justify-center">
                    {icon}
                </div>
            )}
            <div className="min-w-0">
                <p className="text-[11px] uppercase tracking-wide text-muted-foreground">
                    {label}
                </p>
                <p className="text-sm font-medium text-foreground truncate">
                    {value}
                </p>
            </div>
        </div>
    );
}
