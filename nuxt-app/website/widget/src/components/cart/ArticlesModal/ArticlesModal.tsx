import {
    Button,
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui";
import { useEffect, useState, useCallback } from "react";
import type {Article} from "@/api";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import ArticleItem from "./ArticleItem";
import {VisuallyHidden} from "@radix-ui/react-visually-hidden";

interface ArticlesModalProps {
    open: boolean;
    onClose: () => void;
    articles: Article[];
    onConfirm: (selected: Article[]) => void;
}

export function ArticlesModal({
                                  open,
                                  onClose,
                                  articles,
                                  onConfirm,
                              }: ArticlesModalProps) {
    const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
    const { t } = useTranslation();

    useEffect(() => {
        if (open) setSelectedIds(new Set());
    }, [open]);

    const toggleArticle = useCallback((id: string) => {
        setSelectedIds((prev) => {
            const next = new Set(prev);
            if (next.has(id)) next.delete(id);
            else next.add(id);
            return next;
        });
    }, []);

    const handleConfirm = () => {
        const selected = articles.filter((a) => selectedIds.has(a.id));
        onConfirm(selected);
    };

    const handleSelectAll = () => {
        if (selectedIds.size === articles.length) {
            setSelectedIds(new Set());
        } else {
            setSelectedIds(new Set(articles.map((a) => a.id)));
        }
    };

    return (
        <Dialog open={open} onOpenChange={(state) => {
            if (!state) onClose();
        }}>
            <DialogContent
                className="max-w-[420px] w-[90vw] rounded-xl shadow-xl p-4 sm:p-6 bg-background"
            >
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.25 }}
                >
                    <DialogHeader className="mb-3 text-center">
                        <DialogTitle className="text-lg font-bold">
                            {t("articles.title")}
                        </DialogTitle>
                        <VisuallyHidden>
                            <DialogDescription>
                                {t("articles.title")}
                            </DialogDescription>
                        </VisuallyHidden>
                    </DialogHeader>

                    {articles.length > 1 && (
                        <motion.button
                            onClick={handleSelectAll}
                            className="w-full mb-3 py-2 rounded-md bg-primary text-primary-foreground font-semibold shadow hover:brightness-105 transition-all"
                            whileHover={{ scale: 1.02 }}
                        >
                            {selectedIds.size === articles.length
                                ? t("articles.unselectAll")
                                : t("articles.selectAll")}
                        </motion.button>
                    )}

                    <div className="space-y-3 max-h-[300px] overflow-auto">
                        {articles.map((article) => (
                            <ArticleItem
                                key={article.id}
                                article={article}
                                checked={selectedIds.has(article.id)}
                                onToggle={() => toggleArticle(article.id)}
                            />
                        ))}
                    </div>

                    <DialogFooter className="mt-4 flex flex-col sm:flex-row sm:justify-end gap-2">
                        <Button
                            variant="outline"
                            className="w-full sm:w-auto"
                            onClick={() => {
                                onConfirm([]);
                            }}
                        >
                            {t("articles.noThanks")}
                        </Button>

                        <Button
                            onClick={handleConfirm}
                            className="w-full sm:w-auto"
                        >
                            {t("articles.confirm")}
                        </Button>
                    </DialogFooter>
                </motion.div>
            </DialogContent>
        </Dialog>
    );
}
