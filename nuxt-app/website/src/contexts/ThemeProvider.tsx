import { ReactNode, useState, useEffect, useCallback } from "react";
import { ThemeContext, AVAILABLE_THEMES } from "./ThemeContext";

export function ThemeProvider({
                                  children,
                                  defaultTheme = "system",
                                  storageKey = "shadcn-ui-theme",
                                  transitionDuration = 300, // in ms
                              }: {
    children: ReactNode;
    defaultTheme?: string;
    storageKey?: string;
    transitionDuration?: number;
    withLoader?: boolean;
}) {
    const [theme, setThemeState] = useState<string>(() => {
        if (typeof window === "undefined") return defaultTheme;
        return localStorage.getItem(storageKey) ?? defaultTheme;
    });

    const applyTheme = useCallback(
        (newTheme: string) => {
            const root = document.documentElement;
            const allThemes = AVAILABLE_THEMES.filter((t) => t !== "system");

            // Respect prefers-reduced-motion
            const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
            const duration = prefersReducedMotion ? 0 : transitionDuration;

            root.classList.add("theme-transition");
            root.classList.remove(...allThemes);

            if (newTheme === "system") {
                const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
                root.classList.add(prefersDark ? "dark" : "light");
            } else {
                root.classList.add(newTheme);
            }

            setTimeout(() => {
                root.classList.remove("theme-transition");
            }, duration);
        },
        [transitionDuration]
    );

    // Initial mount theme setup
    useEffect(() => {
        if (typeof window !== "undefined") {
            applyTheme(theme);
        }
    }, [theme, applyTheme]);

    const setTheme = (newTheme: string) => {
        if (!AVAILABLE_THEMES.includes(newTheme)) return;
        localStorage.setItem(storageKey, newTheme);
        setThemeState(newTheme);
    };

    return (
        <ThemeContext.Provider value={{ theme, setTheme }}>
            {children}
        </ThemeContext.Provider>
    );
}
