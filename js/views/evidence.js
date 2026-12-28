import { h, externalLink } from "../dom.js";
import { sourceUrl } from "../data.js";
import { chart } from "../charts.js";
import { claimLinks, originLegend, originTag, studyName } from "../parts.js";

const TYPES = { passage: "Text passage", figure: "Figure", table: "Table", spreadsheet: "Spreadsheet" };
const blank = () => ({ study: "", dimension: "", origin: "", type: "", query: "" });
let filters = blank();

export function evidenceView(data, selectedId) {
  const { dimensions, origins } = data.framework;
  // A link to a claim that the current filters hide clears the filters.
  if (selectedId && !matches(data.claim(selectedId))) filters = blank();
  let selected = selectedId ?? "L-E1";

  const list = h("ul", { class: "claim-list" });
  const count = h("p", { class: "count", role: "status" });
  const detail = h("article", { class: "panel detail", id: "detail", tabindex: "-1" });

  const select = (key, label, options) => h("label", {}, label,
    h("select", { id: `filter-${key}`, onchange: (e) => { filters[key] = e.target.value; drawList(); } },
      h("option", { value: "" }, "All"),
      options.map(([v, t]) => h("option", { value: v, selected: filters[key] === v }, t))));

  const form = h("form", { class: "filters", onsubmit: (e) => e.preventDefault() },
    h("label", {}, "Search", h("input", { id: "filter-query", type: "search", value: filters.query, oninput: (e) => { filters.query = e.target.value; drawList(); } })),
    select("study", "Study", data.studies.map((s) => [s.id, s.short])),
    select("dimension", "Part", Object.entries(dimensions).map(([k, d]) => [k, d.name])),
    select("origin", "Who says it", Object.entries(origins).map(([k, o]) => [k, o.label])),
    select("type", "Source", Object.entries(TYPES)));

  function drawList() {
    const found = data.claims.filter(matches);
    // Keep the detail in step with the list: if the filters hide the open claim, open the first match.
    if (!found.some((c) => c.id === selected)) {
      selected = found[0]?.id ?? null;
      if (location.hash.startsWith("#claim-")) history.replaceState(null, "", "#evidence");
      drawDetail();
    }
    count.textContent = `${found.length} of ${data.claims.length} statements`;
    list.replaceChildren(...(found.length ? found.map((c, i) => h("li", {},
      c.study !== found[i - 1]?.study && h("h3", {}, studyName(data.study(c.study))),
      h("a", { href: `#claim-${c.id}`, "aria-current": c.id === selected ? "true" : null },
        h("span", { class: "id" }, c.id), h("span", {}, c.statement))))
      : [h("li", { class: "none" }, "Nothing matches. ", h("button", { type: "button", onclick: reset }, "Clear filters"))]));
  }

  function reset() {
    filters = blank();
    form.querySelectorAll("select, input").forEach((el) => { el.value = ""; });
    drawList();
  }

  function drawDetail() {
    if (!selected) {
      detail.replaceChildren(h("p", {}, "No statement matches these filters."));
      return;
    }
    const claim = data.claim(selected);
    const study = data.study(claim.study);
    const url = sourceUrl(claim, study);
    const isPaper = claim.source && claim.source.type !== "spreadsheet";
    detail.replaceChildren(...[
      h("p", { class: "meta" }, studyName(study), h("span", {}, dimensions[claim.dimension].name), h("span", { class: "id" }, claim.id)),
      h("h3", {}, claim.statement),
      h("p", { class: "meta" }, originTag(data, claim.origin), h("span", {}, origins[claim.origin].help)),
      claim.source && h("dl", { class: "vars" }, h("dt", {}, "Where"), h("dd", {}, claim.source.label), h("dt", {}, "Type"), h("dd", {}, TYPES[claim.source.type])),
      url && externalLink(url, claim.source.type === "spreadsheet" ? "Download the spreadsheet" : `Open the ${claim.source.type} in the source`, { class: "button" }),
      claim.source?.find && h("p", { class: "note" }, "Most current browsers scroll to the passage and highlight it. Otherwise the link opens the right section."),
      claim.basedOn && h("p", {}, "Based on ", claimLinks(data, claim.basedOn)),
      claim.chart && chart(claim.chart),
      isPaper && h("p", { class: "note" }, study.citation, ` Licence: ${study.licence}.`),
    ].filter(Boolean));
  }

  drawList();
  drawDetail();
  if (selectedId) requestAnimationFrame(() => {
    list.querySelector("[aria-current]")?.scrollIntoView({ block: "nearest" });
    // The detail sits above the list on small screens; bring it into view in both layouts.
    detail.focus({ preventScroll: true });
    detail.scrollIntoView({ block: matchMedia("(max-width: 900px)").matches ? "start" : "nearest" });
  });

  return [
    h("h2", {}, "Every statement, traced to its source"),
    originLegend(data),
    form, count,
    h("div", { class: "evidence" }, detail, list),
  ];
}

function matches(claim) {
  return (!filters.study || claim.study === filters.study)
    && (!filters.dimension || claim.dimension === filters.dimension)
    && (!filters.origin || claim.origin === filters.origin)
    && (!filters.type || claim.source?.type === filters.type)
    && `${claim.id} ${claim.statement} ${claim.source?.label ?? ""}`.toLowerCase().includes(filters.query.trim().toLowerCase());
}
