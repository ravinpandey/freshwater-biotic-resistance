import { h } from "../dom.js";
import { choice, claimLinks, originTag, studyName } from "../parts.js";

const KINDS = {
  same: { label: "Same", mark: "=" },
  measurement: { label: "Measurement differs", mark: "≈" },
  meaning: { label: "Meaning differs", mark: "≠" },
};
const state = { pair: null, kind: "all" };

export function meaningView(data) {
  const { comparisons, comparisonRule } = data.framework;
  state.pair ??= comparisons[0].id;
  const holder = h("div", {});

  function draw(focus) {
    const comparison = comparisons.find((c) => c.id === state.pair);
    const [a, b] = comparison.pair.map(data.study);
    const rows = comparison.aspects.filter((x) => state.kind === "all" || x.kind === state.kind);
    const count = (kind) => comparison.aspects.filter((x) => x.kind === kind).length;
    holder.replaceChildren(
      h("div", { class: "controls" },
        choice("Pair of studies", comparisons.map((c) => [c.id, c.pair.map((id) => data.study(id).short.split(" ")[0]).join(" and ")]), state.pair,
          (v) => { state.pair = v; state.kind = "all"; draw(v); })),
      h("div", { class: `verdict verdict-${comparison.verdict}` },
        h("h3", {}, comparison.headline), h("p", {}, comparison.summary)),
      h("div", { class: "controls" },
        choice("Kind of difference", [["all", `Everything (${comparison.aspects.length})`],
          ...Object.entries(KINDS).filter(([k]) => count(k)).map(([k, v]) => [k, `${v.mark} ${v.label} (${count(k)})`])], state.kind,
          (v) => { state.kind = v; draw(v); })),
      h("div", { class: "aspects" }, rows.map((x) => h("article", { class: `aspect aspect-${x.kind}` },
        h("header", {}, h("h4", {}, x.name), h("span", { class: "kind" }, `${KINDS[x.kind].mark} ${KINDS[x.kind].label}`)),
        h("div", { class: "sides" },
          h("div", {}, studyName(a), h("p", {}, x.a)),
          h("div", {}, studyName(b), h("p", {}, x.b))),
        h("p", { class: "why" }, x.why, " ", claimLinks(data, x.claims))))));
    if (focus) holder.querySelector(`button[data-value="${focus}"]`)?.focus();
  }

  draw();
  return [
    h("h2", {}, "Is it a different measurement, or a different claim?"),
    h("p", { class: "rule" }, h("strong", {}, "The rule used here. "), comparisonRule),
    h("p", { class: "meta" }, originTag(data, "project"), "The classifications on this page were made for this project. The linked evidence comes from the papers."),
    holder,
  ];
}
