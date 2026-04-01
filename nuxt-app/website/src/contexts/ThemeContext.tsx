import { createContext } from "react";

export type ThemeType = {
    theme: string;
    setTheme: (theme: string) => void;
};

export const ThemeContext = createContext<ThemeType | undefined>(undefined);

export const AVAILABLE_THEMES = [
    "default",
    "theme-red",
    "theme-green",
    "theme-orange",
    "theme-purple",
    "theme-sandal",
    "theme-red-dark",
    "theme-green-dark",
    "theme-orange-dark",
    "theme-purple-dark",
    "theme-sandal-dark",
    "light",
    "dark",
    "theme-midnight",
    "theme-emerald",
    "theme-rainy",
    "theme-snow",
];
