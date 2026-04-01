import * as React from "react"
import * as ToggleGroupPrimitive from "@radix-ui/react-toggle-group"
import { type VariantProps } from "class-variance-authority"

import { cn } from "@/lib"
import { toggleVariants } from "@/components/ui"

const ToggleGroupContext = React.createContext<
    VariantProps<typeof toggleVariants>
>({
  size: "default",
  variant: "default",
})

function ToggleGroup({
                       className,
                       variant,
                       size,
                       children,
                       ...props
                     }: React.ComponentProps<typeof ToggleGroupPrimitive.Root> &
    VariantProps<typeof toggleVariants>) {
  return (
      <ToggleGroupPrimitive.Root
          data-slot="toggle-group"
          data-variant={variant}
          data-size={size}
          className={cn(
              "group/toggle-group flex w-fit items-center rounded-md data-[variant=outline]:shadow-xs",
              className
          )}
          {...props}
      >
        <ToggleGroupContext.Provider value={{ variant, size }}>
          {children}
        </ToggleGroupContext.Provider>
      </ToggleGroupPrimitive.Root>
  )
}

function ToggleGroupItem({
                           className,
                           children,
                           variant,
                           size,
                           ...props
                         }: React.ComponentProps<typeof ToggleGroupPrimitive.Item> &
    VariantProps<typeof toggleVariants>) {
  const context = React.useContext(ToggleGroupContext)

  return (
      <ToggleGroupPrimitive.Item
          data-slot="toggle-group-item"
          data-variant={context.variant || variant}
          data-size={context.size || size}
          className={cn(
              toggleVariants({
                variant: context.variant || variant,
                size: context.size || size,
              }),
              // Updated styles: consistent border radius, better visibility in dark mode
              "min-w-0 flex-1 shrink-0 rounded-md shadow-none " +
              "border border-input data-[state=on]:bg-accent data-[state=on]:text-accent-foreground " +
              "dark:data-[state=on]:bg-blue-600 dark:data-[state=on]:text-white " +
              "focus:z-10 focus-visible:z-10 transition-colors",
              className
          )}
          {...props}
      >
        {children}
      </ToggleGroupPrimitive.Item>
  )
}

export { ToggleGroup, ToggleGroupItem }
