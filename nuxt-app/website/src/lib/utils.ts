import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"
import {Article, CartArticle} from "@/api";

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

export function formatDateRangeCompact(
  start: string,
  end: string,
  locale = "en-US"
) {
  if (!start || !end) return "";
  const s = new Date(start);
  const e = new Date(end);

  const day  = (d: Date) => d.getDate();
  const mon  = (d: Date) => d.toLocaleString(locale, { month: "short" }); // ← short
  const year = (d: Date) => d.getFullYear();

  const sameYear  = year(s) === year(e);
  const sameMonth = sameYear && s.getMonth() === e.getMonth();

  if (sameMonth)  return `${day(s)}.–${day(e)}. ${mon(s)} ${year(s)}`;
  if (sameYear)   return `${day(s)}. ${mon(s)} – ${day(e)}. ${mon(e)} ${year(e)}`;
  return `${day(s)}. ${mon(s)} ${year(s)} – ${day(e)}. ${mon(e)} ${year(e)}`;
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

export function mapsUrl(lat?: string | number, lng?: string | number, address?: string) {
  const la = Number(lat), lo = Number(lng);
  if (!Number.isNaN(la) && !Number.isNaN(lo)) {
    return `https://www.google.com/maps/search/?api=1&query=${la},${lo}`;
  }
  // fallback by address if lat/lon missing
  return address ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}` : "#";
}

export function calcNights(from?: string, to?: string) {
  if (!from || !to) return 0;
  const start = new Date(from); start.setHours(0,0,0,0);
  const end = new Date(to);     end.setHours(0,0,0,0);
  const ms = end.getTime() - start.getTime();
  return ms > 0 ? Math.round(ms / 86400000) : 0;
}

export const toAgeObjects = (ages?: (string | number)[]) =>
    (ages ?? []).filter(a => a !== undefined && a !== null && String(a).trim() !== "")
        .map(a => ({ age: String(a) }));
