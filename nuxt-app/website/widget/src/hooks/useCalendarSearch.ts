import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { checkAvailabilityRedirect } from "@/api";
import { ROUTES } from "@/config";

type Defaults = Partial<{
  checkIn: Date | string;
  checkOut: Date | string;
  adults: string;
  children: string;
  rooms: string;
}>;

export function useCalendarSearch(
  defaultValues?: Defaults,
  mode: "availability" | "house" | "smart" = "smart"
) {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const groupId = searchParams.get("groupId") ?? undefined;

  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);

  const parseDate = (v?: Date | string | null) => {
    if (!v) return undefined;
    if (v instanceof Date) return isNaN(v.getTime()) ? undefined : v;
    const d = new Date(v);
    return isNaN(d.getTime()) ? undefined : d;
    // NOTE: if you ever receive "yyyy-MM-dd" strings, this still works.
  };

  // Prefer URL params over defaults
  const [checkIn, setCheckIn] = useState<Date | undefined>(() => {
    const fromParams = searchParams.get("checkIn");
    const fromDefault = defaultValues?.checkIn;
    return parseDate(fromParams ?? fromDefault) ?? today;
  });

  const [checkOut, setCheckOut] = useState<Date | undefined>(() => {
    const fromParams = searchParams.get("checkOut");
    const fromDefault = defaultValues?.checkOut;
    return parseDate(fromParams ?? fromDefault) ?? tomorrow;
  });

  const [adults, setAdults] = useState<string>(
    searchParams.get("adults") || defaultValues?.adults || "1"
  );
  const [children, setChildren] = useState<string>(
    searchParams.get("children") || defaultValues?.children || "0"
  );
  const [rooms, setRooms] = useState<string>(
    searchParams.get("rooms") || defaultValues?.rooms || "1"
  );

  // Keep state in sync with URL
  useEffect(() => {
    const checkInParam = searchParams.get("checkIn");
    const checkOutParam = searchParams.get("checkOut");
    const adultsParam = searchParams.get("adults");
    const childrenParam = searchParams.get("children");
    const roomsParam = searchParams.get("rooms");

    const parsedIn = parseDate(checkInParam || undefined);
    if (parsedIn) setCheckIn(parsedIn);

    const parsedOut = parseDate(checkOutParam || undefined);
    if (parsedOut) setCheckOut(parsedOut);

    if (adultsParam) setAdults(adultsParam);
    if (childrenParam) setChildren(childrenParam);
    if (roomsParam) setRooms(roomsParam);
  }, [searchParams]);

  // Ensure checkOut >= checkIn
  useEffect(() => {
    if (checkIn && checkOut && checkOut < checkIn) {
      setCheckOut(checkIn);
    }
  }, [checkIn, checkOut]);

  const formatDate = (d?: Date) =>
    d
      ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
        d.getDate()
      ).padStart(2, "0")}`
      : "";

  const buildQuery = () => {
    const base = {
      checkIn: formatDate(checkIn),
      checkOut: formatDate(checkOut),
      adults,
      children,
      rooms,
    };
    return groupId ? { ...base, groupId } : base;
  };

  const search = () => {
    const query = buildQuery();

    if (mode === "house") {
      // Update the URL params so the rest of the app can react, even if identical
      setSearchParams(query);
      return;
    }

    if (mode === "availability") {
      // Force route update even if URL is identical
      navigate(`${ROUTES.availability}?${new URLSearchParams(query).toString()}`, {
        state: { ts: Date.now() },
        replace: false,
      });
      return;
    }

    // mode === "smart"
    checkAvailabilityRedirect(query, navigate);
  };

  return {
    checkIn,
    setCheckIn,
    checkOut,
    setCheckOut,
    adults,
    setAdults,
    children,
    setChildren,
    rooms,
    setRooms,
    search,
    groupId,
  };
}
