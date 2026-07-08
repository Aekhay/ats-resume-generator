import { PDFDocument, StandardFonts, rgb, PDFFont, PDFPage } from "pdf-lib";
import { ResumeData, TemplateId } from "./schema";
import { linesToList, skillsToList } from "./utils";

const PAGE_WIDTH = 612; // 8.5in
const PAGE_HEIGHT = 792; // 11in
const MARGIN = 54; // 0.75in
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN * 2;

type RGB = [number, number, number];

interface TemplateStyle {
  fontKey: "times" | "helvetica";
  accent: RGB;
  ink: RGB;
  muted: RGB;
  headingStyle: "rule" | "leftbar" | "plain";
  nameSize: number;
  sectionSize: number;
  bodySize: number;
  skillsAsChips: boolean;
  contactSeparator: string;
  sectionUppercase: boolean;
  sectionBold: boolean;
}

const STYLES: Record<TemplateId, TemplateStyle> = {
  classic: {
    fontKey: "times",
    accent: [0.1, 0.1, 0.1],
    ink: [0.1, 0.1, 0.1],
    muted: [0.25, 0.25, 0.25],
    headingStyle: "rule",
    nameSize: 22,
    sectionSize: 11.5,
    bodySize: 10.5,
    skillsAsChips: false,
    contactSeparator: "   ·   ",
    sectionUppercase: true,
    sectionBold: true,
  },
  modern: {
    fontKey: "helvetica",
    accent: [0.612, 0.42, 0.18],
    ink: [0.1, 0.1, 0.1],
    muted: [0.33, 0.33, 0.33],
    headingStyle: "leftbar",
    nameSize: 22,
    sectionSize: 10.5,
    bodySize: 10.5,
    skillsAsChips: true,
    contactSeparator: "    |    ",
    sectionUppercase: true,
    sectionBold: true,
  },
  minimal: {
    fontKey: "times",
    accent: [0.53, 0.53, 0.53],
    ink: [0.12, 0.12, 0.12],
    muted: [0.46, 0.46, 0.46],
    headingStyle: "plain",
    nameSize: 19,
    sectionSize: 9,
    bodySize: 10,
    skillsAsChips: false,
    contactSeparator: "    ",
    sectionUppercase: true,
    sectionBold: false,
  },
};

interface Cursor {
  page: PDFPage;
  y: number;
}

class PdfWriter {
  doc!: PDFDocument;
  regular!: PDFFont;
  bold!: PDFFont;
  italic!: PDFFont;
  cursor!: Cursor;
  pages: PDFPage[] = [];
  style!: TemplateStyle;

  async init(style: TemplateStyle) {
    this.style = style;
    this.doc = await PDFDocument.create();
    if (style.fontKey === "helvetica") {
      this.regular = await this.doc.embedFont(StandardFonts.Helvetica);
      this.bold = await this.doc.embedFont(StandardFonts.HelveticaBold);
      this.italic = await this.doc.embedFont(StandardFonts.HelveticaOblique);
    } else {
      this.regular = await this.doc.embedFont(StandardFonts.TimesRoman);
      this.bold = await this.doc.embedFont(StandardFonts.TimesRomanBold);
      this.italic = await this.doc.embedFont(StandardFonts.TimesRomanItalic);
    }
    this.newPage();
  }

  newPage() {
    const page = this.doc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
    this.pages.push(page);
    this.cursor = { page, y: PAGE_HEIGHT - MARGIN };
  }

  ensureSpace(height: number) {
    if (this.cursor.y - height < MARGIN) {
      this.newPage();
    }
  }

  wrapText(text: string, font: PDFFont, size: number, maxWidth: number): string[] {
    const words = text.split(/\s+/).filter(Boolean);
    const lines: string[] = [];
    let current = "";
    words.forEach((word) => {
      const trial = current ? `${current} ${word}` : word;
      if (font.widthOfTextAtSize(trial, size) > maxWidth && current) {
        lines.push(current);
        current = word;
      } else {
        current = trial;
      }
    });
    if (current) lines.push(current);
    return lines.length ? lines : [""];
  }

  drawParagraph(
    text: string,
    opts: { font?: PDFFont; size?: number; color?: RGB; gapAfter?: number; indent?: number } = {}
  ) {
    const font = opts.font ?? this.regular;
    const size = opts.size ?? this.style.bodySize;
    const color = opts.color ?? this.style.ink;
    const indent = opts.indent ?? 0;
    const lineHeight = size * 1.32;
    const lines = this.wrapText(text, font, size, CONTENT_WIDTH - indent);
    lines.forEach((line) => {
      this.ensureSpace(lineHeight);
      this.cursor.page.drawText(line, {
        x: MARGIN + indent,
        y: this.cursor.y - size,
        size,
        font,
        color: rgb(...color),
      });
      this.cursor.y -= lineHeight;
    });
    this.cursor.y -= opts.gapAfter ?? 0;
  }

  drawTwoColumnLine(
    left: string,
    right: string,
    opts: { leftFont?: PDFFont; rightFont?: PDFFont; size?: number; gapAfter?: number; leftColor?: RGB; rightColor?: RGB } = {}
  ) {
    const leftFont = opts.leftFont ?? this.bold;
    const rightFont = opts.rightFont ?? this.regular;
    const size = opts.size ?? this.style.bodySize + 1;
    const lineHeight = size * 1.32;
    this.ensureSpace(lineHeight);
    this.cursor.page.drawText(left, {
      x: MARGIN,
      y: this.cursor.y - size,
      size,
      font: leftFont,
      color: rgb(...(opts.leftColor ?? this.style.ink)),
    });
    if (right) {
      const rightWidth = rightFont.widthOfTextAtSize(right, size - 1);
      this.cursor.page.drawText(right, {
        x: MARGIN + CONTENT_WIDTH - rightWidth,
        y: this.cursor.y - size,
        size: size - 1,
        font: rightFont,
        color: rgb(...(opts.rightColor ?? this.style.muted)),
      });
    }
    this.cursor.y -= lineHeight;
    this.cursor.y -= opts.gapAfter ?? 0;
  }

  drawBullet(text: string) {
    const size = this.style.bodySize;
    const lineHeight = size * 1.32;
    const bulletIndent = 14;
    const lines = this.wrapText(text, this.regular, size, CONTENT_WIDTH - bulletIndent);
    lines.forEach((line, i) => {
      this.ensureSpace(lineHeight);
      if (i === 0) {
        this.cursor.page.drawText("•", {
          x: MARGIN,
          y: this.cursor.y - size,
          size,
          font: this.regular,
          color: rgb(...this.style.ink),
        });
      }
      this.cursor.page.drawText(line, {
        x: MARGIN + bulletIndent,
        y: this.cursor.y - size,
        size,
        font: this.regular,
        color: rgb(...this.style.ink),
      });
      this.cursor.y -= lineHeight;
    });
    this.cursor.y -= 2;
  }

  drawSectionHeading(text: string) {
    const s = this.style;
    const label = s.sectionUppercase ? text.toUpperCase() : text;
    const font = s.sectionBold ? this.bold : this.regular;

    this.ensureSpace(30);
    this.cursor.y -= 10;
    this.ensureSpace(18);

    if (s.headingStyle === "leftbar") {
      const barHeight = s.sectionSize + 2;
      this.cursor.page.drawRectangle({
        x: MARGIN,
        y: this.cursor.y - barHeight + 2,
        width: 2.4,
        height: barHeight,
        color: rgb(...s.accent),
      });
      this.cursor.page.drawText(label, {
        x: MARGIN + 9,
        y: this.cursor.y - s.sectionSize,
        size: s.sectionSize,
        font,
        color: rgb(...s.accent),
      });
      this.cursor.y -= s.sectionSize + 5;
    } else {
      this.cursor.page.drawText(label, {
        x: MARGIN,
        y: this.cursor.y - s.sectionSize,
        size: s.sectionSize,
        font,
        color: rgb(...(s.headingStyle === "plain" ? s.accent : s.ink)),
      });
      this.cursor.y -= s.sectionSize + 5;
      if (s.headingStyle === "rule") {
        this.cursor.page.drawLine({
          start: { x: MARGIN, y: this.cursor.y },
          end: { x: MARGIN + CONTENT_WIDTH, y: this.cursor.y },
          thickness: 0.75,
          color: rgb(0.8, 0.8, 0.8),
        });
        this.cursor.y -= 7;
      } else {
        this.cursor.y -= 2;
      }
    }
  }

  drawSkillChips(skills: string[]) {
    const size = this.style.bodySize - 0.5;
    const paddingX = 7;
    const chipHeight = size + 9;
    let x = MARGIN;
    this.ensureSpace(chipHeight + 4);
    let rowStartY = this.cursor.y;
    skills.forEach((skill) => {
      const textWidth = this.regular.widthOfTextAtSize(skill, size);
      const chipWidth = textWidth + paddingX * 2;
      if (x + chipWidth > MARGIN + CONTENT_WIDTH) {
        x = MARGIN;
        this.cursor.y -= chipHeight + 5;
        this.ensureSpace(chipHeight + 4);
        rowStartY = this.cursor.y;
      }
      this.cursor.page.drawRectangle({
        x,
        y: rowStartY - chipHeight,
        width: chipWidth,
        height: chipHeight,
        borderColor: rgb(0.8, 0.8, 0.8),
        borderWidth: 0.75,
        color: rgb(1, 1, 1),
      });
      this.cursor.page.drawText(skill, {
        x: x + paddingX,
        y: rowStartY - chipHeight + 5.5,
        size,
        font: this.regular,
        color: rgb(...this.style.ink),
      });
      x += chipWidth + 6;
    });
    this.cursor.y -= chipHeight + 8;
  }
}

export async function buildResumePdfBytes(data: ResumeData): Promise<Uint8Array> {
  const templateId: TemplateId = data.meta?.template ?? "classic";
  const style = STYLES[templateId] ?? STYLES.classic;

  const w = new PdfWriter();
  await w.init(style);
  const c = data.contact;

  // Name
  w.drawParagraph(c.name || "Your Name", { font: w.bold, size: style.nameSize, gapAfter: 2 });

  if (c.title) {
    w.drawParagraph(c.title, {
      font: style.headingStyle === "leftbar" ? w.bold : w.italic,
      size: style.bodySize + 1.5,
      color: style.headingStyle === "leftbar" ? style.accent : style.muted,
      gapAfter: 2,
    });
  }

  if (style.headingStyle === "leftbar") {
    w.ensureSpace(10);
    w.cursor.page.drawRectangle({ x: MARGIN, y: w.cursor.y - 2, width: 34, height: 2, color: rgb(...style.accent) });
    w.cursor.y -= 10;
  }

  const contactParts = [c.phone, c.email, c.location, c.linkedin, c.github, c.portfolio].filter(Boolean);
  if (contactParts.length) {
    w.drawParagraph(contactParts.join(style.contactSeparator), {
      size: style.bodySize - 1,
      color: style.muted,
      gapAfter: 6,
    });
  }

  if (data.summary.trim()) {
    w.drawSectionHeading(templateId === "classic" ? "Professional Summary" : "Summary");
    w.drawParagraph(data.summary.trim(), { gapAfter: 4 });
  }

  const skills = skillsToList(data.skills);
  if (skills.length) {
    w.drawSectionHeading(templateId === "minimal" ? "Skills" : "Core Skills");
    if (style.skillsAsChips) {
      w.drawSkillChips(skills);
    } else {
      const separator = templateId === "minimal" ? "   /   " : "   •   ";
      w.drawParagraph(skills.join(separator), { gapAfter: 4 });
    }
  }

  if (data.experience.length) {
    w.drawSectionHeading(templateId === "minimal" || templateId === "modern" ? "Experience" : "Professional Experience");
    data.experience.forEach((job) => {
      const dates = job.current
        ? `${job.startDate} — Present`
        : [job.startDate, job.endDate].filter(Boolean).join(" — ");
      w.drawTwoColumnLine(
        `${job.title || "Job Title"}${job.company && templateId !== "minimal" ? (templateId === "modern" ? " — " : ", ") + job.company : ""}`,
        dates
      );
      const subLine = templateId === "minimal" ? [job.company, job.location].filter(Boolean).join(" · ") : job.location;
      if (subLine) {
        w.drawParagraph(subLine, { font: w.italic, size: style.bodySize - 1, color: style.muted, gapAfter: 2 });
      }
      if (job.overview.trim()) {
        w.drawParagraph(job.overview.trim(), { gapAfter: 2 });
      }
      linesToList(job.bullets).forEach((b) => w.drawBullet(b));
      w.cursor.y -= 4;
    });
  }

  if (data.projects.length) {
    w.drawSectionHeading("Projects");
    data.projects.forEach((p) => {
      w.drawTwoColumnLine(p.name || "Project", p.tech || "");
      if (p.description.trim()) {
        w.drawParagraph(p.description.trim(), { gapAfter: 2 });
      }
      linesToList(p.achievements).forEach((a) => w.drawBullet(a));
      w.cursor.y -= 4;
    });
  }

  if (data.education.length) {
    w.drawSectionHeading("Education");
    data.education.forEach((e) => {
      const line = [e.degree, e.institution].filter(Boolean).join(", ");
      const extra = e.honors ? ` — ${e.honors}` : "";
      w.drawTwoColumnLine(`${line}${extra}`, e.graduation || "");
    });
    w.cursor.y -= 2;
  }

  if (data.certifications.length) {
    w.drawSectionHeading("Certifications");
    data.certifications.forEach((cert) => {
      const meta = [cert.issuer, cert.date].filter(Boolean).join(" · ");
      w.drawTwoColumnLine(cert.name, meta);
    });
  }

  return w.doc.save();
}

export async function exportResumeToPdf(data: ResumeData) {
  const bytes = await buildResumePdfBytes(data);
  const blob = new Blob([bytes.buffer as ArrayBuffer], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${(data.contact.name || "resume").trim().replace(/\s+/g, "_")}_Resume.pdf`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
