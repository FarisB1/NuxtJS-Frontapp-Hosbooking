import {type ReactNode, useMemo, useState} from "react";
import {toast} from "sonner";

import {
    addToCart,
    type Article,
    calculatePrice,
    type CartRoom as ApiCartRoom,
    makeWalkIn,
    type MakeWalkInRequest,
    type RatePlan,
    type ReservationResponse,
    type Room,
} from "@/api";

import {mapArticlesToCartArticles, mapToWalkInArticle, mapToWalkInRoom} from "@/lib";
import type {CartItem, CartRoom} from "@/types";
import {CartContext} from "./CartContext";

import {normalizeAddToCartPayload, normalizeCalculatePriceRooms, toNum,} from "@/lib/cart-normalizers";

/**
 * Map API CartRoom (string[] childrenAges) → Local CartRoom (number[] childrenAges)
 */
const mapApiCartRoomToLocal = (room: ApiCartRoom): CartRoom => ({
    ...room,
    childrenAges: (room.childrenAges ?? []).map((age) =>
        typeof age === "object" && age !== null && "age" in age
            ? toNum((age as { age: string }).age)
            : toNum(age)
    ),
    plan: {
        ...room.plan,
        price: toNum(room.plan.price),
        frontForm: {
            ...room.plan.frontForm,
            childrenAges: (room.plan.frontForm.childrenAges ?? []).map((age) =>
                typeof age === "object" && age !== null && "age" in age
                    ? toNum((age as { age: string }).age)
                    : toNum(age)
            ),
        },
    },
    articles: room.articles.map((a) => ({ ...a })),
});

const mapLocalCartRoomToApi = (room: CartRoom): ApiCartRoom => ({
    ...room,
    childrenAges: (room.childrenAges ?? []).map(String),
    plan: {
        ...room.plan,
        price: room.plan.price,
        frontForm: {
            ...room.plan.frontForm,
            childrenAges: (room.plan.frontForm.childrenAges ?? []).map(String),
        },
    },
    articles: room.articles.map((a) => ({ ...a })),
});

export function CartProvider({ children }: { children: ReactNode }) {
    const [cart, setCart] = useState<CartRoom[]>([]);
    const [reservationId, setReservationId] = useState<string | null>(null);
    const [availableArticles, setAvailableArticles] = useState<Article[]>([]);
    const [open, setOpen] = useState(false);
    const [articlesOpen, setArticlesOpen] = useState(false);
    const [reservationDetail, setReservationDetail] =
        useState<ReservationResponse | null>(null);

    const [errorRoomId, setErrorRoomId] = useState<number | null>(null);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    const clearError = () => {
        setErrorRoomId(null);
        setErrorMessage(null);
    };

    const remove = (index: number) => {
        setCart((prev) => prev.filter((_, i) => i !== index));
    };

    const add = async (
        room: Room,
        rate: RatePlan,
        selection: { adults: string; children: string; age?: string },
        houseId: string,
        checkIn: string,
        checkOut: string
    ): Promise<boolean> => {
        const hasAdults = toNum(selection.adults) > 0;
        const hasChildren = toNum(selection.children) > 0;
        const hasAge = !!selection.age?.trim();

        if (!hasAdults || (hasChildren && !hasAge)) {
            toast.error("Please provide valid adults and children ages");
            setErrorRoomId(Number(room.id));
            setErrorMessage("Please provide valid adults and children ages");
            return false;
        }

        setErrorMessage(null);

        const payload = normalizeAddToCartPayload(
            room,
            rate,
            selection,
            houseId,
            checkIn,
            checkOut
        );

        const response = await addToCart(payload);

        if (!response.success || !response.data?.room) {
            toast.error(response.message || "Failed to add to cart");
            return false;
        }

        const apiRoom = response.data.room;
        // Add roomId from the original Room object
        setCart((prev) => [
            ...prev,
            { ...mapApiCartRoomToLocal(apiRoom), roomId: Number(room.id) },
        ]);
        setOpen(true);
        clearError();
        return true;
    };

    const confirm = async (
        houseId: string,
        checkIn: string,
        checkOut: string
    ): Promise<void> => {
        const roomsForPricing = normalizeCalculatePriceRooms(
            cart.map(mapLocalCartRoomToApi)
        );

        const articleResponse = await calculatePrice({
            checkIn,
            checkOut,
            rooms: roomsForPricing,
        });

        if (!articleResponse.success || !articleResponse.data) {
            toast.error(articleResponse.message || "Failed to load articles");
            return;
        }

        if (articleResponse.data.buyArticles) {
            setAvailableArticles(articleResponse.data.articles);
            setArticlesOpen(true);
            return;
        }

        await forceConfirm([], houseId, checkIn, checkOut);
    };

    const forceConfirm = async (
        articles: Article[],
        houseId: string,
        checkIn: string,
        checkOut: string
    ): Promise<void> => {
        const selectedArticles = mapArticlesToCartArticles(
            articles,
            cart[0]?.roomId ?? 0,
            houseId
        );

        const req: MakeWalkInRequest = {
            houseId: cart[0]?.houseId ?? houseId,
            checkIn,
            checkOut,
            rooms: cart.map(mapToWalkInRoom),
            articles: selectedArticles.map(mapToWalkInArticle),
        };

        const result = await makeWalkIn(req);

        if (result.success && result.data) {
            const referenceId = result.data.code;
            setReservationId(referenceId);
            toast.success(result.data.message || "Booking successful");

            const domain = localStorage.getItem("domain") || "www";
            window.location.href = `https://${domain}.hosbooking.net/booking?id=${referenceId}`;
        } else {
            toast.error(result.message || "Booking failed");
        }
    };

    const mappedItems = useMemo<CartItem[]>(
        () =>
            cart.map((room) => ({
                roomId: String(room.roomId), // Ensure this matches Room.id
                name: room.name,
                roomAmount: room.roomAmount,
                articleAmount: room.articleAmount,
                totalAmount: room.totalAmount,
                adults: room.adults,
                children: room.children,
                articles: room.articles?.map((a) => ({
                    name: a.name,
                    articlePrice: a.articlePrice,
                })),
                plan: {
                    name: room.plan.name,
                    price: room.plan.price.toString(),
                },
            })),
        [cart]
    );

    const clear = () => {
        setCart([]);
        setAvailableArticles([]);
        setReservationId(null);
    };

    return (
        <CartContext.Provider
            value={{
                cart,
                reservationId,
                reservationDetail,
                setReservationDetail,
                availableArticles,
                setAvailableArticles,
                mappedItems,
                open,
                articlesOpen,
                setOpen,
                setArticlesOpen,
                setCart,
                add,
                confirm,
                forceConfirm,
                remove,
                clear,
                errorMessage,
                errorRoomId,
                clearError,
            }}
        >
            {children}
        </CartContext.Provider>
    );
}
