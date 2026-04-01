import { useState } from "react"
import { toast } from "sonner"
import {type Article, type CalculatePriceRoom, calculatePrice } from "@/api"

export function useArticles({
                                checkIn,
                                checkOut,
                                rooms,
                            }: {
    checkIn: string
    checkOut: string
    rooms: CalculatePriceRoom[]
}) {
    const [open, setOpen] = useState(false)
    const [availableArticles, setAvailableArticles] = useState<Article[]>([])

    const fetchArticles = async () => {
        const res = await calculatePrice({ checkIn, checkOut, rooms })

        if (!res.success || !res.data) {
            toast.error(res.message || "Failed to load articles")
            return false
        }

        if (!res.data.buyArticles) {
            return "SKIP"
        }

        setAvailableArticles(res.data.articles ?? [])
        setOpen(true)
        return "SHOW"
    }

    return {
        open,
        setOpen,
        availableArticles,
        fetchArticles,
    }
}
