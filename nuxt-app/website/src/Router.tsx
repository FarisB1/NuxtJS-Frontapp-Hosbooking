// src/Router.tsx
import { Routes, Route } from "react-router-dom";
import { Suspense, lazy } from "react";
import { AppLayout } from "@/components/layout";
import { RouteLoader } from "@/components/ui";
import { ROUTES } from "@/config";

// Pages (route-level code splitting)
const Home = lazy(() => import("@/pages/home/Home"));
const Availability = lazy(() => import("@/pages/availability/Availability"));
const House = lazy(() => import("@/pages/house/House"));
const WalkIn = lazy(() => import("@/pages/walkin/WalkIn"));
const ReservationPage = lazy(() => import("@/pages/reservation/Reservation"));
const NotMatch = lazy(() => import("@/pages/NotMatch"));
const CheckReservation = lazy(() => import("@/pages/CheckReservation"));
const NotFoundStandalone = lazy(() => import("@/pages/NotFoundStandalone"));

const GroupBooking = lazy(() => import("@/pages/group/GroupBooking"));

// Payment flows (heavy: split too)
const SaferPayProcess = lazy(() => import("@/components/payment/process/SaferPayProcess"));
const PaymentProcess = lazy(() => import("@/components/payment/process/PaymentProcess"));
const PaymentSuccess = lazy(() => import("@/components/payment/process/PaymentSuccess"));
const PaymentError = lazy(() => import("@/components/payment/process/PaymentError"));

export default function Router() {
  return (
    <Suspense fallback={<RouteLoader />}>
      <Routes>
        <Route path={ROUTES.notFoundStandalone} element={<NotFoundStandalone />} />

        <Route element={<AppLayout />}>
          <Route path={ROUTES.home} element={<Home />} />
          <Route path={ROUTES.availability} element={<Availability />} />
          <Route path={ROUTES.check} element={<CheckReservation />} />
          <Route path={ROUTES.house()} element={<House />} />
          <Route path={ROUTES.booking} element={<WalkIn />} />
          <Route path={ROUTES.viewBooking} element={<ReservationPage />} />

          <Route path={ROUTES.groupBooking} element={<GroupBooking />} />

          <Route path={ROUTES.saferPayProcess()} element={<SaferPayProcess />} />
          <Route path={ROUTES.paymentProcess()} element={<PaymentProcess />} />
          <Route path={ROUTES.paymentSuccess()} element={<PaymentSuccess />} />
          <Route path={ROUTES.paymentError()} element={<PaymentError />} />

          <Route path={ROUTES.notFound} element={<NotMatch />} />
          <Route path={ROUTES.wildcard} element={<NotMatch />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
