import type {ReservationResponse} from "@/api/booking";
import type {Article, RatePlan, Room} from "@/api/house";
import type {CartRoom, CartItem} from "./cart.types";

export interface CartContextType {
    cart: CartRoom[];
    reservationId: string | null;
    reservationDetail: ReservationResponse | null;
    setReservationDetail: (value: ReservationResponse | null) => void;
    availableArticles: Article[];
    setAvailableArticles: (articles: Article[]) => void;
    mappedItems: CartItem[];
    clear: () => void;
    open: boolean;
    articlesOpen: boolean;
    setOpen: (value: boolean) => void;
    setArticlesOpen: (value: boolean) => void;
    add: (
        room: Room,
        rate: RatePlan,
        selection: { adults: string; children: string; age?: string },
        houseId: string,
        checkIn: string,
        checkOut: string
    ) => Promise<boolean>;
    confirm: (houseId: string, checkIn: string, checkOut: string) => Promise<void>;
    forceConfirm: (articles: Article[], houseId: string, checkIn: string, checkOut: string) => Promise<void>;
    setCart: (cart: CartRoom[]) => void;
    remove: (index: number) => void;
    errorRoomId: number | null;
    errorMessage: string | null;
    clearError: () => void;
}
