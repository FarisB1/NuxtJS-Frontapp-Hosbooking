import React from "react";
import { createRoot } from "react-dom/client";
import { WidgetApp } from "@/widget";
import type { SearchParams } from "@/types";
import "@/index.css";

import sonnerCss from "@/assets/sonner.css?raw";

function injectWidget(params: {
    containerId?: string;
    houseId: string;
    domain: string;
    cssHref?: string;
    lang?: string;
    checkIn?: string;
    checkOut?: string;
    adults?: string;
    children?: string;
    rooms?: string;
}) {
    const container = document.getElementById(params.containerId ?? "snowoffice-widget");
    if (!container) throw new Error("❌ Snowoffice widget container not found");

    const shadowRoot = container.attachShadow({ mode: "open" });

    // Inject main widget stylesheet
    const widgetStyleLink = document.createElement("link");
    widgetStyleLink.rel = "stylesheet";
    widgetStyleLink.href = params.cssHref ?? "snowoffice-widget.css";
    shadowRoot.appendChild(widgetStyleLink);

    // Inject Sonner toast styles
    const sonnerStyle = document.createElement("style");
    sonnerStyle.textContent = sonnerCss;
    shadowRoot.appendChild(sonnerStyle);

    // Create mount point for React
    const mountPoint = document.createElement("div");
    shadowRoot.appendChild(mountPoint);

    // Setup default search params
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);

    const search: SearchParams = {
        checkIn: params.checkIn ?? today.toISOString().split("T")[0],
        checkOut: params.checkOut ?? tomorrow.toISOString().split("T")[0],
        adults: params.adults ?? "1",
        children: params.children ?? "0",
        rooms: params.rooms ?? "1",
    };

    // Render widget into Shadow DOM
    createRoot(mountPoint).render(
        <React.StrictMode>
            <WidgetApp
                houseId={params.houseId}
                domain={params.domain}
                search={search}
                lang={params.lang ?? "hr"}
                shadowRoot={shadowRoot}
            />
        </React.StrictMode>
    );
}

// Attach widget init to global
window.SnowofficeWidget = { init: injectWidget };
