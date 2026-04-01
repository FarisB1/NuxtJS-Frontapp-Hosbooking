import {
    Button,
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui";
import * as React from "react";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import ArticleItem from "./ArticleItem";
import { Article } from "@/api";
import { useCurrency } from "@/hooks";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";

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
    const { t } = useTranslation();
    const { format } = useCurrency();

    // Preselect items where `auto === "1"`
    const [selectedIds, setSelectedIds] = React.useState<Set<string>>(new Set());

    React.useEffect(() => {
        if (!open) return;
        setSelectedIds(new Set());
    }, [open]);

    const toggleArticle = React.useCallback((id: string) => {
        setSelectedIds((prev) => {
            const next = new Set(prev);
            if (next.has(id)) {
                next.delete(id);
            } else {
                next.add(id);
            }
            return next;
        });
    }, []);

    const handleConfirm = () => {
        const selected = articles.filter((a) => selectedIds.has(a.id));
        onConfirm(selected);
    };

    // const allSelected = selectedIds.size === articles.length && articles.length > 0;
    // const handleSelectAll = () => {
    //     setSelectedIds(allSelected ? new Set() : new Set(articles.map((a) => a.id)));
    // };

    // Sum of totals for stay (server gives articlePrice already multiplied for nights)
    const total = articles
        .filter((a) => selectedIds.has(a.id))
        .reduce((sum, a) => sum + Number(a.articlePrice || 0), 0);

    return (
        <Dialog
            open={open}
            onOpenChange={(state) => {
                if (!state) onClose();
            }}
        >
            <DialogContent className="w-[92vw] max-w-[680px] p-0 rounded-2xl overflow-hidden bg-card text-card-foreground">
                {/* Header */}
                <DialogHeader className="sticky top-0 z-10 bg-card/95 backdrop-blur border-b px-5 pt-5 pb-3">
                    <DialogTitle className="text-lg sm:text-xl font-bold">
                        {t("articles.title")}
                    </DialogTitle>
                    <VisuallyHidden>
                        {/* keeps a11y happy without visual duplication */}
                        <span>{t("articles.title")}</span>
                    </VisuallyHidden>

                    {/*{articles.length > 1 && (*/}
                    {/*    <div className="mt-3">*/}
                    {/*        <Button*/}
                    {/*            variant={allSelected ? "outline" : "default"}*/}
                    {/*            className="w-full sm:w-auto"*/}
                    {/*            onClick={handleSelectAll}*/}
                    {/*        >*/}
                    {/*            {allSelected ? t("articles.unselectAll") : t("articles.selectAll")}*/}
                    {/*        </Button>*/}
                    {/*    </div>*/}
                    {/*)}*/}
                </DialogHeader>

                {/* List */}
                <div className="px-4 sm:px-5 max-h-[60vh] sm:max-h-[56vh] overflow-auto space-y-3">
                    {articles.map((article) => (
                        <motion.div
                            key={article.id}
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.2 }}
                        >
                            <ArticleItem
                                article={article}
                                checked={selectedIds.has(article.id)}
                                onToggle={() => toggleArticle(article.id)}
                            />
                        </motion.div>
                    ))}

                    {articles.length === 0 && (
                        <p className="text-sm text-muted-foreground">
                            {t("articles.empty", { defaultValue: "No extras available." })}
                        </p>
                    )}
                </div>

                {/* Footer */}
              <DialogFooter
                className="sticky bottom-0 z-10 border-t bg-card/95 backdrop-blur px-4 sm:px-5 py-3"
                style={{
                  paddingBottom: "calc(env(safe-area-inset-bottom, 0px) + 0.75rem)",
                }}
              >
                <div className="flex w-full flex-col sm:flex-row gap-3 sm:items-center sm:justify-end">
                  {/*<div className="text-sm text-muted-foreground">*/}
                  {/*  {t("articles.total", { defaultValue: "Total" })}:{" "}*/}
                  {/*  <span className="font-semibold text-foreground">{format(total)}</span>*/}
                  {/*  /!*{selectedIds.size > 0 && (*!/*/}
                  {/*  /!*  <span className="ml-2 text-xs">*!/*/}
                  {/*  /!*    • {selectedIds.size} {t("articles.selected", { defaultValue: "selected" })}*!/*/}
                  {/*  /!*  </span>*!/*/}
                  {/*  /!*)}*!/*/}
                  {/*</div>*/}

                  {/* ⬇️ Buttons: equal width on mobile, auto on desktop */}
                  <div className="flex w-full gap-2 sm:w-auto">
                    <Button
                      variant="destructive"
                      className="flex-1 sm:flex-none sm:w-auto"
                    >
                      {t("common.close")}
                    </Button>
                    <Button
                      className="flex-1 sm:flex-none sm:w-auto"
                      onClick={handleConfirm}
                    >
                      {t("common.continue")} ({format(total)})
                    </Button>
                  </div>
                </div>
              </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
