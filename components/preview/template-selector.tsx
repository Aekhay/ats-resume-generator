"use client";

import { useFormContext } from "react-hook-form";
import { ResumeData, TemplateId } from "@/lib/schema";
import { cn } from "@/lib/utils";

const OPTIONS: { id: TemplateId; label: string }[] = [
  { id: "classic", label: "Classic" },
  { id: "modern", label: "Modern" },
  { id: "minimal", label: "Minimal" },
];

export function TemplateSelector() {
  const { watch, setValue } = useFormContext<ResumeData>();
  const active = watch("meta.template");

  return (
    <div className="mb-4 flex items-center gap-2 print:hidden">
      <span className="font-mono text-[10px] uppercase tracking-wider text-steel">Template</span>
      <div className="flex gap-1.5">
        {OPTIONS.map((opt) => (
          <button
            key={opt.id}
            type="button"
            onClick={() => setValue("meta.template", opt.id, { shouldDirty: true })}
            className={cn(
              "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
              active === opt.id
                ? "border-ink bg-ink text-paper dark:border-paper dark:bg-paper dark:text-ink"
                : "border-rule text-steel hover:border-ink hover:text-ink dark:border-rule/30 dark:hover:border-paper dark:hover:text-paper"
            )}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}
