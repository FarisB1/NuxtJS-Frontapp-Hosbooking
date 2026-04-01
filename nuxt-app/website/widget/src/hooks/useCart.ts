import { useContext } from "react";
import { CartContext } from "@/contexts";
import type {CartContextType} from "@/types";

export function useCart(): CartContextType {
    const ctx = useContext(CartContext);
    if (!ctx) throw new Error("useCart must be used within a CartProvider");
    return ctx;
}