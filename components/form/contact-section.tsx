"use client";

import { useFormContext } from "react-hook-form";
import { ResumeData } from "@/lib/schema";
import { Field, Input } from "@/components/ui/field";
import { CollapsibleSection } from "@/components/ui/section";

export function ContactSection() {
  const { register, watch } = useFormContext<ResumeData>();
  const name = watch("contact.name");
  const email = watch("contact.email");

  return (
    <CollapsibleSection title="Contact" badge={name && email ? "✓" : undefined}>
      <Field label="Full Name">
        <Input placeholder="Jordan Lee" {...register("contact.name")} />
      </Field>
      <Field label="Headline / Title (optional)">
        <Input placeholder="Senior SQA Engineer" {...register("contact.title")} />
      </Field>
      <div className="grid grid-cols-2 gap-2.5">
        <Field label="Phone">
          <Input placeholder="+92 3XX XXXXXXX" {...register("contact.phone")} />
        </Field>
        <Field label="Email">
          <Input placeholder="you@example.com" {...register("contact.email")} />
        </Field>
      </div>
      <div className="grid grid-cols-2 gap-2.5">
        <Field label="Location">
          <Input placeholder="City, Country" {...register("contact.location")} />
        </Field>
        <Field label="LinkedIn">
          <Input placeholder="linkedin.com/in/…" {...register("contact.linkedin")} />
        </Field>
      </div>
      <div className="grid grid-cols-2 gap-2.5">
        <Field label="GitHub">
          <Input placeholder="github.com/…" {...register("contact.github")} />
        </Field>
        <Field label="Portfolio">
          <Input placeholder="yoursite.com" {...register("contact.portfolio")} />
        </Field>
      </div>
    </CollapsibleSection>
  );
}
