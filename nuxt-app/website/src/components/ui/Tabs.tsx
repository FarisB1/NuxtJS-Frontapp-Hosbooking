import * as React from "react";
import * as TabsPrimitive from "@radix-ui/react-tabs";
import { cn } from "@/lib";

function Tabs({
                  className,
                  ...props
              }: React.ComponentProps<typeof TabsPrimitive.Root>) {
    return (
        <TabsPrimitive.Root
            data-slot="tabs"
            className={cn("flex flex-col", className)}
            {...props}
        />
    );
}

function TabsList({
                      className,
                      ...props
                  }: React.ComponentProps<typeof TabsPrimitive.List>) {
    return (
        <TabsPrimitive.List
            data-slot="tabs-list"
            className={cn(
                "grid grid-cols-4 w-full",
                "sm:grid-cols-4 sm:max-w-[720px] sm:mx-auto",
                "gap-0 sm:gap-3 p-0 sm:p-3 mt-3",
                "rounded-full bg-muted shadow-inner overflow-hidden",
                className
            )}
            {...props}
        />
    );
}

function TabsTrigger({
                         className,
                         ...props
                     }: React.ComponentProps<typeof TabsPrimitive.Trigger>) {
    return (
        <TabsPrimitive.Trigger
            className={cn(
                "w-full h-full text-center", // 🔥 equal width per column
                "flex flex-col items-center justify-center",
                "gap-1 px-2 py-2 text-[11px] sm:text-sm font-medium",
                "rounded-full transition-all duration-300 ease-in-out",
                "bg-muted text-muted-foreground hover:bg-accent/60 hover:text-accent-foreground",
                "data-[state=active]:bg-primary data-[state=active]:text-primary-foreground",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                "[&_svg]:shrink-0 [&_svg]:w-5 [&_svg]:h-5",
                className
            )}
            {...props}
        />
    );
}

function TabsContent({
                         className,
                         ...props
                     }: React.ComponentProps<typeof TabsPrimitive.Content>) {
    return (
        <TabsPrimitive.Content
            data-slot="tabs-content"
            className={cn("flex-1 outline-none mt-3 sm:mt-4", className)}
            {...props}
        />
    );
}

export { Tabs, TabsList, TabsTrigger, TabsContent };
