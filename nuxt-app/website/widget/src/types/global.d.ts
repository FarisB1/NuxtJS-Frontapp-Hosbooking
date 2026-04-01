export {};

declare global {
    interface Window {
        SnowofficeWidget: {
            init: (params: {
                containerId?: string;
                houseId: string;
                domain: string;
                checkIn?: string;
                checkOut?: string;
                adults?: string;
                children?: string;
                rooms?: string;
            }) => void;
        };
    }
}
