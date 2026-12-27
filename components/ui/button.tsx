import type { ComponentProps } from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

export const buttonVariants = cva(
  "inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 text-center leading-tight font-extrabold select-none disabled:pointer-events-none disabled:opacity-50 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary:
          "raised bg-teal text-deep [--pen:--theme(--color-deep)] hover:bg-teal/90",
        secondary: "raised bg-card text-ink hover:bg-mist",
        dark: "raised bg-deep text-white [--pen:--theme(--color-deep)] hover:bg-deep/90",
        danger:
          "raised bg-card text-coral-dark [--pen:--theme(--color-coral-dark)] hover:bg-coral-1",
        ghost: "text-teal-dark transition-colors hover:bg-teal-1",
      },
      size: {
        sm: "min-h-10 px-4 text-sm [&_svg]:size-4",
        default: "min-h-12 px-5 text-base [&_svg]:size-5",
        lg: "min-h-14 px-7 text-lg [&_svg]:size-6",
        icon: "size-11 [&_svg]:size-5",
      },
    },
    defaultVariants: { variant: "primary", size: "default" },
  },
);

type ButtonProps = ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & { asChild?: boolean };

export function Button({
  className,
  variant,
  size,
  asChild,
  type = "button",
  ...props
}: ButtonProps) {
  const Comp = asChild ? Slot : "button";
  return (
    <Comp
      type={asChild ? undefined : type}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  );
}
