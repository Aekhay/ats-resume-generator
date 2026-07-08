"use client";

import { useFieldArray, useFormContext } from "react-hook-form";
import { ResumeData } from "@/lib/schema";
import { newId } from "@/lib/default-data";
import { Field, Input, Textarea } from "@/components/ui/field";
import { CollapsibleSection } from "@/components/ui/section";
import { SortableList } from "@/components/ui/sortable-list";
import { Button } from "@/components/ui/button";

export function ProjectsSection() {
  const { register, control } = useFormContext<ResumeData>();
  const { fields, append, remove, move } = useFieldArray({ control, name: "projects" });

  return (
    <CollapsibleSection title="Projects" badge={fields.length || undefined} defaultOpen={false}>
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
              <Field label="Project Name">
                <Input {...register(`projects.${idx}.name`)} />
              </Field>
              <Field label="Technology">
                <Input {...register(`projects.${idx}.tech`)} />
              </Field>
            </div>
            <Field label="Description">
              <Textarea rows={2} {...register(`projects.${idx}.description`)} />
            </Field>
            <Field label="Achievements (one per line)">
              <Textarea rows={3} {...register(`projects.${idx}.achievements`)} />
            </Field>
          </div>
        )}
      />
      <Button
        type="button"
        variant="secondary"
        className="w-full border-dashed"
        onClick={() => append({ id: newId(), name: "", tech: "", description: "", achievements: "" })}
      >
        + Add Project
      </Button>
    </CollapsibleSection>
  );
}
