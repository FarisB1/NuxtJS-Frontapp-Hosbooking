import { Checkbox } from "@/components/ui";
import { Utensils } from "lucide-react";
import type {Article} from "@/api";
import { motion } from "framer-motion";
import { useCurrency } from "@/hooks";

interface ArticleItemProps {
    article: Article;
    checked: boolean;
    onToggle: () => void;
}

export default function ArticleItem({ article, checked, onToggle }: ArticleItemProps) {
    const { format } = useCurrency();

    return (
        <motion.div
            className="flex items-center justify-between border rounded-lg px-4 py-3 bg-card hover:bg-accent transition-colors"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
        >
            <div className="flex items-center gap-4">
                <Utensils className="w-6 h-6 text-muted-foreground" />
                <div>
                    <div className="font-medium">{article.name}</div>
                    <div className="text-red-500 font-semibold">
                        {format(article.articlePrice)}
                    </div>
                </div>
            </div>
            <Checkbox checked={checked} onCheckedChange={onToggle} />
        </motion.div>
    );
}
