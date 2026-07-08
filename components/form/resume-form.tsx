"use client";

import { useEffect, useMemo, useState } from "react";
import { useForm, FormProvider } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ResumeData, resumeSchema } from "@/lib/schema";
import { emptyResume } from "@/lib/default-data";
import { loadSavedResume, useAutosave, clearSavedResume } from "@/hooks/use-autosave";
import { computeAts } from "@/lib/ats";
import { exportResumeToDocx } from "@/lib/docx-export";
import { exportResumeToPdf } from "@/lib/pdf-export";

import { Header } from "@/components/layout/header";
import { ContactSection } from "@/components/form/contact-section";
import { SummarySection, SkillsSection, JobDescriptionSection } from "@/components/form/text-sections";
import { ExperienceSection } from "@/components/form/experience-section";
import { ProjectsSection } from "@/components/form/projects-section";
import { EducationSection } from "@/components/form/education-section";
import { CertificationsSection } from "@/components/form/certifications-section";
import { ResumePreview } from "@/components/preview/resume-preview";
import { AtsPanel } from "@/components/ats/ats-panel";
import { Button } from "@/components/ui/button";

export function ResumeForm() {
  const methods = useForm<ResumeData>({
    resolver: zodResolver(resumeSchema),
    defaultValues: emptyResume,
    mode: "onChange",
  });
  const { watch, reset, getValues } = methods;

  // Hydrate from localStorage after mount (avoids SSR/client hydration mismatch)
  useEffect(() => {
    reset(loadSavedResume());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const saveStatus = useAutosave(watch);
  const data = watch();
  const ats = useMemo(() => computeAts(data), [data]);

  const [exporting, setExporting] = useState<"docx" | "pdf" | null>(null);

  async function handleExportDocx() {
    setExporting("docx");
    try {
      await exportResumeToDocx(getValues());
    } finally {
      setExporting(null);
    }
  }

  async function handleExportPdf() {
    setExporting("pdf");
    try {
      await exportResumeToPdf(getValues());
    } finally {
      setExporting(null);
    }
  }

  function handleReset() {
    if (window.confirm("Clear all resume data? This can't be undone.")) {
      clearSavedResume();
      reset(emptyResume);
    }
  }

  return (
    <FormProvider {...methods}>
      <Header
        score={ats.score}
        verdict={ats.verdict}
        saveStatus={saveStatus}
        onExportDocx={handleExportDocx}
        onExportPdf={handleExportPdf}
        exporting={exporting}
      />
      <div className="grid min-h-[calc(100vh-64px)] grid-cols-1 lg:grid-cols-[420px_1fr]">
        <aside className="border-b border-rule px-6 py-6 dark:border-rule/20 lg:max-h-[calc(100vh-64px)] lg:overflow-y-auto lg:border-b-0 lg:border-r print:hidden">
          <ContactSection />
          <SummarySection />
          <SkillsSection />
          <ExperienceSection />
          <ProjectsSection />
          <EducationSection />
          <CertificationsSection />
          <JobDescriptionSection />
          <Button variant="danger" type="button" onClick={handleReset} className="mt-2 px-0">
            Clear all data
          </Button>
        </aside>

        <main className="bg-[repeating-linear-gradient(0deg,transparent,transparent_39px,rgba(0,0,0,.015)_40px)] px-6 py-10 dark:bg-none lg:max-h-[calc(100vh-64px)] lg:overflow-y-auto">
          <ResumePreview />
          <AtsPanel result={ats} />
        </main>
      </div>
    </FormProvider>
  );
}
