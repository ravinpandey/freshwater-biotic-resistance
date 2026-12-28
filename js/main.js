import { h } from "./dom.js";
import { loadData } from "./data.js";
import { networkView } from "./views/network.js";
import { compareView } from "./views/compare.js";
import { meaningView } from "./views/meaning.js";
import { causalView } from "./views/causal.js";
import { evidenceView } from "./views/evidence.js";
import { methodView } from "./views/method.js";

const VIEWS = { network: networkView, compare: compareView, meaning: meaningView, causal: causalView, evidence: evidenceView, method: methodView };
const main = document.getElementById("main");

/** "#compare" opens a view. "#claim-L-E1" opens the evidence view at one statement. */
function route(data) {
  const hash = location.hash.slice(1);
  if (hash === "main") return; // the skip link
  const claimId = hash.startsWith("claim-") && data.claim(hash.slice(6)) ? hash.slice(6) : null;
  const name = claimId ? "evidence" : hash in VIEWS ? hash : "network";
  const sameView = main.dataset.view === name;
  main.dataset.view = name;
  main.replaceChildren(...VIEWS[name](data, claimId));
  for (const link of document.querySelectorAll(".tabs a")) {
    if (link.hash === `#${name}`) {
      link.setAttribute("aria-current", "page");
      link.scrollIntoView({ block: "nearest", inline: "center" });
    } else link.removeAttribute("aria-current");
  }
  if (!sameView) scrollTo(0, 0);
}

try {
  const data = await loadData();
  addEventListener("hashchange", () => route(data));
  route(data);
} catch (error) {
  console.error(error);
  main.replaceChildren(h("p", {}, "The evidence files could not be loaded. If you opened index.html directly from disk, start a local server first, as the README describes."));
}
