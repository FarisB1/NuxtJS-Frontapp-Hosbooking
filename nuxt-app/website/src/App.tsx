import * as Sentry from "@sentry/react";
import { BrowserRouter, HashRouter } from "react-router-dom";
import { Toaster } from "sonner";
import Router from "@/Router";
import { CookieBanner, ServiceWorkerUpdateToast, VersionBadge } from '@/components/common';
import { AppProviders } from "@/Providers";
import { motion } from "framer-motion";

const AppRouter =
  import.meta.env.VITE_USE_HASH_ROUTE === "true" ? HashRouter : BrowserRouter;

function CrashFallback() {
  return (
    <div className="p-6 text-center">
      <h1 className="text-xl font-semibold mb-2">Something went wrong</h1>
      <p className="text-muted-foreground">
        Please refresh the page. We’ve been notified of the error.
      </p>
    </div>
  );
}

function AppInner() {
  return (
    <AppRouter>
      <AppProviders>
        <Toaster
          position="top-center"
          toastOptions={{
            className: "z-[99999]",
          }}
        />
        <motion.div
          id="theme-wrapper"
          initial={{ opacity: 0, filter: "blur(4px)" }}
          animate={{ opacity: 1, filter: "blur(0px)" }}
          transition={{ duration: 0.4 }}
        >
          <CookieBanner />
          {/*<RouteLoader />*/}
          <Router />
          <ServiceWorkerUpdateToast />
          <VersionBadge />
        </motion.div>
      </AppProviders>
    </AppRouter>
  );
}

function App() {
  return (
    <Sentry.ErrorBoundary fallback={<CrashFallback />}>
      <AppInner />
    </Sentry.ErrorBoundary>
  );
}

const AppWithProfiler = Sentry.withProfiler(App);
AppWithProfiler.displayName = "AppWithProfiler";

export default AppWithProfiler;
