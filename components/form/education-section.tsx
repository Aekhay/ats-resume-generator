"use client";

import { useFieldArray, useFormContext } from "react-hook-form";
import { ResumeData } from "@/lib/schema";
import { newId } from "@/lib/default-data";
import { Field, Input } from "@/components/ui/field";
import { CollapsibleSection } from "@/components/ui/section";
import { SortableList } from "@/components/ui/sortable-list";
import { Button } from "@/components/ui/button";

export function EducationSection() {
  const { register, control } = useFormContext<ResumeData>();
  const { fields, append, remove, move } = useFieldArray({ control, name: "education" });

  return (
    <CollapsibleSection title="Education" badge={fields.length || undefined} defaultOpen={false}>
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
              <Field label="Degree">
                <Input {...register(`education.${idx}.degree`)} />
              </Field>
              <Field label="Institution">
                <Input {...register(`education.${idx}.institution`)} />
              </Field>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <Field label="Location">
                <Input {...register(`education.${idx}.location`)} />
              </Field>
              <Field label="Graduation">
                <Input {...register(`education.${idx}.graduation`)} />
              </Field>
            </div>
            <Field label="Honors (optional)">
              <Input {...register(`education.${idx}.honors`)} />
            </Field>
          </div>
        )}
      />
      <Button
        type="button"
        variant="secondary"
        className="w-full border-dashed"
        onClick={() =>
          append({ id: newId(), degree: "", institution: "", location: "", graduation: "", honors: "" })
        }
      >
        + Add Education
      </Button>
    </CollapsibleSection>
  );
}
