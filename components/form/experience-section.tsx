"use client";

import { useFieldArray, useFormContext } from "react-hook-form";
import { ResumeData } from "@/lib/schema";
import { newId } from "@/lib/default-data";
import { Field, Input, Textarea } from "@/components/ui/field";
import { CollapsibleSection } from "@/components/ui/section";
import { SortableList } from "@/components/ui/sortable-list";
import { Button } from "@/components/ui/button";

export function ExperienceSection() {
  const { register, control } = useFormContext<ResumeData>();
  const { fields, append, remove, move } = useFieldArray({ control, name: "experience" });

  return (
    <CollapsibleSection title="Experience" badge={fields.length || undefined}>
      <SortableList
        items={fields}
        onMove={move}
        onRemove={(id) => {
          const idx = fields.findIndex((f) => f.id === id);
          if (idx > -1) remove(idx);
        }}
        renderItem={(item, idx) => (
          <div>
            <div className="grid grid-cols-2 gap-2.5">
              <Field label="Job Title">
                <Input {...register(`experience.${idx}.title`)} />
              </Field>
              <Field label="Company">
                <Input {...register(`experience.${idx}.company`)} />
              </Field>
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              <Field label="Location">
                <Input {...register(`experience.${idx}.location`)} />
              </Field>
              <Field label="Start">
                <Input placeholder="Mar 2023" {...register(`experience.${idx}.startDate`)} />
              </Field>
              <Field label="End">
                <Input placeholder="Present" {...register(`experience.${idx}.endDate`)} />
              </Field>
            </div>
            <Field label="Short Overview">
              <Textarea rows={2} placeholder="One-line context for the role" {...register(`experience.${idx}.overview`)} />
            </Field>
            <Field label="Achievement bullets (one per line)" hint="Start each line with a strong verb; add a number where it's true.">
              <Textarea
                rows={4}
                placeholder={"Reduced regression testing time by 40% by…\nBuilt an automation suite covering 82% of…"}
                {...register(`experience.${idx}.bullets`)}
              />
            </Field>
          </div>
        )}
      />
      <Button
        type="button"
        variant="secondary"
        className="w-full border-dashed"
        onClick={() =>
          append({
            id: newId(),
            title: "",
            company: "",
            location: "",
            startDate: "",
            endDate: "",
            current: false,
            overview: "",
            bullets: "",
          })
        }
      >
        + Add Position
      </Button>
    </CollapsibleSection>
  );
}
