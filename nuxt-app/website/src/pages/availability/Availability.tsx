import { useRef, useEffect, useState } from "react";
import { useNavigate, useSearchParams, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { motion, AnimatePresence } from "framer-motion";
import { EmptyState } from "@/components/ui";
import { fetchAvailability, House } from "@/api";
import { HouseCard, SearchHeader, Skeletons, Pagination, ResultSummary } from "@/components/availability";
import { format } from "date-fns";
import { de } from "date-fns/locale";
import {usePageTitle} from "@/hooks";

export default function Availability() {
    const { t } = useTranslation();
    const [params] = useSearchParams();
    const location = useLocation();
    const navigate = useNavigate();

    const [loading, setLoading] = useState(true);
    const [houses, setHouses] = useState<House[]>([]);
    const [error, setError] = useState<string | null>(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);

    const checkIn  = params.get("checkIn")  || "";
    const checkOut = params.get("checkOut") || "";
    const adults   = parseInt(params.get("adults")   || "1", 10);
    const children = parseInt(params.get("children") || "0", 10);
    const rooms    = parseInt(params.get("rooms")    || "1", 10);
    const groupId = params.get("groupId") || "";

    usePageTitle("pageTitle.availability");

    const requestSeqRef = useRef(0);

    useEffect(() => {
      setCurrentPage(1);
    }, [checkIn, checkOut, adults, children, rooms, groupId]);

  useEffect(() => {
    if (!checkIn || !checkOut) return;

    const seq = ++requestSeqRef.current;

    (async () => {
      try {
        setLoading(true);
        setError(null);

        const result = await fetchAvailability({
          checkIn,
          checkOut,
          adults,
          children,
          rooms,
          groupId,
          page: currentPage,
        });

        if (seq !== requestSeqRef.current) return;

        if (!result.success) {
          setError(result.message || "Failed to fetch availability");
          setHouses([]);
          setTotalPages(0);
        } else {
          setHouses(result.data?.list ?? []);
          setTotalPages(result.data?.totalPage ?? 1);
        }
      } catch {
        if (seq !== requestSeqRef.current) return;
        setError("Unexpected error occurred");
      } finally {
        if (seq === requestSeqRef.current) setLoading(false);
      }
    })();
  }, [checkIn, checkOut, adults, children, rooms, groupId, currentPage, location.state?.ts]);

    // Format readable dates
    const formatDate = (dateStr: string) => {
        if (!dateStr) return "";
        try {
            return format(new Date(dateStr), "dd.MM.yyyy", { locale: de });
        } catch {
            return dateStr;
        }
    };

    return (
        <motion.div
            className="max-w-6xl mx-auto px-4 py-10"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
        >
            {/* Top wrapper: heading + search */}
            <motion.div
                className="bg-[color:var(--card)] rounded-xl shadow-sm p-4 sm:p-6 mb-6"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
            >
                {/* Title + Result Summary Wrapper */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mt-2 sm:mt-0 mb-4 sm:mb-2">
                    {/* Title */}
                    <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold leading-tight text-center sm:text-left">
                        {t("availability.title") || "Available Houses"}
                    </h1>

                    

                    {/* Summary */}
                    {houses.length > 0 && (
                        <ResultSummary
                            count={houses.length}
                            dateFrom={formatDate(checkIn)}
                            dateTo={formatDate(checkOut)}
                        />
                    )}
                </div>

                {/* Search Form */}
                <motion.div
                    className="mt-4"
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.4 }}
                >
                    <SearchHeader />
                </motion.div>
            </motion.div>

            {/* Content */}
            <AnimatePresence mode="wait">
                {error ? (
                    <motion.div
                        key="error"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                    >
                        <EmptyState
                            variant="error"
                            title={t("availability.errorTitle")}
                            description={error}
                        />
                    </motion.div>
                ) : loading ? (
                    <motion.div
                        key="loading"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                    >
                        <Skeletons />
                    </motion.div>
                ) : houses.length === 0 ? (
                    <motion.div
                        key="empty"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                    >
                        <EmptyState
                            variant="empty"
                            title={t("availability.noResults")}
                            description={t("availability.noResultsDescription")}
                        />
                    </motion.div>
                ) : (
                    <motion.div
                        key="list"
                        className="grid gap-6 mt-5"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                    >
                        {houses.map((house, index) => (
                            <motion.div
                                key={house.id}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.08, duration: 0.4 }}
                            >
                                <HouseCard house={house} onClick={(link) => navigate(link)} />
                            </motion.div>
                        ))}
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Pagination */}
            <Pagination
                totalPages={totalPages}
                currentPage={currentPage}
                onPageChange={setCurrentPage}
            />
        </motion.div>
    );
}
