"use client";

import { InputHTMLAttributes, TextareaHTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";

export const Label = ({ children }: { children: React.ReactNode }) => (
  <label className="mb-1.5 block font-mono text-[10px] uppercase tracking-wider text-steel">
    {children}
  </label>
);

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        "w-full rounded-md border border-rule bg-panel px-3 py-2 text-sm text-ink outline-none transition-colors",
        "focus:border-brass dark:border-rule/30 dark:bg-white/5 dark:text-paper dark:placeholder:text-steel/60",
        className
      )}
      {...props}
    />
  )
);
Input.displayName = "Input";

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(
  ({ className, ...props }, ref) => (
    <textarea
      ref={ref}
      className={cn(
        "w-full resize-y rounded-md border border-rule bg-panel px-3 py-2 text-sm leading-relaxed text-ink outline-none transition-colors",
        "focus:border-brass dark:border-rule/30 dark:bg-white/5 dark:text-paper dark:placeholder:text-steel/60",
        className
      )}
      {...props}
    />
  )
);
Textarea.displayName = "Textarea";

export const Field = ({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) => (
  <div className="mb-3">
    <Label>{label}</Label>
    {children}
    {hint && <p className="mt-1 text-[11px] text-steel">{hint}</p>}
  </div>
);
