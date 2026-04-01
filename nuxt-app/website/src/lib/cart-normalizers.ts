// cart-normalizers.ts
import type { Room, RatePlan, CalculatePriceRoom, CartRoom } from "@/api";
import { toAgeObjects } from "@/lib/utils.ts";

/** ---------- Basic Converters ---------- */
export const toNum = (v: unknown, fb = 0): number =>
    v === undefined || v === null || v === "" || isNaN(Number(v)) ? fb : Number(v);

export const toStr = (v: unknown): string => String(v ?? "");

/** ---------- Normalizers ---------- */

/**
 * Normalize payload for addToCart API
 */
export function normalizeAddToCartPayload(
    room: Room,
    rate: RatePlan,
    selection: { adults: string; children: string; ages?: string[] },
    houseId: string,
    checkIn: string,
    checkOut: string
) {
    const adults = toNum(selection.adults);
    const children = toNum(selection.children);

    const childrenAges = toAgeObjects(selection.ages);
    const taxRate = (rate as RatePlan & { taxPercentage?: string | number }).taxPercentage;

    return {
        taxPercentage: toStr(taxRate ?? "10"),
        checkIn,
        checkOut,
        houseId,
        room: {
            id: room.id,
            name: room.name,
            roomType: room.roomType || "1",
            maximumGuest: toStr(room.maximumGuest || "0"),
            maximumAdults: toStr(room.maximumAdults || "0"),
            maximumChildren: toStr(room.maximumChildren || "0"),
        },
        plan: {
            id: rate.id,
            name: rate.name,
            price: toNum(rate.price),
            pricing: rate.pricing || { "1": toNum(rate.price) },
            mealCode: rate.mealCode,
            meal: rate.meal,
            policyCode: rate.policyCode,
            policy: rate.policy,
            cancelDays: toStr(rate.cancelDays),
            minimumStay: toStr(rate.minimumStay),
            frontForm: {
                planId: rate.id,
                adults,
                children,
                childrenAges: children > 0 ? childrenAges : [],
            },
        },
        adults,
        children,
        childrenAges: children > 0 ? childrenAges : [],
    };
}

/**
 * Normalize CartRoom[] for calculatePrice API
 */
export function normalizeCalculatePriceRooms(cart: CartRoom[]): CalculatePriceRoom[] {
    return cart.map((room) => ({
        ...room,
        roomAmount: toNum(room.roomAmount),
        articleAmount: toNum(room.articleAmount),
        totalAmount: toNum(room.totalAmount),
        adults: toNum(room.adults),
        children: toNum(room.children),
        taxPercentage: toStr(room.taxPercentage),
        childrenRates: Object.fromEntries(
            Object.entries(room.childrenRates).map(([k, v]) => [k, toStr(v)])
        ),
        childrenAges: room.childrenAges.map((age) => ({ age: String(age) })), // ✅ objects
        plan: {
            ...room.plan,
            price: toNum(room.plan.price),
            cancelDays: toStr(room.plan.cancelDays),
            minimumStay: toStr(room.plan.minimumStay),
            frontForm: {
                ...room.plan.frontForm,
                adults: toNum(room.plan.frontForm.adults),
                children: toNum(room.plan.frontForm.children),
                childrenAges: room.plan.frontForm.childrenAges.map((age) => ({
                    age: String(age),
                })),
            },
        },
        articles: room.articles.map((a) => ({
            ...a,
            articlePrice: toNum(a.articlePrice),
            qty: toNum(a.qty),
            taxPercentage: toStr(a.taxPercentage),
            priceToRemoveFromRoom: toNum(a.priceToRemoveFromRoom),
        })),
    }));
}
