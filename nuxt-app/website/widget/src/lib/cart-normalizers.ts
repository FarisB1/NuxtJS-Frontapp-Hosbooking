import type { Room, RatePlan, CalculatePriceRoom, CartRoom } from "@/api";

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
    selection: { adults: string; children: string; age?: string },
    houseId: string,
    checkIn: string,
    checkOut: string
) {
    const adults = toNum(selection.adults);
    const children = toNum(selection.children);
    const ageNum = toNum(selection.age);

    return {
        taxPercentage: "0",
        checkIn,
        checkOut,
        houseId,
        room: {
            id: room.id,
            name: room.name,
            roomType: room.roomType || "1",
            maximumGuest: String(room.maximumGuest || "0"),
            maximumAdults: String(room.maximumAdults || "0"),
            maximumChildren: String(room.maximumChildren || "0"),
        },
        plan: {
            id: rate.id,
            name: rate.name,
            price: toNum(rate.price),
            pricing: rate.pricing || { "1": rate.price },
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
                childrenAges: children > 0 ? [ageNum] : [],
            },
        },
        adults,
        children,
        childrenAges: children > 0 ? [{ age: toStr(ageNum) }] : [],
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
        childrenAges: room.childrenAges.map((age) => ({ age: String(age) })),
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
