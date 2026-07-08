"use client";

import { useFormContext } from "react-hook-form";
import { ResumeData } from "@/lib/schema";
import { ClassicTemplate } from "./templates/classic-template";
import { ModernTemplate } from "./templates/modern-template";
import { MinimalTemplate } from "./templates/minimal-template";
import { TemplateSelector } from "./template-selector";

export function ResumePreview() {
  const { watch } = useFormContext<ResumeData>();
  const data = watch();
  const template = data.meta?.template ?? "classic";

  return (
    <div className="flex flex-col items-center">
      <TemplateSelector />
      <div
        id="resume-print-page"
        className="w-full max-w-[680px] rounded-sm bg-white px-14 py-12 shadow-page print:max-w-none print:shadow-none print:px-0 print:py-0"
      >
        {template === "modern" && <ModernTemplate data={data} />}
        {template === "minimal" && <MinimalTemplate data={data} />}
        {(template === "classic" || !template) && <ClassicTemplate data={data} />}
      </div>
    </div>
  );
}
