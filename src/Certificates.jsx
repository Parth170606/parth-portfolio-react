const PROFILE = "https://www.linkedin.com/in/parth-nikam-535132375/details/certifications/";

/* An empty url links to the LinkedIn certifications page */
const certificates = [
  { title: "National Finalist (15th)", by: "CodeNova India 2026", url: "" },
  { title: "Getting Started with Generative AI", by: "IBM · Nov 2026", url: "" },
  { title: "Cyber Job Simulation", by: "Deloitte Australia", url: "" },
];

export default function Certificates({ onPointerMove, onPointerLeave }) {
  return (
    <section id="certificates">
      <h2 className="rv">Certificates</h2>
      <div className="grid">
        {certificates.filter((c) => c.title).map((c) => (
          <div className="rv" key={c.title}>
            <article onPointerMove={onPointerMove} onPointerLeave={onPointerLeave}>
              <h3>{c.title}</h3>
              <p>{c.by}</p>
              <a className="btn" href={c.url || PROFILE} target="_blank" rel="noreferrer">
                {c.url ? "View certificate" : "See on LinkedIn"}
              </a>
            </article>
          </div>
        ))}
      </div>
    </section>
  );
}