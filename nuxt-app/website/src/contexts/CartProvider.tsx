import { useState, ReactNode, useMemo } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";

import {
    addToCart,
    makeWalkIn,
    Article,
    MakeWalkInRequest,
    calculatePrice,
    Room,
    RatePlan,
    ReservationResponse,
    CartRoom as ApiCartRoom,
} from "@/api";

import { mapArticlesToCartArticles } from "@/lib";
import { CartItem, CartRoom } from "@/types";
import { CartContext } from "./CartContext";
import { mapToWalkInArticle, mapToWalkInRoom } from "@/lib";
import { ROUTES } from "@/config";

import {
    normalizeAddToCartPayload,
    normalizeCalculatePriceRooms,
    toNum,
} from "@/lib/cart-normalizers";

import { useTranslation } from "react-i18next";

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
    const navigate = useNavigate();
    const [sp] = useSearchParams();
    const groupId = sp.get("groupId") ?? undefined;
    const { t } = useTranslation();
    const [cart, setCart] = useState<CartRoom[]>([]);
    const [reservationId, setReservationId] = useState<string | null>(null);
    const [availableArticles, setAvailableArticles] = useState<Article[]>([]);
    const [open, setOpen] = useState(false);
    const [articlesOpen, setArticlesOpen] = useState(false);
    const [reservationDetail, setReservationDetail] =
        useState<ReservationResponse | null>(null);

    const remove = (index: number) => {
        setCart((prev) => prev.filter((_, i) => i !== index));
    };

    const add = async (
        room: Room,
        rate: RatePlan,
        selection: { adults: string; children: string; ages?: string[] }, // 👈 ages[]
        houseId: string,
        checkIn: string,
        checkOut: string
    ): Promise<boolean> => {
        const adultCount = toNum(selection.adults);
        const childCount = toNum(selection.children);
        const ages = (selection.ages ?? []).map(a => String(a).trim()).filter(Boolean);

        // must have at least 1 adult; if children > 0, require same number of ages
        const hasAllAges = childCount === 0 || ages.length === childCount;
        if (adultCount <= 0 || !hasAllAges) {
            toast.error(t("cart.errorInvalidSelection"));
            return false;
        }

        const payload = normalizeAddToCartPayload(
            room,
            rate,
            { ...selection, ages },
            houseId,
            checkIn,
            checkOut
        );

        const response = await addToCart(payload);
        if (!response.success || !response.data?.room) {
            toast.error(response.message || t("cart.addToCartError"));
            return false;
        }

        const apiRoom = response.data.room;
        setCart(prev => [...prev, { ...mapApiCartRoomToLocal(apiRoom), roomId: Number(room.id) }]);
        setOpen(true);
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
            toast.error(articleResponse.message || t("cart.articleLoadError"));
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
          ...(groupId ? { groupId } : {}),
        } as MakeWalkInRequest;

        const result = await makeWalkIn(req);

        if (result.success && result.data) {
            const referenceId = result.data.code;
            setReservationId(referenceId);
            toast.success(result.data.message || t("cart.bookingSuccess"));
            navigate(`${ROUTES.booking}?id=${referenceId}`);
        } else {
            toast.error(result.message || t("cart.bookingFailed"));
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
                childrenAges: room.childrenAges,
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
            }}
        >
            {children}
        </CartContext.Provider>
    );
}
