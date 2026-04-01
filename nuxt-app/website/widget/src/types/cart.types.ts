// Data structure types for cart

export interface CartArticle {
    id: string;
    name: string;
    roomNumber: string;
    roomId: number;
    rate: string;
    rateType: string;
    articlePrice: number;
    priceToRemoveFromRoom: number;
    qty: number;
    auto: string;
    taxPercentage: string;
    type: string;
    applyToAdult: string;
    applyToChild: string;
    houseId: string;
    roomCategoryId: string;
    priceInRoom: string;
    priceInfo: string;
}

export interface CartPlan {
    id: string;
    name: string;
    price: number;
    pricing: Record<string, number>;
    mealCode: string;
    meal: string;
    policyCode: string;
    policy: string;
    cancelDays: string;
    minimumStay: string;
    frontForm: {
        planId: string;
        adults: number;
        children: number;
        childrenAges: number[];
    };
}

export interface CartRoom {
    roomType: string;
    houseId: string;
    categoryId: string;
    roomId: number;
    number: string;
    name: string;
    adults: number;
    children: number;
    childrenAges: number[];
    roomAmount: number;
    taxPercentage: string;
    articleAmount: number;
    totalAmount: number;
    articles: CartArticle[];
    childrenRates: Record<string, number>;
    plan: CartPlan;
}

export interface CartItem {
    roomId: string;
    name: string;
    roomAmount: number;
    articleAmount: number;
    totalAmount: number;
    adults: number;
    children: number;
    articles?: { name: string; articlePrice: number }[];
    plan: {
        name: string;
        price: string;
    };
}
