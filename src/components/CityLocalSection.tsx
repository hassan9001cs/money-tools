// "Local notes" section shown only on priority cities' tool x location
// pages (English only — tool x location pages exist in English only).
// Non-priority cities get no section and render exactly as before.
import { buildLocalExample, type CityContent } from "@/lib/cityContent";

export default function CityLocalSection({
  tool,
  toolName,
  content,
}: {
  tool: string;
  toolName: string;
  content: CityContent;
}) {
  const example = buildLocalExample(tool, toolName, content);
  return (
    <section
      className="content-section"
      aria-label={`Local notes for ${content.city}`}
    >
      <h2>Working in {content.city}: local notes</h2>
      {content.notes.map((p) => (
        <p key={p.slice(0, 32)}>{p}</p>
      ))}
      <p>
        <strong>Tax in {content.country}:</strong> {content.taxLine}
      </p>
      {example.lines.length > 0 ? (
        <>
          <h3>{example.heading}</h3>
          {example.lines.map((p) => (
            <p key={p.slice(0, 32)}>{p}</p>
          ))}
        </>
      ) : null}
      <p className="meta-line">
        Example figures are illustrative, not averages. Exchange rate:{" "}
        {content.rateSource}, {content.rateDate}.
      </p>
    </section>
  );
}
