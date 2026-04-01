type AppConfigType = {
    name: string;
    github: {
        title: string;
        url: string;
    };
    author: {
        name: string;
        url: string;
    };
};

export const appConfig = {
    name: import.meta.env.VITE_APP_NAME ?? "HOSBOOKING PWA",
    github: {
        title: "HOSBOOKING PWA",
        url: "https://www.hosbooking.com",
    },
    author: {
        name: "Snowoffice GmbH",
        url: "https://www.hosbooking.com",
    },
} satisfies AppConfigType;

export const baseUrl: string = import.meta.env.VITE_BASE_URL ?? "";