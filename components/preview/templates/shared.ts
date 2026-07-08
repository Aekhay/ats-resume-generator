import { ResumeData } from "@/lib/schema";
import { linesToList, skillsToList } from "@/lib/utils";

export interface TemplateProps {
  data: ResumeData;
}

export function contactParts(data: ResumeData) {
  const c = data.contact;
  return [c.phone, c.email, c.location, c.linkedin, c.github, c.portfolio].filter(Boolean);
}

export function dateRange(startDate: string, endDate: string, current: boolean) {
  return current ? `${startDate} — Present` : [startDate, endDate].filter(Boolean).join(" — ");
}

export { linesToList, skillsToList };
