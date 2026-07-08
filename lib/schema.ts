import { z } from "zod";

export const contactSchema = z.object({
  name: z.string().min(1, "Name is required"),
  title: z.string().optional().default(""),
  phone: z.string().optional().default(""),
  email: z.string().email("Enter a valid email").or(z.literal("")).default(""),
  location: z.string().optional().default(""),
  linkedin: z.string().optional().default(""),
  github: z.string().optional().default(""),
  portfolio: z.string().optional().default(""),
});

export const experienceItemSchema = z.object({
  id: z.string(),
  title: z.string().default(""),
  company: z.string().default(""),
  location: z.string().default(""),
  startDate: z.string().default(""),
  endDate: z.string().default(""),
  current: z.boolean().default(false),
  overview: z.string().default(""),
  bullets: z.string().default(""), // newline separated
});

export const educationItemSchema = z.object({
  id: z.string(),
  degree: z.string().default(""),
  institution: z.string().default(""),
  location: z.string().default(""),
  graduation: z.string().default(""),
  honors: z.string().default(""),
});

export const projectItemSchema = z.object({
  id: z.string(),
  name: z.string().default(""),
  tech: z.string().default(""),
  description: z.string().default(""),
  achievements: z.string().default(""), // newline separated
});

export const certificationItemSchema = z.object({
  id: z.string(),
  name: z.string().default(""),
  issuer: z.string().default(""),
  date: z.string().default(""),
});

export const templateIdSchema = z.enum(["classic", "modern", "minimal"]);
export type TemplateId = z.infer<typeof templateIdSchema>;

export const resumeSchema = z.object({
  meta: z.object({
    template: templateIdSchema.default("classic"),
  }),
  contact: contactSchema,
  summary: z.string().default(""),
  skills: z.string().default(""), // comma separated
  experience: z.array(experienceItemSchema).default([]),
  education: z.array(educationItemSchema).default([]),
  projects: z.array(projectItemSchema).default([]),
  certifications: z.array(certificationItemSchema).default([]),
  jobDescription: z.string().default(""),
});

export type ResumeData = z.infer<typeof resumeSchema>;
export type ExperienceItem = z.infer<typeof experienceItemSchema>;
export type EducationItem = z.infer<typeof educationItemSchema>;
export type ProjectItem = z.infer<typeof projectItemSchema>;
export type CertificationItem = z.infer<typeof certificationItemSchema>;
