"use client";

import { AtsResult } from "@/lib/ats";
import { cn } from "@/lib/utils";

const DOT_COLOR = {
  good: "bg-good",
  warn: "bg-warn",
  bad: "bg-bad",
};

export function AtsPanel({ result }: { result: AtsResult }) {
  return (
    <div className="mx-auto mt-6 w-full max-w-[680px] rounded-lg border border-rule bg-panel p-5 dark:border-rule/20 dark:bg-white/5 print:hidden">
      <h3 className="mb-3 font-display text-sm font-medium text-ink dark:text-paper">
        ATS &amp; recruiter check
      </h3>
      <div className="space-y-1.5">
        {result.rows.map((row, i) => (
          <div key={i} className="flex items-center gap-2.5 text-xs text-ink dark:text-paper/90">
            <span className={cn("h-1.5 w-1.5 flex-none rounded-full", DOT_COLOR[row.status])} />
            <span>{row.text}</span>
          </div>
        ))}
      </div>
      {result.missingKeywords.length > 0 && (
        <div className="mt-4">
          <div className="mb-1.5 font-mono text-[10px] uppercase tracking-wider text-steel">
            Missing keywords
          </div>
          <div className="flex flex-wrap gap-1.5">
            {result.missingKeywords.slice(0, 20).map((kw) => (
              <span
                key={kw}
                className="rounded-full border border-rule px-2 py-0.5 font-mono text-[10px] text-steel dark:border-rule/30"
              >
                {kw}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
