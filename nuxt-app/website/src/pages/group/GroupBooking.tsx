import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { RouteLoader } from "@/components/ui"; // RouteLoader spinner; Toast optional
import { ROUTES } from "@/config";
import {fetchGroup} from "@/api";

export default function GroupBooking() {
  const [params] = useSearchParams();
  const groupId = params.get("groupId");
  const navigate = useNavigate();

  useEffect(() => {
    let cancelled = false;

    async function run() {
      // 1) No groupId → NotFound
      if (!groupId) {
        navigate(ROUTES.notFound, { replace: true });
        return;
      }

      // 2) Fetch group
      const res = await fetchGroup({ groupId });

      if (cancelled) return;

      if (!res.success || !res.data?.group) {
        // Optional: show reason
        // Toast?.error?.(res.message ?? "Invalid or expired group.");
        navigate(ROUTES.notFound, { replace: true });
        return;
      }

      // 3) Safe-redirect to the provided link (force a leading slash)
      const raw = res.data.group.link; // e.g. "availability?checkIn=...&groupId=..."
      const target = raw.startsWith("/") ? raw : `/${raw}`;

      // Optional: extra safety – only allow in-app paths
      try {
        const url = new URL(target, window.location.origin);
        if (url.origin !== window.location.origin) {
          // Don’t allow external redirects
          navigate(ROUTES.notFound, { replace: true });
          return;
        }
      } catch {
        navigate(ROUTES.notFound, { replace: true });
        return;
      }

      navigate(target, { replace: true });
    }

    run();
    return () => {
      cancelled = true;
    };
  }, [groupId, navigate]);

  // Shows while fetching/redirecting
  return <RouteLoader />;
}
