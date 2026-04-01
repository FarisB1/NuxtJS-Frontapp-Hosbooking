import { useContext } from "react";
import {ThemeContext, ThemeType} from "@/contexts";

export function useTheme(): ThemeType {
    const context = useContext(ThemeContext);
    if (!context) throw new Error("useTheme must be used within ThemeProvider");
    return context;
}