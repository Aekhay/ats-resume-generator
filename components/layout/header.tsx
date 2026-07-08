"use client";

import { Button } from "@/components/ui/button";
import { ThemeToggle } from "./theme-toggle";
import { SaveStatus } from "@/hooks/use-autosave";
import { cn } from "@/lib/utils";

export function Header({
  score,
  verdict,
  saveStatus,
  onExportDocx,
  onExportPdf,
  exporting,
}: {
  score: number;
  verdict: string;
  saveStatus: SaveStatus;
  onExportDocx: () => void;
  onExportPdf: () => void;
  exporting: "docx" | "pdf" | null;
}) {
  return (
    <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 border-b border-rule bg-paper/95 px-5 py-3 backdrop-blur dark:border-rule/20 dark:bg-ink/95 print:hidden">
      <div className="flex items-baseline gap-2">
        <span className="font-mono text-[11px] text-brass">§</span>
        <h1 className="font-display text-xl font-medium tracking-tight text-ink dark:text-paper">
          Resume Generator
        </h1>
        <span className="hidden font-mono text-[10px] uppercase tracking-wider text-steel sm:inline">
          {saveStatus === "saving" ? "Saving…" : saveStatus === "saved" ? "Saved" : ""}
        </span>
      </div>

      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2.5 rounded-full border border-rule py-1 pl-1 pr-3.5 dark:border-rule/20">
          <div
            className="grid h-8 w-8 place-items-center rounded-full"
            style={{
              background: `conic-gradient(rgb(var(--color-brass)) ${score}%, rgb(var(--color-rule)) 0)`,
            }}
          >
            <div className="grid h-6 w-6 place-items-center rounded-full bg-panel font-mono text-[10px] font-medium text-ink dark:bg-ink dark:text-paper">
              {score}
            </div>
          </div>
          <div className="leading-tight">
            <div className="font-mono text-[9px] uppercase tracking-wider text-steel">ATS Score</div>
            <div className="text-xs font-semibold text-ink dark:text-paper">{verdict}</div>
          </div>
        </div>

        <ThemeToggle />
        <Button variant="secondary" onClick={onExportDocx} disabled={exporting !== null}>
          {exporting === "docx" ? "Preparing…" : "Download .docx"}
        </Button>
        <Button onClick={onExportPdf} disabled={exporting !== null}>
          {exporting === "pdf" ? "Preparing…" : "Download PDF"}
        </Button>
      </div>
    </header>
  );
}
