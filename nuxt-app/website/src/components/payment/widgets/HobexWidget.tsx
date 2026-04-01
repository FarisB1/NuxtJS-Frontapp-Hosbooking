import { useEffect, useRef } from "react";
import * as Sentry from "@sentry/react";
import { reportError, reportMessage } from "@/lib";

interface HobexWidgetProps {
  widgetUrl: string;
  brands: string;
  redirectUrl: string;
  onReady?: () => void;
}

const HobexWidget: React.FC<HobexWidgetProps> = ({
                                                   widgetUrl,
                                                   brands,
                                                   redirectUrl,
                                                   onReady,
                                                 }) => {
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    // Guard: required props
    if (!widgetUrl || !brands) {
      reportMessage("Hobex: missing widgetUrl or brands", {
        level: "error",
        tags: { area: "payment", provider: "hobex" },
        extra: { hasWidgetUrl: !!widgetUrl, hasBrands: !!brands },
      });
      return;
    }
    if (!formRef.current) return;

    // Breadcrumb for context
    Sentry.addBreadcrumb({
      category: "payment",
      level: "info",
      message: "Hobex: loading widget script",
      data: { widgetUrl },
    });

    // Remove any previous Hobex script
    const oldScript = document.querySelector('script[data-hobex-script]');
    if (oldScript) oldScript.remove();

    const script = document.createElement("script");
    script.src = widgetUrl;
    script.async = true;
    script.setAttribute("data-hobex-script", "true");

    script.onload = () => {
      onReady?.();
    };

    script.onerror = () => {
      reportError(new Error("Hobex widget script failed to load"), "Hobex: script load error", {
        tags: { area: "payment", provider: "hobex" },
        extra: { widgetUrl },
      });
    };

    document.body.appendChild(script);

    return () => {
      script.remove();
    };
  }, [widgetUrl, brands, onReady]);

  return (
    <div
      className="not-prose isolate bg-white text-black p-4 rounded-md shadow-md"
      style={{ colorScheme: "light" }}
    >
      <form
        ref={formRef}
        action={redirectUrl}
        className="paymentWidgets"
        data-brands={brands}
        style={{ all: "initial", fontFamily: "inherit", display: "block" }}
      />
    </div>
  );
};

export default HobexWidget;
