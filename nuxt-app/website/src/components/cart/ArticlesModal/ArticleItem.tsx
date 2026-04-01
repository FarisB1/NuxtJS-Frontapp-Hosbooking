import { Checkbox } from "@/components/ui";
import { useCurrency } from "@/hooks";
import { Article } from "@/api";
import * as React from "react";

interface ArticleItemProps {
  article: Article;
  checked: boolean;
  onToggle: () => void;
}

export default function ArticleItem({ article, checked, onToggle }: ArticleItemProps) {
  const { format } = useCurrency();

  const hasUnit = Number.isFinite(Number(article.rate));
  const unitLine = [
    hasUnit ? format(Number(article.rate)) : null,
    article.priceInfo?.trim() ? article.priceInfo : null,
  ]
    .filter(Boolean)
    .join(" · ");

  const totalLine = format(Number(article.articlePrice || 0));

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      onToggle();
    }
  };

  return (
    <div
      role="checkbox"
      aria-checked={checked}
      tabIndex={0}
      onClick={onToggle}
      onKeyDown={handleKeyDown}
      className={[
        "w-full grid grid-cols-[56px_1fr_auto] gap-4 items-center",
        "rounded-xl border p-3 sm:p-4 text-left transition-colors",
        "bg-card hover:bg-accent/50 focus-visible:outline-none",
        "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        checked ? "border-primary" : "border-border",
        "cursor-pointer",
      ].join(" ")}
    >
      {/* Image */}
      <div className="h-14 w-14 rounded-lg overflow-hidden bg-muted ring-1 ring-black/5">
        {article.image ? (
          <img
            src={article.image}
            alt={article.name}
            className="h-full w-full object-cover"
            loading="lazy"
          />
        ) : null}
      </div>

      {/* Text */}
      <div className="min-w-0">
        <div className="font-medium truncate">{article.name}</div>

        <div className="mt-0.5 text-sm text-muted-foreground flex flex-wrap items-center gap-x-2 gap-y-0.5">
          {unitLine && <span>{unitLine}</span>}
          {/* show total for the stay */}
          <span className="inline-flex items-baseline gap-1">
            <span className="hidden sm:inline">•</span>
            <span className="text-foreground font-semibold">{totalLine}</span>
          </span>
        </div>

        {article.description?.trim() && (
          <div className="mt-1 line-clamp-2 text-xs text-muted-foreground">
            {article.description}
          </div>
        )}
      </div>

      {/* Checkbox */}
      <div className="pl-2">
        <Checkbox
          checked={checked}
          onClick={(e) => e.stopPropagation()}
          onCheckedChange={() => onToggle()}
        />
      </div>
    </div>
  );
}
