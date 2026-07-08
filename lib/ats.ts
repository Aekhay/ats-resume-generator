import { ResumeData } from "./schema";
import { linesToList, skillsToList } from "./utils";

export type AtsRowStatus = "good" | "warn" | "bad";

export interface AtsRow {
  status: AtsRowStatus;
  text: string;
}

export interface AtsResult {
  score: number;
  verdict: string;
  rows: AtsRow[];
  matchedKeywords: string[];
  missingKeywords: string[];
}

const WEAK_PHRASES = [
  "responsible for",
  "worked on",
  "helped",
  "participated",
  "duties included",
  "tasked with",
];

const STRONG_VERBS = new Set(
  [
    "led", "built", "implemented", "reduced", "designed", "automated",
    "improved", "created", "optimized", "achieved", "delivered", "migrated",
    "enhanced", "executed", "identified", "increased", "decreased",
    "streamlined", "resolved", "launched", "established", "developed",
    "engineered", "drove", "spearheaded", "authored", "architected",
    "mentored", "negotiated", "cut", "grew", "accelerated",
  ]
);

const STOPWORDS = new Set(
  "a an the and or for with of to in in. is are be as your you we our will this that from into using use per etc will can must should have has had".split(
    " "
  )
);

function allBullets(data: ResumeData): string[] {
  let bullets: string[] = [];
  data.experience.forEach((job) => {
    bullets = bullets.concat(linesToList(job.bullets));
  });
  data.projects.forEach((p) => {
    bullets = bullets.concat(linesToList(p.achievements));
  });
  return bullets;
}

export function extractKeywords(jd: string, limit = 25): string[] {
  const words = jd
    .toLowerCase()
    .replace(/[^a-z0-9+.# ]/g, " ")
    .split(/\s+/)
    .filter(Boolean);
  const freq: Record<string, number> = {};
  words.forEach((w) => {
    if (w.length < 3 || STOPWORDS.has(w)) return;
    freq[w] = (freq[w] || 0) + 1;
  });
  return Object.keys(freq)
    .sort((a, b) => freq[b] - freq[a])
    .slice(0, limit);
}

export function computeAts(data: ResumeData): AtsResult {
  const rows: AtsRow[] = [];
  let score = 0;

  // Contact — 10
  const c = data.contact;
  const contactOk = Boolean(c.name && c.email && (c.phone || c.location));
  score += contactOk ? 10 : c.name || c.email ? 5 : 0;
  rows.push({
    status: contactOk ? "good" : c.name ? "warn" : "bad",
    text: contactOk
      ? "Contact block has the essentials"
      : "Add name, email, and phone or location",
  });

  // Summary — 12
  const summaryWords = data.summary.trim().split(/\s+/).filter(Boolean).length;
  const summaryOk = summaryWords >= 30 && summaryWords <= 110;
  score += summaryOk ? 12 : summaryWords > 0 ? 6 : 0;
  rows.push({
    status: summaryOk ? "good" : summaryWords > 0 ? "warn" : "bad",
    text: summaryOk
      ? "Summary length is in a strong range"
      : summaryWords > 0
      ? "Summary is present but short — aim for 4–6 lines"
      : "No professional summary yet",
  });

  // Skills — 10
  const skillCount = skillsToList(data.skills).length;
  const skillsOk = skillCount >= 6;
  score += skillsOk ? 10 : skillCount > 0 ? 5 : 0;
  rows.push({
    status: skillsOk ? "good" : skillCount > 0 ? "warn" : "bad",
    text: skillsOk
      ? `${skillCount} core skills listed`
      : "List at least 6–10 core skills",
  });

  // Experience presence — 12
  const expOk = data.experience.length > 0;
  score += expOk ? 12 : 0;
  rows.push({
    status: expOk ? "good" : "bad",
    text: expOk
      ? `${data.experience.length} position(s) added`
      : "Add at least one position",
  });

  // Bullets — 10
  const bullets = allBullets(data);
  const bulletsOk = bullets.length >= 5;
  score += bulletsOk ? 10 : bullets.length > 0 ? 5 : 0;
  rows.push({
    status: bulletsOk ? "good" : bullets.length > 0 ? "warn" : "bad",
    text: bulletsOk
      ? `${bullets.length} achievement bullets`
      : "Add more achievement bullets (aim for 3–5 per role)",
  });

  // Action verbs — 12
  const startsStrong = bullets.filter((b) => {
    const first = b.trim().split(/\s+/)[0]?.toLowerCase().replace(/[^a-z]/g, "");
    return first ? STRONG_VERBS.has(first) : false;
  });
  const verbRatio = bullets.length ? startsStrong.length / bullets.length : 0;
  score += Math.round(verbRatio * 12);
  rows.push({
    status: verbRatio >= 0.6 ? "good" : verbRatio > 0 ? "warn" : "bad",
    text: bullets.length
      ? `${startsStrong.length}/${bullets.length} bullets open with a strong action verb`
      : "No bullets yet to evaluate",
  });

  // Weak phrases — 8
  const weakHits = bullets.filter((b) =>
    WEAK_PHRASES.some((w) => b.toLowerCase().includes(w))
  );
  const weakOk = weakHits.length === 0;
  score += weakOk ? 8 : Math.max(0, 8 - weakHits.length * 3);
  rows.push({
    status: weakOk ? "good" : "warn",
    text: weakOk
      ? "No passive/weak phrasing detected"
      : `${weakHits.length} bullet(s) use weak phrasing like "responsible for" or "worked on"`,
  });

  // Metrics — 12
  const metricHits = bullets.filter((b) => /\d/.test(b));
  const metricRatio = bullets.length ? metricHits.length / bullets.length : 0;
  score += Math.round(metricRatio * 12);
  rows.push({
    status: metricRatio >= 0.5 ? "good" : metricRatio > 0 ? "warn" : "bad",
    text: bullets.length
      ? `${metricHits.length}/${bullets.length} bullets include a number or metric`
      : "Add measurable outcomes once bullets exist",
  });

  // Education/certs — 6
  const eduOk = data.education.length > 0 || data.certifications.length > 0;
  score += eduOk ? 6 : 0;
  rows.push({
    status: eduOk ? "good" : "warn",
    text: eduOk
      ? "Education or certifications included"
      : "Add education or certifications",
  });

  // Length — 8
  const bodyText = [
    data.summary,
    data.skills,
    ...bullets,
    ...data.experience.map((e) => e.overview),
  ].join(" ");
  const wordCount = bodyText.split(/\s+/).filter(Boolean).length;
  const lenOk = wordCount >= 180 && wordCount <= 700;
  score += lenOk ? 8 : wordCount > 0 ? 4 : 0;
  rows.push({
    status: lenOk ? "good" : wordCount > 0 ? "warn" : "bad",
    text: lenOk
      ? "Overall length fits a 1–2 page resume"
      : wordCount < 180
      ? "Content is thin — fill out more sections"
      : "Content may run past 2 pages — consider trimming",
  });

  // Keyword coverage vs JD — 10
  let matchedKeywords: string[] = [];
  let missingKeywords: string[] = [];
  if (data.jobDescription.trim().length > 20) {
    const jdWords = extractKeywords(data.jobDescription);
    const resumeText = (data.summary + " " + data.skills + " " + bullets.join(" ")).toLowerCase();
    matchedKeywords = jdWords.filter((w) => resumeText.includes(w));
    missingKeywords = jdWords.filter((w) => !resumeText.includes(w));
    const kwRatio = jdWords.length ? matchedKeywords.length / jdWords.length : 0;
    score += Math.round(kwRatio * 10);
    rows.push({
      status: kwRatio >= 0.5 ? "good" : kwRatio > 0 ? "warn" : "bad",
      text: `Matches ${matchedKeywords.length}/${jdWords.length} likely keywords from the job description`,
    });
  } else {
    score += 5;
    rows.push({
      status: "warn",
      text: "Paste a target job description to check keyword coverage",
    });
  }

  score = Math.max(0, Math.min(100, score));
  const verdict =
    score >= 80 ? "Strong" : score >= 60 ? "Good start" : score >= 35 ? "Needs work" : "Just beginning";

  return { score, verdict, rows, matchedKeywords, missingKeywords };
}
