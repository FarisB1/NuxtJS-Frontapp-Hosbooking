import { useEffect, useState } from "react"
import { useNavigate, useSearchParams } from "react-router-dom"
import { ROUTES } from "@/config";
import { checkAvailabilityRedirect } from "@/api";

export function useCalendarSearch(
  defaultValues?: Partial<{
    checkIn: Date | string;
    checkOut: Date | string;
    adults: string;
    children: string;
    rooms: string;
  }>,
  mode: "availability" | "house" | "smart" = "smart"
) {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const groupId = searchParams.get("groupId") ?? undefined;

  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);

  const parseDate = (v?: string | Date | null) => {
    if (!v) return undefined;
    if (v instanceof Date) return isNaN(v.getTime()) ? undefined : v;
    const d = new Date(v);
    return isNaN(d.getTime()) ? undefined : d;
  };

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

  useEffect(() => {
    const checkInParam = searchParams.get("checkIn");
    const checkOutParam = searchParams.get("checkOut");
    const adultsParam = searchParams.get("adults");
    const childrenParam = searchParams.get("children");
    const roomsParam = searchParams.get("rooms");

    const parsedIn = parseDate(checkInParam);
    if (parsedIn) setCheckIn(parsedIn);

    const parsedOut = parseDate(checkOutParam);
    if (parsedOut) setCheckOut(parsedOut);

    if (adultsParam) setAdults(adultsParam);
    if (childrenParam) setChildren(childrenParam);
    if (roomsParam) setRooms(roomsParam);
  }, [searchParams]);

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

  const search = () => {
    const base = {
      checkIn: formatDate(checkIn),
      checkOut: formatDate(checkOut),
      adults,
      children,
      rooms,
    };
    const query: Record<string, string> = groupId ? { ...base, groupId } : { ...base };

    if (mode === "house") {
      return query;
    } else if (mode === "availability") {
      navigate(
        `${ROUTES.availability}?${new URLSearchParams(query).toString()}`,
        {
          state: { ts: Date.now() },
          replace: false,
        }
      );
    } else {
      // mode === "smart"
      checkAvailabilityRedirect(query, navigate);
    }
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
