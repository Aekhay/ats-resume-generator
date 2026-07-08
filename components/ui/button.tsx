"use client";

import { ButtonHTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "ghost" | "danger";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
}

const variants: Record<Variant, string> = {
  primary:
    "bg-ink text-paper border border-ink hover:-translate-y-px dark:bg-paper dark:text-ink dark:border-paper",
  secondary:
    "bg-transparent text-ink border border-rule hover:border-ink dark:text-paper dark:border-rule/40 dark:hover:border-paper",
  ghost: "bg-transparent text-steel hover:text-ink dark:hover:text-paper border-none",
  danger: "bg-transparent text-steel hover:text-bad border-none",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", ...props }, ref) => (
    <button
      ref={ref}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-md px-4 py-2 text-sm font-semibold transition-transform active:translate-y-0",
        variants[variant],
        className
      )}
      {...props}
    />
  )
);
Button.displayName = "Button";
