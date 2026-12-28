import { h } from "../dom.js";
import { SOURCE_TYPES, claimDetail, originLegend, studyName } from "../parts.js";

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
    select("type", "Source", Object.entries(SOURCE_TYPES)));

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
    detail.replaceChildren(...claimDetail(data, selected));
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
    h("p", { class: "intro" }, "Choose a statement to see where it comes from and open that place in the paper."),
    h("details", { class: "help" }, h("summary", {}, "What the three labels mean"), originLegend(data)),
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
