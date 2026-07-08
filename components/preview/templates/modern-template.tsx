import { TemplateProps, contactParts, dateRange, linesToList, skillsToList } from "./shared";

const ACCENT = "#9C6B2E";

export function ModernTemplate({ data }: TemplateProps) {
  const c = data.contact;
  const parts = contactParts(data);
  const skills = skillsToList(data.skills);

  return (
    <div style={{ fontFamily: "Calibri, Arial, sans-serif", color: "#1a1a1a" }}>
      <h1 style={{ fontSize: 25, fontWeight: 700, margin: "0 0 2px 0", letterSpacing: "-0.01em" }}>
        {c.name || "Your Name"}
      </h1>
      {c.title && (
        <div style={{ fontSize: 12.5, color: ACCENT, fontWeight: 600, marginBottom: 6 }}>{c.title}</div>
      )}
      <div style={{ height: 2, width: 46, background: ACCENT, marginBottom: 10 }} />
      <div style={{ fontSize: 10.5, color: "#333", marginBottom: 16 }}>
        {parts.length ? (
          parts.map((p, i) => (
            <span key={i}>
              {i > 0 && <span style={{ color: "#bbb" }}> &nbsp;|&nbsp; </span>}
              {p}
            </span>
          ))
        ) : (
          <span style={{ fontStyle: "italic", color: "#999" }}>Add phone, email, location and links</span>
        )}
      </div>

      {data.summary.trim() && (
        <Section title="Summary">
          <p style={{ fontSize: 11, lineHeight: 1.6, margin: 0 }}>{data.summary}</p>
        </Section>
      )}

      {skills.length > 0 && (
        <Section title="Core Skills">
          <div style={{ display: "flex", flexWrap: "wrap", gap: "5px 8px" }}>
            {skills.map((s, i) => (
              <span
                key={i}
                style={{
                  fontSize: 10.5,
                  padding: "2px 9px",
                  border: "1px solid #ddd",
                  borderRadius: 3,
                  color: "#333",
                }}
              >
                {s}
              </span>
            ))}
          </div>
        </Section>
      )}

      {data.experience.length > 0 && (
        <Section title="Experience">
          {data.experience.map((job) => (
            <div key={job.id} style={{ marginBottom: 14 }}>
              <Row
                left={`${job.title || "Job Title"}${job.company ? " — " + job.company : ""}`}
                right={dateRange(job.startDate, job.endDate, job.current)}
              />
              {job.location && <div style={{ fontSize: 10, color: "#666", marginBottom: 5 }}>{job.location}</div>}
              {job.overview.trim() && <p style={{ fontSize: 11, lineHeight: 1.55, margin: "0 0 4px 0" }}>{job.overview}</p>}
              <Bullets items={linesToList(job.bullets)} />
            </div>
          ))}
        </Section>
      )}

      {data.projects.length > 0 && (
        <Section title="Projects">
          {data.projects.map((p) => (
            <div key={p.id} style={{ marginBottom: 14 }}>
              <Row left={p.name || "Project"} right={p.tech} />
              {p.description.trim() && <p style={{ fontSize: 11, lineHeight: 1.55, margin: "0 0 4px 0" }}>{p.description}</p>}
              <Bullets items={linesToList(p.achievements)} />
            </div>
          ))}
        </Section>
      )}

      {data.education.length > 0 && (
        <Section title="Education">
          {data.education.map((e) => (
            <Row
              key={e.id}
              left={`${[e.degree, e.institution].filter(Boolean).join(", ")}${e.honors ? " — " + e.honors : ""}`}
              right={e.graduation}
            />
          ))}
        </Section>
      )}

      {data.certifications.length > 0 && (
        <Section title="Certifications">
          {data.certifications.map((cert) => (
            <Row key={cert.id} left={cert.name} right={[cert.issuer, cert.date].filter(Boolean).join(" · ")} />
          ))}
        </Section>
      )}
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h2
        style={{
          fontSize: 11.5,
          textTransform: "uppercase",
          letterSpacing: "0.1em",
          fontWeight: 700,
          color: ACCENT,
          borderLeft: `3px solid ${ACCENT}`,
          paddingLeft: 8,
          margin: "18px 0 9px 0",
        }}
      >
        {title}
      </h2>
      {children}
    </div>
  );
}

function Row({ left, right }: { left: string; right?: string }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11.5, fontWeight: 700, marginBottom: 3 }}>
      <span>{left}</span>
      <span style={{ fontWeight: 400, color: "#555" }}>{right}</span>
    </div>
  );
}

function Bullets({ items }: { items: string[] }) {
  if (!items.length) return null;
  return (
    <ul style={{ margin: "4px 0 0 0", paddingLeft: 18 }}>
      {items.map((b, i) => (
        <li key={i} style={{ fontSize: 11, lineHeight: 1.55, marginBottom: 3 }}>
          {b}
        </li>
      ))}
    </ul>
  );
}
