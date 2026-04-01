import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { cn } from "@/lib";

interface Props {
  count: number;
  dateFrom: string;
  dateTo: string;
  className?: string;
}

export default function ResultSummary({ count, dateFrom, dateTo, className }: Props) {
  const { t } = useTranslation();
  const label = t("availability.resultSummary", { count, dateFrom, dateTo });

  return (
    <motion.p
      role="status"
      aria-live="polite"
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      className={cn(
        // text-only, no container chrome
        "text-xs sm:text-sm md:text-base text-muted-foreground",
        // spacing + alignment (center on mobile, right on sm+)
        "mt-3 sm:mt-2 mx-auto sm:mx-0 sm:ml-auto",
        className
      )}
    >
      {label}
    </motion.p>
  );
}
