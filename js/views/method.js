import { h, externalLink } from "../dom.js";
import { originLegend, studyName } from "../parts.js";

export function methodView(data) {
  const { hypothesis } = data.framework;
  const direct = data.claims.filter((c) => c.source?.find).length;
  return [
    h("h2", {}, "How this was made"),
    h("div", { class: "prose" },
      h("p", {}, "The three papers were chosen because they use the same hypothesis in different ways and are openly licensed. Two test the diversity claim at very different scales. The third examines predation, which the hypothesis is often taken to include."),
      h("p", {}, `Each paper was read in full and broken into ${data.claims.length} short statements under four headings: hypothesis, operationalization, context and evidence. Statements are paraphrased. ${direct} of them link to the exact passage, and the rest to a table, a figure, a spreadsheet or the statements they build on.`),
      h("p", {}, "Every statement carries one of three labels, so that a reader can tell a published result from an expert’s coding or from our own reading:"),
      originLegend(data),
      h("p", {}, "Charts are redrawn from published numbers. One is read off a figure and marked as approximate, and one is calculated from a published equation. No published figure is reproduced."),
      h("h3", {}, "Limits"),
      h("ul", {},
        h("li", {}, "Three papers cannot show whether the hypothesis holds in fresh water. They show how it is used."),
        h("li", {}, "The two branches, the difference labels and the causal diagrams are interpretations. Another reader could draw some lines elsewhere."),
        h("li", {}, "The Hi Knowledge spreadsheet lists only one of the three papers, so there is no expert coding to set beside the other two."))),
    h("h2", {}, "Publications"),
    h("ul", { class: "publications" }, data.studies.map((s) => h("li", {},
      studyName(s), h("p", {}, s.citation),
      h("p", { class: "links" }, externalLink(`https://doi.org/${s.doi}`, `doi.org/${s.doi}`), externalLink(s.base, "Full text"), h("span", {}, s.licence))))),
    h("h2", {}, "Hypothesis sources"),
    h("ul", { class: "publications" },
      h("li", {}, h("p", {}, "Enders M, Havemann F, Ruland F, et al. (2020). A conceptual map of invasion biology: integrating hypotheses into a consensus network. Global Ecology and Biogeography 29(6): 978–991."),
        h("p", { class: "links" }, externalLink("https://doi.org/10.1111/geb.13082", "doi.org/10.1111/geb.13082"), externalLink(hypothesis.definitionSource.url, "Definition in Table 1"))),
      h("li", {}, h("p", {}, "Hi Knowledge, invasion biology hypothesis network, with the annotated spreadsheet for biotic resistance. Accessed 28 December 2026."),
        h("p", { class: "links" }, externalLink(hypothesis.networkUrl, "Network"), externalLink(hypothesis.spreadsheetUrl, "Spreadsheet")))),
    h("p", { class: "prose" }, "AI tools were used to make this application. The README in the repository says which ones and for what."),
  ];
}
