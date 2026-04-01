import React from "react";
import { createRoot } from "react-dom/client";
import {WidgetApp} from "@/widget/WidgetApp.tsx";
import './i18n';

if (import.meta.env.MODE === "development") {
    const rootElement = document.getElementById("root");

    if (!rootElement) {
        throw new Error("❌ Root element not found");
    }

    createRoot(rootElement).render(
        <React.StrictMode>
            <WidgetApp
                houseId="Tzk4KzZYUjg1SFZCeENjQm0xL3NGUT09"
                domain="test"
                search=
                    {{
                        checkIn: new Date().toISOString().split("T")[0],
                        checkOut: (() => {
                            const tomorrow = new Date();
                            tomorrow.setDate(tomorrow.getDate() + 1);
                            return tomorrow.toISOString().split("T")[0];
                        })(),
                        adults: "1",
                        children: "0",
                        rooms: "1",
                    }}
            />
        </React.StrictMode>
    );
}