// components/ui/RouteLoader.tsx
import { useEffect, useState } from "react"
import { useLocation } from "react-router-dom"
import { LoaderOverlay } from "./LoaderOverlay.tsx"

export function RouteLoader() {
    const location = useLocation()
    const [loading, setLoading] = useState(false)
    useEffect(() => {
        setLoading(true)
        const timeout = setTimeout(() => {
            setLoading(false)
        }, 30000) // simulate brief loading effect; tweak as needed
        return () => clearTimeout(timeout)
    }, [location.pathname])
    return loading ? <LoaderOverlay/> : null
}
