import { Alert, AlertTitle, AlertDescription } from "@/components/ui"
import { Terminal } from "lucide-react"

function EmptyState({
                                       title,
                                       description,
                                       variant = "default",
                                   }: {
    title: string
    description?: string
    variant?: "default" | "error" | "empty"
}) {
    return (
        <Alert variant={variant === "error" ? "destructive" : "default"}>
            <Terminal className="h-4 w-4" />
            <AlertTitle>{title}</AlertTitle>
            {description && <AlertDescription>{description}</AlertDescription>}
        </Alert>
    )
}

export {EmptyState}
