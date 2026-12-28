import { h, externalLink } from "../dom.js";
import { connect } from "../connect.js";
import { claimLinks, claimItem, kindTag, originTag, studyName } from "../parts.js";

export function networkView(data) {
  const { hypothesis, branches } = data.framework;
  const panel = h("aside", { class: "panel", "aria-live": "polite" });
  const nodes = new Map();

  const node = (id, cls, title, sub) => {
    const el = h("button", { type: "button", class: `node ${cls}`, onclick: () => select(id) }, h("strong", {}, title), h("span", {}, sub));
    nodes.set(id, el);
    return el;
  };

  const tree = h("div", { class: "tree" },
    h("div", { class: "level level-root" }, node("BR", "node-root", hypothesis.name, "Central hypothesis, Hi Knowledge")),
    h("div", { class: "level level-branches" }, branches.map((b) => node(b.id, "node-branch", b.name, b.claim))),
    h("div", { class: "level level-studies" }, data.studies.map((s) =>
      node(s.id, `node-study is-${s.id}`, s.short, `${s.tagline}. ${s.finding}.`))));

  const edges = branches.flatMap((b) => [
    { key: ["BR", b.id], cls: b.relation },
    ...b.studies.map((s) => ({ key: [b.id, s], cls: b.relation })),
  ]);
  const wires = connect(tree, edges.map((e) => ({ from: nodes.get(e.key[0]), to: nodes.get(e.key[1]), class: e.cls })));

  const describe = {
    root: () => [
      h("h2", {}, hypothesis.name),
      h("blockquote", {}, hypothesis.definition.lead, `“${hypothesis.definition.quoted}.”`),
      h("p", { class: "meta" }, originTag(data, "expert"), externalLink(hypothesis.definitionSource.url, hypothesis.definitionSource.label)),
      h("p", {}, hypothesis.alias),
      h("p", {}, "The two branches were defined for this project. They are not part of the Hi Knowledge network."),
      h("p", { class: "links" }, externalLink(hypothesis.networkUrl, "Open the Hi Knowledge network"), externalLink(hypothesis.spreadsheetUrl, "Download its annotated spreadsheet"))],
    branch: (b) => [
      h("h2", {}, b.name),
      h("p", { class: "lead" }, b.claim),
      h("p", { class: "meta" }, originTag(data, "project")),
      h("p", {}, b.note),
      h("p", {}, b.relation === "direct" ? "Direct tests: " : "Indirect evidence: ", b.studies.map((s, i) => [i ? " and " : "", studyName(data.study(s))]))],
    study: (s) => [
      h("h2", {}, studyName(s)),
      h("p", { class: "lead" }, s.hoce.H[0].text),
      h("dl", { class: "vars" }, h("dt", {}, "Varied or compared"), h("dd", {}, s.variables.x), h("dt", {}, "Measured"), h("dd", {}, s.variables.y)),
      h("ul", { class: "claims" }, s.hoce.E[0].claims.map((id) => claimItem(data, id))),
      h("p", { class: "links" }, externalLink(`https://doi.org/${s.doi}`, "Open the paper"), h("a", { href: `#causal-${s.id}` }, "See its causal diagram"))],
  };

  function select(id) {
    const branch = branches.find((b) => b.id === id || b.studies.includes(id));
    const path = id === "BR" ? [...nodes.keys()]
      : branch.id === id ? ["BR", id, ...branch.studies] : ["BR", branch.id, id];
    for (const [key, el] of nodes) {
      el.setAttribute("aria-pressed", String(key === id));
      el.classList.toggle("dim", !path.includes(key));
    }
    wires.forEach((w, i) => w.classList.toggle("dim", !edges[i].key.every((k) => path.includes(k))));
    const study = data.study(id);
    panel.replaceChildren(...(id === "BR" ? describe.root() : study ? describe.study(study) : describe.branch(branch)));
  }
  select("BR");

  return [
    h("section", { class: "network" },
      h("div", {},
        tree,
        h("p", { class: "key" },
          h("span", {}, h("span", { class: "line direct" }), "Direct test of the hypothesis"),
          h("span", {}, h("span", { class: "line indirect" }), "Indirect, about a mechanism"))),
      panel),
    h("section", {},
      h("h2", {}, "Do the studies differ in measurement or in meaning?"),
      h("p", { class: "intro" }, "Two studies can share a hypothesis and measure it differently, or share only its name. Choose a pair to see the reasons."),
      h("ul", { class: "pairs" }, data.framework.comparisons.map((c) => h("li", {}, h("a", { href: `#meaning-${c.id}` },
        h("span", { class: "names" }, c.pair.map((id) => studyName(data.study(id)))),
        h("strong", {}, c.headline), kindTag(c.verdict))))),
      h("p", { class: "meta gap-small" }, originTag(data, "project"), "The verdicts on these pairs were made for this project.")),
    h("section", {},
      h("h2", {}, "Three labels per study, not one verdict"),
      h("p", { class: "intro" }, "A single “supports” or “contradicts” would hide what each study can and cannot say, so three questions are kept apart."),
      assessmentTable(data)),
  ];
}

function assessmentTable(data) {
  return h("table", { class: "grid stack" },
    h("thead", {}, h("tr", {}, h("th", { scope: "col" }, "Question"), data.studies.map((s) => h("th", { scope: "col" }, studyName(s))))),
    h("tbody", {}, data.framework.assessment.map((row) =>
      h("tr", {},
        h("th", { scope: "row" }, row.name, h("br"), originTag(data, row.origin)),
        data.studies.map((s) => h("td", { "data-label": s.short },
          h("strong", {}, row.values[s.id].text), " ", claimLinks(data, row.values[s.id].claims)))))));
}
