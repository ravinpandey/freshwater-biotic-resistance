// Interface pieces shared by several views.
import { h, externalLink } from "./dom.js";
import { sourceUrl } from "./data.js";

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

/** Group of toggle buttons where one option is active. */
export function choice(label, options, current, onPick) {
  return h("div", { class: "choice", role: "group", "aria-label": label },
    options.map(([value, text]) =>
      h("button", { type: "button", "data-value": value, "aria-pressed": String(value === current), onclick: () => onPick(value) }, text)));
}

export const originLegend = (data) =>
  h("dl", { class: "origin-legend" }, Object.keys(data.framework.origins).map((key) =>
    h("div", {}, h("dt", {}, originTag(data, key)), h("dd", {}, data.framework.origins[key].help))));
