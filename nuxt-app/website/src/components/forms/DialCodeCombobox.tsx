import * as React from "react";
import Flag from "react-world-flags";
import { ChevronsUpDown, Check } from "lucide-react";
import { useTranslation } from "react-i18next";

import {
    Button,
    Command,
    CommandInput,
    CommandList,
    CommandEmpty,
    CommandGroup,
    CommandItem,
    Popover,
    PopoverTrigger,
    PopoverContent
} from "@/components/ui";

type DialCodeOption = { code: string; dialCode: string };

interface DialCodeComboboxProps {
    value: string;
    onChange: (v: string) => void;
    options: DialCodeOption[];
    placeholder?: string;
    label?: string;
    /** Optional extra classes for the trigger button */
    className?: string;
}

/**
 * Responsive, searchable dial-code combobox.
 * - Full width on mobile, compact on sm+/md+ so it aligns with your other inputs.
 * - Localized search placeholder & "no results" text via i18n keys (see below).
 */
export function DialCodeCombobox({
                                     value,
                                     onChange,
                                     options,
                                     placeholder = "+XX",
                                     label,
                                     className = "",
                                 }: DialCodeComboboxProps) {
    const { t } = useTranslation();
    const [open, setOpen] = React.useState(false);
    const [query, setQuery] = React.useState("");

    // filter supports "+43", "43", and ISO like "AT"
    const filtered = React.useMemo(() => {
        const q = query.trim().toLowerCase().replace(/^\+/, "");
        if (!q) return options;
        return options.filter(
            (o) =>
                o.dialCode.replace("+", "").includes(q) ||
                o.dialCode.toLowerCase().includes(q) ||
                o.code.toLowerCase().includes(q)
        );
    }, [options, query]);

    const selected = React.useMemo(
        () => options.find((o) => o.dialCode === value) ?? null,
        [options, value]
    );

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button
                    variant="outline"
                    role="combobox"
                    aria-label={label || t("billing.phone")}
                    aria-expanded={open}
                    className={[
                        "justify-between h-11 rounded-md px-2 flex-none",      // <- flex-none so it won't shrink
                        "w-[112px] sm:w-[128px] md:w-[160px]",                 // <- fixed, no w-full
                        className,
                    ].join(" ")}
                >
                    {selected ? (
                        <span className="inline-flex items-center gap-2">
                            <Flag code={selected.code} style={{ width: 20, height: 14, borderRadius: 2 }} />
                            <span className="tabular-nums">{selected.dialCode}</span>
                        </span>
                    ) : (
                        <span className="text-muted-foreground">{placeholder}</span>
                    )}
                    <ChevronsUpDown className="ml-2 h-4 w-4 opacity-50" />
                </Button>
            </PopoverTrigger>

            <PopoverContent className="p-0 w-[320px] max-w-[92vw]">
                <Command>
                    <CommandInput
                        value={query}
                        onValueChange={setQuery}
                        placeholder={t("common.searchDialCode", {
                            defaultValue: "Search dial code (+43, 43, AT)…",
                        })}
                    />
                    <CommandList>
                        <CommandEmpty>
                            {t("common.noResults", { defaultValue: "No results." })}
                        </CommandEmpty>
                        <CommandGroup>
                            {filtered.map((opt) => (
                                <CommandItem
                                    key={`${opt.code}-${opt.dialCode}`}
                                    value={`${opt.code} ${opt.dialCode}`}
                                    onSelect={() => {
                                        onChange(opt.dialCode);
                                        setOpen(false);
                                    }}
                                >
                  <span className="inline-flex items-center gap-2">
                    <Flag code={opt.code} style={{ width: 20, height: 14, borderRadius: 2 }} />
                    <span className="tabular-nums">{opt.dialCode}</span>
                  </span>
                                    <Check
                                        className={
                                            "ml-auto h-4 w-4 " + (value === opt.dialCode ? "opacity-100" : "opacity-0")
                                        }
                                    />
                                </CommandItem>
                            ))}
                        </CommandGroup>
                    </CommandList>
                </Command>
            </PopoverContent>
        </Popover>
    );
}
