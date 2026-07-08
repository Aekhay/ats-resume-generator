# Resume Generator

A complete, generic resume-building web app — anyone can open it and build a resume from a blank form. Nothing is pre-filled with any individual's data.

**Stack:** Next.js 14 (App Router) · TypeScript · Tailwind CSS · React Hook Form + Zod · `docx` · `pdf-lib` · `@dnd-kit` · `next-themes`

## Features

- **Live preview** — every keystroke updates the resume instantly.
- **3 ATS-friendly templates** — Classic, Modern, Minimal. All single-column, no tables/icons/images/text boxes, so applicant tracking systems can parse every field.
- **Editable sections** — Contact, Summary, Skills, Experience, Projects, Education, Certifications.
- **Drag-and-drop reordering** — grab the handle on any Experience/Project/Education/Certification card to reorder it (mouse or keyboard).
- **Job description keyword analysis** — paste a posting and see which likely keywords are covered vs. missing. Nothing is auto-inserted; you decide what to add.
- **Live ATS score (0–100)** — checks contact completeness, summary length, skill count, bullet count, action-verb usage, weak-phrase detection ("responsible for", "worked on"...), metric density, and overall length.
- **One-click export**
  - **.docx** — built with the `docx` library: real heading styles, bullet lists, spacing — opens fully editable in Word/Google Docs.
  - **.pdf** — built with `pdf-lib`, drawing real selectable/parseable text (not a flattened image), with automatic page breaks.
- **Autosave** — debounced save to `localStorage`; reopen the tab and your draft is still there. "Clear all data" wipes it.
- **Dark / light mode** — via `next-themes`, respects system preference, toggle in the header.
- **Responsive** — form and preview stack on mobile; usable down to a phone screen.

## Live Preview
Deployed at: https://ats-resume-generator-nine.vercel.app/

<img width="780" height="500" alt="image" src="https://github.com/user-attachments/assets/6306a5d4-4725-48de-aed0-d2a4a8408995" />

## ATS Checker
<img width="666" height="301" alt="image" src="https://github.com/user-attachments/assets/5c7aa043-a27d-4654-9f11-663ba7af3e8d" />

## 3 Styled Templates

<img width="702" height="722" alt="image" src="https://github.com/user-attachments/assets/f58114a0-c127-4ffc-9333-58245a02a8f4" />

## Getting started

```bash
npm install
npm run dev
```

Open http://localhost:3000.

For a production build:

```bash
npm run build
npm run start
```

## Project structure

```
app/                     Next.js app router (layout, page, global styles)
components/
  form/                  Form sections + the top-level ResumeForm orchestrator
  preview/               Live preview + the 3 templates
  ats/                   ATS score panel
  layout/                Header, theme toggle
  ui/                    Button, Input/Textarea/Field, collapsible section, sortable list
  providers/             next-themes provider
lib/
  schema.ts              Zod schema — single source of truth for the data shape
  ats.ts                 ATS scoring + JD keyword extraction
  docx-export.ts         docx builder
  pdf-export.ts          pdf-lib builder (manual text layout + pagination)
  default-data.ts        Blank starting state
hooks/
  use-autosave.ts        Debounced localStorage autosave + loader
```

## Notes

- All resume data lives only in the browser (React state + `localStorage`). Nothing is sent to a server.
- The three templates intentionally avoid columns, icons, tables, and images — that's what keeps them ATS-parseable. Visual variety comes from typography, spacing, and a restrained accent color instead.
- `docx` and `pdf-lib` both run client-side in the browser; no backend/API route is required for export.
