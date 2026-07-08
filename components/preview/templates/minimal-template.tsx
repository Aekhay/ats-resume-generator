import { TemplateProps, contactParts, dateRange, linesToList, skillsToList } from "./shared";

export function MinimalTemplate({ data }: TemplateProps) {
  const c = data.contact;
  const parts = contactParts(data);
  const skills = skillsToList(data.skills);

  return (
    <div style={{ fontFamily: "Cambria, Georgia, serif", color: "#1a1a1a" }}>
      <h1 style={{ fontSize: 21, fontWeight: 700, margin: "0 0 3px 0" }}>{c.name || "Your Name"}</h1>
      {c.title && <div style={{ fontSize: 11.5, color: "#555", marginBottom: 6 }}>{c.title}</div>}
      <div style={{ fontSize: 10, color: "#555", marginBottom: 20, letterSpacing: "0.01em" }}>
        {parts.length ? parts.join("   ") : <span style={{ fontStyle: "italic", color: "#999" }}>Add phone, email, location and links</span>}
      </div>

      {data.summary.trim() && (
        <Section title="Summary">
          <p style={{ fontSize: 10.5, lineHeight: 1.65, margin: 0 }}>{data.summary}</p>
        </Section>
      )}

      {skills.length > 0 && (
        <Section title="Skills">
          <div style={{ fontSize: 10.5, lineHeight: 1.8, color: "#333" }}>{skills.join(" / ")}</div>
        </Section>
      )}

      {data.experience.length > 0 && (
        <Section title="Experience">
          {data.experience.map((job) => (
            <div key={job.id} style={{ marginBottom: 13 }}>
              <Row
                left={job.title || "Job Title"}
                right={dateRange(job.startDate, job.endDate, job.current)}
              />
              <div style={{ fontSize: 10, color: "#777", marginBottom: 4 }}>
                {[job.company, job.location].filter(Boolean).join(" · ")}
              </div>
              {job.overview.trim() && <p style={{ fontSize: 10.5, lineHeight: 1.5, margin: "0 0 4px 0" }}>{job.overview}</p>}
              <Bullets items={linesToList(job.bullets)} />
            </div>
          ))}
        </Section>
      )}

      {data.projects.length > 0 && (
        <Section title="Projects">
          {data.projects.map((p) => (
            <div key={p.id} style={{ marginBottom: 13 }}>
              <Row left={p.name || "Project"} right={p.tech} />
              {p.description.trim() && <p style={{ fontSize: 10.5, lineHeight: 1.5, margin: "0 0 4px 0" }}>{p.description}</p>}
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
          fontSize: 10,
          textTransform: "uppercase",
          letterSpacing: "0.16em",
          fontWeight: 700,
          color: "#888",
          margin: "17px 0 8px 0",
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
    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10.5, fontWeight: 700, marginBottom: 1 }}>
      <span>{left}</span>
      <span style={{ fontWeight: 400, color: "#777" }}>{right}</span>
    </div>
  );
}

function Bullets({ items }: { items: string[] }) {
  if (!items.length) return null;
  return (
    <ul style={{ margin: "3px 0 0 0", paddingLeft: 16 }}>
      {items.map((b, i) => (
        <li key={i} style={{ fontSize: 10.5, lineHeight: 1.5, marginBottom: 2 }}>
          {b}
        </li>
      ))}
    </ul>
  );
}
