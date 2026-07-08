"use client";

import { ReactNode, useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export function CollapsibleSection({
  title,
  badge,
  defaultOpen = true,
  children,
}: {
  title: string;
  badge?: string | number;
  defaultOpen?: boolean;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="mb-6">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="mb-3 flex w-full items-center gap-2 border-b border-rule pb-2 text-left font-display text-[15px] font-medium text-ink dark:border-rule/20 dark:text-paper"
      >
        <span className="text-brass">—</span>
        <span>{title}</span>
        {badge ? (
          <span className="ml-auto font-mono text-[10px] text-steel">{badge}</span>
        ) : (
          <span className="ml-auto" />
        )}
        <ChevronDown
          size={14}
          className={cn("text-steel transition-transform", open && "rotate-180")}
        />
      </button>
      {open && <div>{children}</div>}
    </div>
  );
}
