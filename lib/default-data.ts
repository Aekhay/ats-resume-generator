import { ResumeData } from "./schema";

export function newId(): string {
  return Math.random().toString(36).slice(2, 10);
}

export const emptyResume: ResumeData = {
  meta: { template: "classic" },
  contact: {
    name: "",
    title: "",
    phone: "",
    email: "",
    location: "",
    linkedin: "",
    github: "",
    portfolio: "",
  },
  summary: "",
  skills: "",
  experience: [
    {
      id: newId(),
      title: "",
      company: "",
      location: "",
      startDate: "",
      endDate: "",
      current: false,
      overview: "",
      bullets: "",
    },
  ],
  education: [],
  projects: [],
  certifications: [],
  jobDescription: "",
};
