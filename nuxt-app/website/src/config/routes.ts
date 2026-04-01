export const ROUTES = {
    home: "/",
    availability: "/availability",
    check: "/check",
    house: (id: string | number = ":id") => `/house/${id}`,
    booking: "/booking",
    viewBooking: "/viewBooking",
    notFoundStandalone: "/not-found-standalone",

    // payments
    saferPayProcess: (reservationId: string | number = ":reservationId") =>
        `/saferPayProcess/${reservationId}`,
    paymentProcess: (
        provider: string = ":provider",
        reservationId: string | number = ":reservationId"
    ) => `/paymentProcess/${provider}/${reservationId}`,
    paymentSuccess: (reservationId: string | number = ":reservationId") =>
        `/paymentSuccess/${reservationId}`,
    paymentError: (reservationId: string | number = ":reservationId") =>
        `/paymentError/${reservationId}`,

    notFound: "/not-found",
    wildcard: "*",
    groupBooking: "/groupBooking",
    impressum: "/impressum",
} as const;
