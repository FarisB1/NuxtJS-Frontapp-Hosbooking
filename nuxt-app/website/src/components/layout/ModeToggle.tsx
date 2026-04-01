import { Moon, Sun, Check } from "lucide-react";
import { Button } from "@/components/ui/Button.tsx";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/DropdownMenu.tsx";
import { useTranslation } from "react-i18next";
import { useTheme } from "@/hooks";
import { useEffect, useState } from "react";
import { cn } from "@/lib";

export function ModeToggle() {
    const { setTheme, theme } = useTheme();
    const { t } = useTranslation();

    const themes = [
        { value: "light", label: t("themes.light") },
        { value: "theme-midnight", label: t("themes.theme-midnight") },
        { value: "theme-emerald", label: t("themes.theme-emerald") },
        { value: "theme-rainy", label: t("themes.theme-rainy") },
        { value: "theme-snow", label: t("themes.theme-snow") },
      { value: "theme-red", label: "RED" },
      { value: "theme-red-dark", label: t("themes.theme-snow") },
      { value: "theme-snow", label: t("themes.theme-snow") },
    ];

    const [current, setCurrent] = useState<string>("light");

    useEffect(() => {
        setCurrent(theme);
    }, [theme]);

    return (
        <DropdownMenu modal={false}>
            <DropdownMenuTrigger asChild>
                <Button
                    variant="ghost"
                    className={cn(
                        "w-9 h-9 p-0 rounded-full border border-border shadow-sm",
                        "hover:bg-muted transition-all bg-background"
                    )}
                >
                    <Sun className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                    <Moon className="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
                    <span className="sr-only">Toggle theme</span>
                </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent
                align="end"
                className="w-44 bg-popover text-popover-foreground border border-border shadow-xl rounded-md"
            >
                {themes.map((tItem) => {
                    const isActive = current === tItem.value;
                    return (
                        <DropdownMenuItem
                            key={tItem.value}
                            onClick={() => {
                                setTheme(tItem.value);
                                setCurrent(tItem.value);
                            }}
                            className={cn(
                                "flex items-center justify-between gap-2 text-sm px-3 py-2 cursor-pointer capitalize transition-colors",
                                isActive && "bg-muted font-semibold"
                            )}
                        >
                            <span>{tItem.label}</span>
                            {isActive && <Check className="w-4 h-4 text-muted-foreground" />}
                        </DropdownMenuItem>
                    );
                })}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
