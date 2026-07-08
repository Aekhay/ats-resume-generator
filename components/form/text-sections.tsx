"use client";

import { useFormContext } from "react-hook-form";
import { ResumeData } from "@/lib/schema";
import { Field, Textarea } from "@/components/ui/field";
import { CollapsibleSection } from "@/components/ui/section";
import { skillsToList } from "@/lib/utils";

export function SummarySection() {
  const { register, watch } = useFormContext<ResumeData>();
  const summary = watch("summary");
  return (
    <CollapsibleSection title="Professional Summary" badge={summary?.trim() ? "✓" : undefined}>
      <Field
        label="Summary"
        hint="4–6 lines: years of experience, industry, strongest skills, a measurable achievement. Nothing generic."
      >
        <Textarea rows={5} placeholder="Senior QA engineer with 5+ years…" {...register("summary")} />
      </Field>
    </CollapsibleSection>
  );
}

export function SkillsSection() {
  const { register, watch } = useFormContext<ResumeData>();
  const skills = watch("skills");
  const count = skillsToList(skills || "").length;
  return (
    <CollapsibleSection title="Core Skills" badge={count || undefined}>
      <Field label="Skills" hint="Comma-separated keyword list.">
        <Textarea
          rows={3}
          placeholder="Quality Assurance, Automation Testing, Selenium, Python, API Testing, JIRA, CI/CD"
          {...register("skills")}
        />
      </Field>
    </CollapsibleSection>
  );
}

export function JobDescriptionSection() {
  const { register, watch } = useFormContext<ResumeData>();
  const jd = watch("jobDescription");
  return (
    <CollapsibleSection
      title="Target Job Description"
      badge={jd?.trim() ? "✓" : undefined}
      defaultOpen={false}
    >
      <Field label="Paste a job posting" hint="Used only to check keyword coverage — nothing is stuffed in automatically.">
        <Textarea rows={6} placeholder="Paste the job description here (optional)" {...register("jobDescription")} />
      </Field>
    </CollapsibleSection>
  );
}
