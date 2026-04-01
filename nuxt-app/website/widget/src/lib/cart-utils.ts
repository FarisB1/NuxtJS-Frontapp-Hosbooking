import type {CartRoom, CartArticle} from "@/types";
import type {WalkInRoom, WalkInArticle} from "@/api";
import { normalizeChildrenAges } from "@/lib";

export const mapToWalkInRoom = (room: CartRoom): WalkInRoom => ({
    ...room,
    childrenAges: normalizeChildrenAges(room.childrenAges),
    articles: room.articles.map(mapToWalkInArticle),
    plan: {
        ...room.plan,
        price: room.plan.price.toString(),
        frontForm: {
            ...room.plan.frontForm,
            childrenAges: normalizeChildrenAges(room.plan.frontForm.childrenAges)
        }
    }
});

export const mapToWalkInArticle = (a: CartArticle): WalkInArticle => ({ ...a });
