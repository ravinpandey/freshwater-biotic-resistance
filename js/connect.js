import { svg } from "./dom.js";

/**
 * Draws lines between HTML elements inside `box` and redraws them when the layout changes.
 * edges: [{ from: Element, to: Element, class: string }]
 * With `elbow`, lines to a box in another row and column enter it from above or below.
 * Returns the list of SVG groups in the same order, for highlighting.
 */
export function connect(box, edges, { arrows = false, elbow = false } = {}) {
  const layer = svg("svg", { class: "wires", "aria-hidden": "true" });
  const groups = edges.map((e) => svg("g", { class: `wire ${e.class ?? ""}` }));
  layer.append(...groups);
  box.prepend(layer);

  const draw = () => {
    const origin = box.getBoundingClientRect();
    if (!origin.width) return;
    layer.setAttribute("viewBox", `0 0 ${origin.width} ${origin.height}`);
    edges.forEach((edge, i) => {
      const [p, q] = endpoints(rect(edge.from, origin), rect(edge.to, origin), elbow);
      const parts = [svg("path", { d: curve(p, q) })];
      if (arrows) parts.push(svg("path", { class: "head", d: arrowHead(p, q) }));
      groups[i].replaceChildren(...parts);
    });
  };
  new ResizeObserver(draw).observe(box);
  document.fonts?.ready.then(draw);
  return groups;
}

function rect(el, origin) {
  const r = el.getBoundingClientRect();
  return { l: r.left - origin.left, r: r.right - origin.left, t: r.top - origin.top, b: r.bottom - origin.top };
}

/** Pick facing sides: horizontal when the boxes are side by side, vertical when stacked. */
function endpoints(a, b, elbow) {
  const midX = (r) => (r.l + r.r) / 2;
  const midY = (r) => (r.t + r.b) / 2;
  if (elbow && (b.l >= a.r || b.r <= a.l) && (b.t >= a.b || b.b <= a.t)) {
    const toRight = b.l >= a.r;
    const x = b.l + (b.r - b.l) * (toRight ? 0.25 : 0.75); // near side, so arrow heads stay apart
    return [{ x: toRight ? a.r : a.l, y: midY(a), side: "h" }, { x, y: b.t >= a.b ? b.t : b.b, side: "v" }];
  }
  if (b.l >= a.r) return [{ x: a.r, y: midY(a), side: "h" }, { x: b.l, y: midY(b), side: "h" }];
  if (b.r <= a.l) return [{ x: a.l, y: midY(a), side: "h" }, { x: b.r, y: midY(b), side: "h" }];
  return midY(b) > midY(a)
    ? [{ x: midX(a), y: a.b, side: "v" }, { x: midX(b), y: b.t, side: "v" }]
    : [{ x: midX(a), y: a.t, side: "v" }, { x: midX(b), y: b.b, side: "v" }];
}

function curve(p, q) {
  if (p.side !== q.side) return `M${p.x} ${p.y}Q${q.x} ${p.y} ${q.x} ${q.y}`;
  if (p.side === "h") {
    const m = (p.x + q.x) / 2;
    return `M${p.x} ${p.y}C${m} ${p.y} ${m} ${q.y} ${q.x} ${q.y}`;
  }
  const m = (p.y + q.y) / 2;
  return `M${p.x} ${p.y}C${p.x} ${m} ${q.x} ${m} ${q.x} ${q.y}`;
}

function arrowHead(p, q) {
  const s = 7;
  if (q.side === "h") {
    const d = q.x > p.x ? -s : s;
    return `M${q.x} ${q.y}l${d} ${-s / 1.6}v${(2 * s) / 1.6}z`;
  }
  const d = q.y > p.y ? -s : s;
  return `M${q.x} ${q.y}l${-s / 1.6} ${d}h${(2 * s) / 1.6}z`;
}
