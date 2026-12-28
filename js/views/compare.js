import { h } from "../dom.js";
import { choice, claimLinks, originTag, studyName } from "../parts.js";

const state = { dimension: "all", hidden: new Set() };

export function compareView(data) {
  const { dimensions } = data.framework;
  const holder = h("div", {});

  function draw() {
    const shown = data.studies.filter((s) => !state.hidden.has(s.id));
    const dims = Object.entries(dimensions).filter(([key]) => state.dimension === "all" || state.dimension === key);
    const table = h("table", { class: `grid stack cols-${shown.length}` },
      h("thead", {}, h("tr", {}, h("th", { scope: "col" }, "Question"),
        shown.map((s) => h("th", { scope: "col" }, studyName(s), h("span", { class: "sub" }, s.tagline))))),
      dims.map(([key, dim]) => h("tbody", {},
        h("tr", { class: "band" }, h("th", { colspan: shown.length + 1, scope: "colgroup" }, dim.name, h("span", {}, dim.question))),
        [0, 1, 2].filter((i) => shown.some((s) => s.hoce[key][i])).map((i) => h("tr", {},
          h("th", { scope: "row" }, rowLabel(shown, key, i)),
          shown.map((s) => cell(s, s.hoce[key][i])))))));
    holder.replaceChildren(
      h("div", { class: "controls" },
        choice("Part of the framework", [["all", "All four parts"], ...Object.entries(dimensions).map(([k, d]) => [k, d.name])], state.dimension,
          (v) => { state.dimension = v; draw(); focusButton(v); }),
        h("div", { class: "choice", role: "group", "aria-label": "Studies shown" }, data.studies.map((s) =>
          h("button", { type: "button", "data-value": s.id, "aria-pressed": String(!state.hidden.has(s.id)), onclick: () => toggle(s.id) }, studyName(s))))),
      table);
  }

  function toggle(id) {
    if (state.hidden.has(id)) state.hidden.delete(id);
    else if (state.hidden.size < data.studies.length - 1) state.hidden.add(id); // keep at least one study
    draw();
    focusButton(id);
  }
  const focusButton = (value) => holder.querySelector(`button[data-value="${value}"]`)?.focus();

  function cell(study, item) {
    if (!item) return h("td", { "data-label": study.short, class: "empty" }, "No further hypothesis part");
    const origins = [...new Set(item.claims.map((id) => data.claim(id).origin))];
    return h("td", { "data-label": study.short },
      h("p", {}, item.text),
      h("p", { class: "meta" }, origins.join() !== "author" && origins.map((o) => originTag(data, o)), claimLinks(data, item.claims)));
  }

  draw();
  return [
    h("h2", {}, "The three studies side by side"),
    h("p", { class: "intro" }, "Pick one part of the framework, or hide a study to compare two. Cells paraphrase what the authors report, unless a label says otherwise. Codes such as L-E1 show the source."),
    holder,
  ];
}

/** Use the shared label, or join the labels when the studies differ. */
const rowLabel = (studies, key, i) => [...new Set(studies.map((s) => s.hoce[key][i]?.label).filter(Boolean))].join(" / ");
