import { Document, Packer, Paragraph, TextRun, HeadingLevel, BorderStyle } from "docx";
import { saveAs } from "file-saver";
import { ResumeData, TemplateId } from "./schema";
import { linesToList, skillsToList } from "./utils";

interface DocxStyle {
  font: string;
  accent: string; // hex, no '#'
  ink: string;
  muted: string;
  nameSize: number;
  sectionSize: number;
  bodySize: number;
  headingStyle: "rule" | "leftbar" | "plain";
  skillSeparator: string;
  sectionUppercase: boolean;
}

const STYLES: Record<TemplateId, DocxStyle> = {
  classic: {
    font: "Georgia",
    accent: "1A1A1A",
    ink: "1A1A1A",
    muted: "404040",
    nameSize: 40,
    sectionSize: 21,
    bodySize: 21,
    headingStyle: "rule",
    skillSeparator: "   •   ",
    sectionUppercase: true,
  },
  modern: {
    font: "Calibri",
    accent: "9C6B2E",
    ink: "1A1A1A",
    muted: "545454",
    nameSize: 40,
    sectionSize: 19,
    bodySize: 21,
    headingStyle: "leftbar",
    skillSeparator: "   |   ",
    sectionUppercase: true,
  },
  minimal: {
    font: "Cambria",
    accent: "888888",
    ink: "1F1F1F",
    muted: "757575",
    nameSize: 34,
    sectionSize: 16,
    bodySize: 20,
    headingStyle: "plain",
    skillSeparator: "   /   ",
    sectionUppercase: true,
  },
};

const RULE_BORDER = {
  bottom: { style: BorderStyle.SINGLE, size: 6, color: "CCCCCC", space: 4 },
};
const LEFTBAR_BORDER = (color: string) => ({
  left: { style: BorderStyle.SINGLE, size: 18, color, space: 6 },
});

function sectionHeading(text: string, s: DocxStyle) {
  const label = s.sectionUppercase ? text.toUpperCase() : text;
  const common = {
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 260, after: 120 },
  };
  if (s.headingStyle === "leftbar") {
    return new Paragraph({
      ...common,
      border: LEFTBAR_BORDER(s.accent),
      indent: { left: 120 },
      children: [
        new TextRun({ text: label, bold: true, size: s.sectionSize, font: s.font, color: s.accent }),
      ],
    });
  }
  if (s.headingStyle === "plain") {
    return new Paragraph({
      ...common,
      children: [
        new TextRun({
          text: label,
          bold: false,
          size: s.sectionSize,
          font: s.font,
          color: s.accent,
          characterSpacing: 12,
        }),
      ],
    });
  }
  return new Paragraph({
    ...common,
    border: RULE_BORDER,
    children: [new TextRun({ text: label, bold: true, size: s.sectionSize, font: s.font, color: s.ink })],
  });
}

function bulletParagraph(text: string, s: DocxStyle) {
  return new Paragraph({
    bullet: { level: 0 },
    spacing: { after: 60 },
    children: [new TextRun({ text, size: s.bodySize, font: s.font, color: s.ink })],
  });
}

function twoColumnParagraph(left: string, right: string, s: DocxStyle, leftBold = true) {
  return new Paragraph({
    spacing: { before: 100, after: 20 },
    tabStops: [{ type: "right", position: 9026 }],
    children: [
      new TextRun({ text: left, bold: leftBold, size: s.bodySize, font: s.font, color: s.ink }),
      new TextRun({ text: `\t${right}`, size: s.bodySize - 2, font: s.font, color: s.muted }),
    ],
  });
}

export function buildResumeDocument(data: ResumeData): Document {
  const templateId: TemplateId = data.meta?.template ?? "classic";
  const s = STYLES[templateId] ?? STYLES.classic;
  const c = data.contact;
  const children: Paragraph[] = [];

  // Name
  children.push(
    new Paragraph({
      spacing: { after: 40 },
      children: [
        new TextRun({ text: c.name || "Your Name", bold: true, size: s.nameSize, font: s.font, color: s.ink }),
      ],
    })
  );

  // Title
  if (c.title) {
    children.push(
      new Paragraph({
        spacing: { after: 80 },
        children: [
          new TextRun({
            text: c.title,
            italics: templateId !== "modern",
            bold: templateId === "modern",
            size: s.bodySize + 2,
            font: s.font,
            color: templateId === "modern" ? s.accent : s.muted,
          }),
        ],
      })
    );
  }

  // Thin accent rule under the name for the modern template
  if (templateId === "modern") {
    children.push(
      new Paragraph({
        spacing: { after: 100 },
        border: { bottom: { style: BorderStyle.SINGLE, size: 16, color: s.accent, space: 1 } },
        indent: { right: 8000 },
        children: [new TextRun({ text: "", size: 2 })],
      })
    );
  }

  // Contact line
  const contactParts = [c.phone, c.email, c.location, c.linkedin, c.github, c.portfolio].filter(Boolean);
  if (contactParts.length) {
    children.push(
      new Paragraph({
        spacing: { after: 160 },
        children: [
          new TextRun({
            text: contactParts.join(templateId === "modern" ? "   |   " : "  |  "),
            size: s.bodySize - 2,
            font: s.font,
            color: s.muted,
          }),
        ],
      })
    );
  }

  // Summary
  if (data.summary.trim()) {
    children.push(sectionHeading(templateId === "classic" ? "Professional Summary" : "Summary", s));
    children.push(
      new Paragraph({
        spacing: { after: 120 },
        children: [new TextRun({ text: data.summary.trim(), size: s.bodySize, font: s.font, color: s.ink })],
      })
    );
  }

  // Skills
  const skills = skillsToList(data.skills);
  if (skills.length) {
    children.push(sectionHeading(templateId === "minimal" ? "Skills" : "Core Skills", s));
    children.push(
      new Paragraph({
        spacing: { after: 120 },
        children: [
          new TextRun({ text: skills.join(s.skillSeparator), size: s.bodySize, font: s.font, color: s.ink }),
        ],
      })
    );
  }

  // Experience
  if (data.experience.length) {
    children.push(sectionHeading(templateId === "classic" ? "Professional Experience" : "Experience", s));
    data.experience.forEach((job) => {
      const dates = job.current
        ? `${job.startDate} — Present`
        : [job.startDate, job.endDate].filter(Boolean).join(" — ");
      const titleLine = `${job.title || "Job Title"}${
        job.company && templateId !== "minimal" ? (templateId === "modern" ? " — " : ", ") + job.company : ""
      }`;
      children.push(twoColumnParagraph(titleLine, dates, s));

      const subLine =
        templateId === "minimal" ? [job.company, job.location].filter(Boolean).join(" · ") : job.location;
      if (subLine) {
        children.push(
          new Paragraph({
            spacing: { after: 40 },
            children: [
              new TextRun({ text: subLine, italics: true, size: s.bodySize - 2, font: s.font, color: s.muted }),
            ],
          })
        );
      }
      if (job.overview.trim()) {
        children.push(
          new Paragraph({
            spacing: { after: 60 },
            children: [new TextRun({ text: job.overview.trim(), size: s.bodySize, font: s.font, color: s.ink })],
          })
        );
      }
      linesToList(job.bullets).forEach((b) => children.push(bulletParagraph(b, s)));
    });
  }

  // Projects
  if (data.projects.length) {
    children.push(sectionHeading("Projects", s));
    data.projects.forEach((p) => {
      children.push(twoColumnParagraph(p.name || "Project", p.tech || "", s));
      if (p.description.trim()) {
        children.push(
          new Paragraph({
            spacing: { after: 60 },
            children: [new TextRun({ text: p.description.trim(), size: s.bodySize, font: s.font, color: s.ink })],
          })
        );
      }
      linesToList(p.achievements).forEach((a) => children.push(bulletParagraph(a, s)));
    });
  }

  // Education
  if (data.education.length) {
    children.push(sectionHeading("Education", s));
    data.education.forEach((e) => {
      const line = [e.degree, e.institution].filter(Boolean).join(", ");
      const extra = e.honors ? ` — ${e.honors}` : "";
      children.push(twoColumnParagraph(`${line}${extra}`, e.graduation || "", s, templateId !== "minimal"));
    });
  }

  // Certifications
  if (data.certifications.length) {
    children.push(sectionHeading("Certifications", s));
    data.certifications.forEach((cert) => {
      const meta = [cert.issuer, cert.date].filter(Boolean).join(" · ");
      children.push(twoColumnParagraph(cert.name, meta, s, templateId !== "minimal"));
    });
  }

  return new Document({
    styles: {
      paragraphStyles: [
        {
          id: "resumeBody",
          name: "Resume Body",
          basedOn: "Normal",
          run: { size: s.bodySize, font: s.font, color: s.ink },
        },
      ],
    },
    sections: [
      {
        properties: {
          page: { margin: { top: 850, bottom: 850, left: 1000, right: 1000 } },
        },
        children,
      },
    ],
  });
}

export async function exportResumeToDocx(data: ResumeData) {
  const doc = buildResumeDocument(data);
  const blob = await Packer.toBlob(doc);
  const filename = `${(data.contact.name || "resume").trim().replace(/\s+/g, "_")}_Resume.docx`;
  saveAs(blob, filename);
}
