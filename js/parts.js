// Interface pieces shared by several views.
import { h, externalLink } from "./dom.js";
import { sourceUrl } from "./data.js";
import { chart } from "./charts.js";

export const SOURCE_TYPES = { passage: "Text passage", figure: "Figure", table: "Table", spreadsheet: "Spreadsheet" };

/** Kinds of difference between two studies. The marks keep them apart without colour. */
export const KINDS = {
  same: { label: "Same", mark: "=" },
  measurement: { label: "Measurement differs", mark: "≈" },
  meaning: { label: "Meaning differs", mark: "≠" },
};
export const kindTag = (kind) => h("span", { class: `kind kind-${kind}` }, `${KINDS[kind].mark} ${KINDS[kind].label}`);

/** Label saying who makes a statement: the authors, the Hi Knowledge experts, or this project. */
export const originTag = (data, origin) =>
  h("span", { class: `origin origin-${origin}`, title: data.framework.origins[origin].help }, data.framework.origins[origin].label);

/** Name of a study with its colour marker. */
export const studyName = (study) => h("span", { class: `study study-${study.id}` }, study.short);

/** Links into the evidence view, one per claim id. */
export const claimLinks = (data, ids) =>
  h("span", { class: "refs" }, ids.map((id) => {
    const claim = data.claim(id);
    return h("a", { href: `#claim-${id}`, title: claim.statement, "aria-label": `Evidence ${id}: ${claim.statement}` }, id);
  }));

/** One claim written out, with origin and source link. */
export function claimItem(data, id) {
  const claim = data.claim(id);
  const url = sourceUrl(claim, data.study(claim.study));
  return h("li", { class: "claim" },
    h("p", {}, claim.statement),
    h("p", { class: "meta" }, originTag(data, claim.origin),
      url ? externalLink(url, claim.source.label) : h("span", {}, "Based on ", claimLinks(data, claim.basedOn)),
      claimLinks(data, [id])));
}

/** Everything known about one claim. Shown in the evidence view and in the source window. */
export function claimDetail(data, id, titleId) {
  const { dimensions, origins } = data.framework;
  const claim = data.claim(id);
  const study = data.study(claim.study);
  const { source } = claim;
  return [
    h("p", { class: "meta" }, studyName(study), h("span", {}, dimensions[claim.dimension].name), h("span", { class: "id" }, claim.id)),
    h("h3", { id: titleId }, claim.statement),
    h("p", { class: "meta" }, originTag(data, claim.origin), h("span", {}, origins[claim.origin].help)),
    source && h("dl", { class: "vars" }, h("dt", {}, "Where"), h("dd", {}, source.label), h("dt", {}, "Type"), h("dd", {}, SOURCE_TYPES[source.type])),
    source && externalLink(sourceUrl(claim, study), source.type === "spreadsheet" ? "Download the spreadsheet" : `Open the ${source.type} in the source`, { class: "button" }),
    source?.find && h("p", { class: "note" }, "Most current browsers scroll to the passage and highlight it. Otherwise the link opens the right section."),
    claim.basedOn && h("p", {}, "Based on ", claimLinks(data, claim.basedOn)),
    claim.chart && chart(claim.chart),
    source && source.type !== "spreadsheet" && h("p", { class: "note" }, study.citation, ` Licence: ${study.licence}.`),
  ].filter(Boolean);
}

/** Group of toggle buttons where one option is active. */
export function choice(label, options, current, onPick) {
  return h("div", { class: "choice", role: "group", "aria-label": label },
    options.map(([value, text]) =>
      h("button", { type: "button", "data-value": value, "aria-pressed": String(value === current), onclick: () => onPick(value) }, text)));
}

export const originLegend = (data) =>
  h("dl", { class: "origin-legend" }, Object.keys(data.framework.origins).map((key) =>
    h("div", {}, h("dt", {}, originTag(data, key)), h("dd", {}, data.framework.origins[key].help))));
