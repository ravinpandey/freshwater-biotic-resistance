import { h } from "../dom.js";
import { KINDS, choice, claimLinks, kindTag, originTag, studyName } from "../parts.js";

const state = { pair: null, kind: "all" };

export function meaningView(data, pairId) {
  const { comparisons, comparisonRule } = data.framework;
  if (comparisons.some((c) => c.id === pairId)) Object.assign(state, { pair: pairId, kind: "all" });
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
          (v) => { state.pair = v; state.kind = "all"; history.replaceState(null, "", `#meaning-${v}`); draw(v); })),
      h("div", { class: `verdict verdict-${comparison.verdict}` },
        h("h3", {}, comparison.headline), h("p", {}, comparison.summary)),
      swapTest(data, comparison, a, b),
      h("h3", { class: "gap" }, "The comparison point by point"),
      h("div", { class: "controls" },
        choice("Kind of difference", [["all", `Everything (${comparison.aspects.length})`],
          ...Object.entries(KINDS).filter(([k]) => count(k)).map(([k, v]) => [k, `${v.mark} ${v.label} (${count(k)})`])], state.kind,
          (v) => { state.kind = v; draw(v); })),
      h("div", { class: "aspects" }, rows.map((x) => h("article", { class: `aspect aspect-${x.kind}` },
        h("header", {}, h("h4", {}, x.name), kindTag(x.kind)),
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

/** The rule applied to one pair: the same sentence frame, filled in by each study. */
function swapTest(data, comparison, ...studies) {
  return h("section", { class: "swap" },
    h("h3", {}, "The rule applied to this pair"),
    h("p", { class: "note" }, "These sentences are what each study expects, not what it found."),
    h("ol", {}, studies.map((s, i) => h("li", {},
      h("p", { class: "meta" }, i ? "The same frame, filled in by" : "The sentence tested by", studyName(s), claimLinks(data, s.proposition.claims)),
      h("p", { class: "sentence" }, "Where ", h("mark", {}, s.proposition.condition), ", ", h("mark", {}, s.proposition.expectation), "."),
      h("p", { class: "idea" }, "In short: ", s.proposition.idea)))),
    h("p", { class: "result" }, kindTag(comparison.verdict), h("span", {}, comparison.test)));
}
