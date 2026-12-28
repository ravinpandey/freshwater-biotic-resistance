import { h } from "../dom.js";
import { connect } from "../connect.js";
import { choice, claimLinks, originTag } from "../parts.js";

const EDGE = {
  experiment: "Tested by experiment",
  association: "Tested as an association",
  hypothesized: "Proposed by the authors, not tested",
  background: "Background relationship",
  unmeasured: "Not measured",
};
const NODE = { manipulated: "Set by the researchers", measured: "Measured", adjusted: "Controlled for", outcome: "Outcome", unmeasured: "Not measured" };
const state = { study: null };

export function causalView(data, studyId) {
  state.study = data.study(studyId)?.id ?? state.study ?? data.studies[0].id;
  const holder = h("div", {});

  function draw(focus) {
    const study = data.study(state.study);
    const { nodes, edges, title, limit } = study.causal;
    const byId = new Map(nodes.map((n) => [n.id, h("div", { class: `var var-${n.kind}`, style: `grid-column:${n.col};grid-row:${n.row}` },
      h("strong", {}, n.text), h("span", {}, NODE[n.kind]))]));
    const diagram = h("div", { class: "dag", role: "group", "aria-label": `Causal diagram for ${study.short}. The relationships are listed next to it.` }, [...byId.values()]);
    const wires = connect(diagram, edges.map((e) => ({ from: byId.get(e.from), to: byId.get(e.to), class: `edge-${e.status}` })), { arrows: true, elbow: true });
    const name = (id) => nodes.find((n) => n.id === id).text.split(":")[0];

    const items = edges.map((e, i) => h("li", {},
      h("button", { type: "button", "aria-pressed": "false", onclick: () => pick(i) },
        h("span", { class: `line edge-${e.status}` }), h("span", {}, h("strong", {}, `${name(e.from)} → ${name(e.to)}`), h("span", { class: "status" }, EDGE[e.status]))),
      h("p", {}, e.text, " ", claimLinks(data, e.claims))));

    function pick(index) {
      const active = items[index].classList.contains("active") ? -1 : index;
      items.forEach((li, i) => {
        li.classList.toggle("active", i === active);
        li.firstChild.setAttribute("aria-pressed", String(i === active));
        wires[i].classList.toggle("dim", active >= 0 && i !== active);
        wires[i].classList.toggle("active", i === active);
      });
      for (const [id, el] of byId) el.classList.toggle("dim", active >= 0 && ![edges[active].from, edges[active].to].includes(id));
    }

    holder.replaceChildren(
      h("div", { class: "controls" }, choice("Study", data.studies.map((s) => [s.id, s.short]), state.study, (v) => { state.study = v; history.replaceState(null, "", `#causal-${v}`); draw(v); })),
      h("h3", {}, title),
      h("div", { class: "causal" }, diagram, h("ol", { class: "edges" }, items)),
      h("div", { class: "limit" }, h("h3", {}, "What this design cannot show"), h("p", {}, limit), h("p", { class: "meta" }, originTag(data, "project"))));
    if (focus) holder.querySelector(`button[data-value="${focus}"]`)?.focus();
  }

  draw();
  return [
    h("h2", {}, "What each study can say about cause"),
    h("p", { class: "intro" }, "The diagrams are a reconstruction of each study’s reasoning. Choose a relationship in the list to highlight it."),
    holder,
  ];
}
