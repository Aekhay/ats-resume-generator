"use client";

import { useFieldArray, useFormContext } from "react-hook-form";
import { ResumeData } from "@/lib/schema";
import { newId } from "@/lib/default-data";
import { Field, Input } from "@/components/ui/field";
import { CollapsibleSection } from "@/components/ui/section";
import { SortableList } from "@/components/ui/sortable-list";
import { Button } from "@/components/ui/button";

export function CertificationsSection() {
  const { register, control } = useFormContext<ResumeData>();
  const { fields, append, remove, move } = useFieldArray({ control, name: "certifications" });

  return (
    <CollapsibleSection title="Certifications" badge={fields.length || undefined} defaultOpen={false}>
      <SortableList
        items={fields}
        onMove={move}
        onRemove={(id) => {
          const idx = fields.findIndex((f) => f.id === id);
          if (idx > -1) remove(idx);
        }}
        renderItem={(item, idx) => (
          <div className="grid grid-cols-2 gap-2.5">
            <Field label="Certification">
              <Input {...register(`certifications.${idx}.name`)} />
            </Field>
            <Field label="Issuer">
              <Input {...register(`certifications.${idx}.issuer`)} />
            </Field>
            <Field label="Date">
              <Input {...register(`certifications.${idx}.date`)} />
            </Field>
          </div>
        )}
      />
      <Button
        type="button"
        variant="secondary"
        className="w-full border-dashed"
        onClick={() => append({ id: newId(), name: "", issuer: "", date: "" })}
      >
        + Add Certification
      </Button>
    </CollapsibleSection>
  );
}
