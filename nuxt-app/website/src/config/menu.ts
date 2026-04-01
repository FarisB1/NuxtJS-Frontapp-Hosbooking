import { LucideIcon } from "lucide-react";

export type MenuItemType = {
    title: string;
    url: string;
    external?: string;
    icon?: LucideIcon;
    items?: MenuItemType[];
};

export type MenuType = MenuItemType[];

export const mainMenu = [

] satisfies MenuType;
