// Loads the extracted data and offers lookups. The JSON files hold all scientific content.

const load = async (name) => {
  const response = await fetch(`data/${name}.json`);
  if (!response.ok) throw new Error(`data/${name}.json: HTTP ${response.status}`);
  return response.json();
};

export async function loadData() {
  const [framework, studies, claims] = await Promise.all(["framework", "studies", "claims"].map(load));
  const studyById = new Map(studies.map((s) => [s.id, s]));
  const claimById = new Map(claims.map((c) => [c.id, c]));
  return { framework, studies, claims, study: (id) => studyById.get(id), claim: (id) => claimById.get(id) };
}

/**
 * URL of a claim's source. It points at the section, figure or table, and where there is a
 * search phrase it adds a text fragment, so the browser scrolls to and highlights the passage.
 */
export function sourceUrl(claim, study) {
  const { source } = claim;
  if (!source) return null;
  const page = claim.url ?? study.base;
  if (!source.find) return source.anchor ? `${page}#${source.anchor}` : page;
  const phrase = encodeURIComponent(source.find).replaceAll("-", "%2D");
  return `${page}#${source.anchor}:~:text=${phrase}`;
}
