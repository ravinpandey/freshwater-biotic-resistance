// Checks the extracted data and writes data/claims.csv. Run: node scripts/check.mjs
import { readFile, writeFile } from "node:fs/promises";

const read = async (name) => JSON.parse(await readFile(new URL(`../data/${name}.json`, import.meta.url)));
const [framework, studies, claims] = await Promise.all(["framework", "studies", "claims"].map(read));
const problems = [];
const expect = (ok, message) => ok || problems.push(message);

const ids = new Set(claims.map((c) => c.id));
const studyIds = new Set(studies.map((s) => s.id));
expect(ids.size === claims.length, "claim ids are not unique");

for (const c of claims) {
  expect(studyIds.has(c.study), `${c.id}: unknown study`);
  expect(c.dimension in framework.dimensions, `${c.id}: unknown dimension`);
  expect(c.origin in framework.origins, `${c.id}: unknown origin`);
  if (c.origin === "author") expect(c.source?.anchor || c.url, `${c.id}: an author claim needs a precise source`);
  expect(c.source || c.basedOn?.length, `${c.id}: needs a source or the claims it is based on`);
}

// Every list of claim ids anywhere in the data must resolve, and every claim must be used or browsable.
const visit = (value, path) => {
  if (!value || typeof value !== "object") return;
  for (const [key, child] of Object.entries(value)) {
    if ((key === "claims" || key === "basedOn") && Array.isArray(child)) {
      for (const id of child) expect(ids.has(id), `${path}.${key}: unknown claim ${id}`);
    } else visit(child, `${path}.${key}`);
  }
};
visit(framework, "framework");
visit(studies, "studies");
visit(claims, "claims");

for (const s of studies) {
  const nodes = new Set(s.causal.nodes.map((n) => n.id));
  for (const e of s.causal.edges) expect(nodes.has(e.from) && nodes.has(e.to), `${s.id}: edge ${e.from} to ${e.to} has no node`);
}

if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}

const quote = (v) => `"${String(v ?? "").replaceAll('"', '""')}"`;
const base = Object.fromEntries(studies.map((s) => [s.id, s]));
const rows = claims.map((c) => [
  c.id, base[c.study].short, framework.dimensions[c.dimension].name, framework.origins[c.origin].label, c.statement,
  c.source?.type, c.source?.label,
  c.source ? (c.url ?? base[c.study].base) + (c.source.anchor ? `#${c.source.anchor}` : "") : "",
  c.basedOn?.join(" "),
]);
const header = ["id", "study", "framework_part", "origin", "statement", "source_type", "source_location", "source_url", "based_on"];
await writeFile(new URL("../data/claims.csv", import.meta.url), [header, ...rows].map((r) => r.map(quote).join(",")).join("\n") + "\n");
console.log(`${claims.length} claims, ${studies.length} studies: all references resolve. Wrote data/claims.csv.`);
