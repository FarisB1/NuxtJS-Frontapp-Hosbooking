import * as React from "react";
import * as LabelPrimitive from "@radix-ui/react-label";
import { Slot } from "@radix-ui/react-slot";
import {
    Controller,
    FormProvider,
    type ControllerProps,
    type FieldPath,
    type FieldValues,
} from "react-hook-form";

import { cn } from "@/lib";
import { Label } from "@/components/ui";
import {
    FormFieldContext,
    FormItemContext,
    useFormField,
} from "./form-context";

/**
 * Re-export RHF’s provider so you can do:
 * <Form {...methods}> … </Form>
 */
const Form = FormProvider;

/**
 * The RHF <Controller/> wrapper you already had.
 * Kept 100% API compatible.
 */
const FormField = <
    TFieldValues extends FieldValues = FieldValues,
    TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>
>({
      ...props
  }: ControllerProps<TFieldValues, TName>) => {
    return (
        <FormFieldContext.Provider value={{ name: props.name }}>
            <Controller {...props} />
        </FormFieldContext.Provider>
    );
};

/**
 * Simple container for a single form control group (label + control + description + message)
 */
function FormItem({ className, ...props }: React.ComponentProps<"div">) {
    const id = React.useId();

    return (
        <FormItemContext.Provider value={{ id }}>
            <div
                data-slot="form-item"
                className={cn("grid gap-1.5 md:gap-2", className)}
                {...props}
            />
        </FormItemContext.Provider>
    );
}

/**
 * An optional helper when you want two items on a row in desktop, full width on mobile
 */
function FormRow({
                     className,
                     ...props
                 }: React.ComponentProps<"div">) {
    return (
        <div
            data-slot="form-row"
            className={cn("grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-5", className)}
            {...props}
        />
    );
}

/**
 * Label bound to the current field; turns red automatically when there is an error
 */
function FormLabel({
                       className,
                       ...props
                   }: React.ComponentProps<typeof LabelPrimitive.Root>) {
    const { error, formItemId } = useFormField();

    return (
        <Label
            data-slot="form-label"
            data-error={!!error}
            className={cn(
                "data-[error=true]:text-destructive",
                className
            )}
            htmlFor={formItemId}
            {...props}
        />
    );
}

/**
 * Wrap your actual input/select/etc with this.
 * It wires up aria-* correctly and propagates error state.
 */
function FormControl({
                         className,
                         ...props
                     }: React.ComponentProps<typeof Slot>) {
    const { error, formItemId, formDescriptionId, formMessageId } = useFormField();

    return (
        <Slot
            data-slot="form-control"
            id={formItemId}
            aria-describedby={
                !error
                    ? formDescriptionId
                    : `${formDescriptionId} ${formMessageId}`
            }
            aria-invalid={!!error}
            className={className}
            {...props}
        />
    );
}

/**
 * Optional helper to show helper text under a field
 */
function FormDescription({
                             className,
                             ...props
                         }: React.ComponentProps<"p">) {
    const { formDescriptionId } = useFormField();

    return (
        <p
            data-slot="form-description"
            id={formDescriptionId}
            className={cn("text-muted-foreground text-xs md:text-sm", className)}
            {...props}
        />
    );
}

/**
 * Error message bound to current field.
 */
function FormMessage({
                         className,
                         ...props
                     }: React.ComponentProps<"p">) {
    const { error, formMessageId } = useFormField();
    const body = error ? String(error?.message ?? "") : props.children;

    if (!body) return null;

    return (
        <p
            data-slot="form-message"
            id={formMessageId}
            className={cn("text-destructive text-xs md:text-sm", className)}
            {...props}
        >
            {body}
        </p>
    );
}

export {
    Form,
    FormField,
    FormItem,
    FormRow,
    FormLabel,
    FormControl,
    FormDescription,
    FormMessage,
};
