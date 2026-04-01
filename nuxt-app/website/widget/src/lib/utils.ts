import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"
import type {Article, CartArticle} from "@/api";
import {t} from "i18next";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatFullDate(dateString: string, locale: string = "en-US"): string {
  if (!dateString) return ""

  const date = new Date(dateString)
  const day = date.getDate().toString().padStart(2, "0")
  const month = date.toLocaleString(locale, { month: "long" })
  const year = date.getFullYear()

  return `${day}. ${month} ${year}`
}

export function formatDateTimeLong(dateTimeStr: string, locale: string = "en-US"): string {
  if (!dateTimeStr) return ""

  const date = new Date(dateTimeStr)
  const options: Intl.DateTimeFormatOptions = {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }

  return date.toLocaleString(locale, options)
}

export function formatPrice(amount: number, locale: string = "en-US", currency: string = "EUR"): string {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)
}

export function mapArticlesToCartArticles(articles: Article[], roomId: number | string, houseId: string): CartArticle[] {
  return articles.map((article) => ({
    id: article.id,
    name: article.name,
    roomNumber: "", // if you have the room number elsewhere, inject here
    roomId: typeof article.roomId === "string" ? parseInt(article.roomId) : article.roomId || Number(roomId),
    rate: article.rate.toString(), // assuming rate is number
    rateType: article.rateType || "1",
    articlePrice: article.articlePrice,
    priceToRemoveFromRoom: article.priceToRemoveFromRoom ?? 0,
    qty: article.qty ?? 1,
    auto: article.auto ?? "1",
    taxPercentage: article.taxPercentage ?? "0",
    type: article.type ?? "1",
    applyToAdult: article.applyToAdult ?? "0",
    applyToChild: article.applyToChild ?? "0",
    houseId: houseId,
    roomCategoryId: article.roomCategoryId ?? "0",
    priceInRoom: article.priceInRoom ?? "0",
    priceInfo: article.priceInfo ?? "",
  }))
}

type AgeInput = string | number | { age: string | number };

export function normalizeChildrenAges(input: AgeInput[]): { age: string }[] {
  return input.map((item) => {
    const age =
        typeof item === "object" && item !== null && "age" in item
            ? item.age
            : item;
    return { age: String(age ?? "0") };
  });
}

export function getRoomTypeLabel(type: string | number): string {
  switch (String(type)) {
    case "1":
      return t("room.type.standard"); // e.g. "Standard Room"
    case "2":
      return t("room.type.deluxe"); // e.g. "Deluxe Suite"
    case "3":
      return t("room.type.family"); // e.g. "Family Apartment"
    default:
      return t("room.type.unknown"); // fallback
  }
}