import { h } from "./dom.js";
import { loadData } from "./data.js";
import { claimDetail } from "./parts.js";
import { networkView } from "./views/network.js";
import { compareView } from "./views/compare.js";
import { meaningView } from "./views/meaning.js";
import { causalView } from "./views/causal.js";
import { evidenceView } from "./views/evidence.js";
import { methodView } from "./views/method.js";

// In reading order. Each view is a function (data, detail) that returns the elements to show.
const VIEWS = {
  network: { title: "Hypothesis network", render: networkView },
  compare: { title: "Compare studies", render: compareView },
  meaning: { title: "Meaning or measurement", render: meaningView },
  causal: { title: "Causal diagrams", render: causalView },
  evidence: { title: "Evidence", render: evidenceView },
  method: { title: "Method and sources", render: methodView },
};
const SITE = document.title;
const main = document.getElementById("main");
const dialog = document.getElementById("source");

/**
 * Addresses: "#compare" opens a view, "#meaning-leprieur-cuthbert" a pair, "#causal-cuthbert" a study
 * and "#claim-L-E1" one statement in the evidence view. Anything unknown opens the network.
 */
function parseAddress(data) {
  const [, word, detail] = location.hash.match(/^#([a-z]+)(?:-(.+))?$/) ?? [];
  if (word === "claim" && data.claim(detail)) return ["evidence", detail];
  return word in VIEWS ? [word, word === "evidence" ? undefined : detail] : ["network"];
}

function route(data) {
  if (location.hash === "#main") return; // the skip link
  const [name, detail] = parseAddress(data);
  const sameView = document.body.dataset.view === name;
  if (dialog.open) dialog.close();
  document.body.dataset.view = name;
  document.title = name === "network" ? SITE : `${VIEWS[name].title} | ${SITE}`;
  main.replaceChildren(...VIEWS[name].render(data, detail), nextLink(name));
  for (const link of document.querySelectorAll(".tabs a")) {
    if (link.hash === `#${name}`) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
  if (!sameView) scrollTo(0, 0);
}

function nextLink(name) {
  const names = Object.keys(VIEWS);
  const next = names[names.indexOf(name) + 1];
  return next ? h("p", { class: "next" }, h("a", { href: `#${next}` }, `Next: ${VIEWS[next].title}`)) : "";
}

/** Outside the evidence view, a claim code opens a window, so the reader keeps their place. */
function openInPlace(data, event) {
  const link = event.target.closest?.('a[href^="#claim-"]');
  const newTab = event.ctrlKey || event.metaKey || event.shiftKey;
  if (!link || newTab || link.matches(".to-evidence") || document.body.dataset.view === "evidence") return;
  event.preventDefault();
  const id = link.hash.slice("#claim-".length);
  dialog.replaceChildren(
    h("button", { type: "button", class: "close", onclick: () => dialog.close() }, "Close"),
    ...claimDetail(data, id, "source-title"),
    h("p", {}, h("a", { class: "to-evidence", href: `#claim-${id}` }, "Show in the evidence list")));
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}

try {
  const data = await loadData();
  addEventListener("hashchange", () => route(data));
  document.addEventListener("click", (event) => openInPlace(data, event));
  dialog.addEventListener("click", (event) => event.target === dialog && dialog.close()); // the backdrop
  route(data);
} catch (error) {
  console.error(error);
  main.replaceChildren(h("p", {}, "The evidence files could not be loaded. If you opened index.html directly from disk, start a local server first, as the README describes."));
}
