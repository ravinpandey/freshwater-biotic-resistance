// Small charts redrawn from numbers in the publications. No published figure is reproduced.
import { h, svg } from "./dom.js";

const figure = (title, body, note) =>
  h("figure", { class: "chart" }, h("figcaption", {}, title), body, h("p", { class: "note" }, note));

/** Horizontal bars. rows: [label, value, shownValue, highlighted] */
function bars(rows, max) {
  return h("div", { class: "bars" }, rows.map(([label, value, shown, strong]) =>
    h("div", { class: strong ? "bar strong" : "bar", title: `${label}: ${shown}` },
      h("span", { class: "bar-label" }, label),
      h("span", { class: "bar-track" }, h("span", { class: "bar-fill", style: `width:${(100 * value) / max}%` })),
      h("span", { class: "bar-value" }, shown))));
}

/** Bars around zero, for correlations between -0.6 and 0.6. */
function correlations(rows) {
  const max = 0.6;
  return h("div", { class: "bars" }, rows.map(([label, value, p, strong]) => {
    const width = (50 * Math.abs(value)) / max;
    const left = value < 0 ? 50 - width : 50;
    const shown = value.toFixed(3).replace("-", "−");
    return h("div", { class: strong ? "bar strong" : "bar", title: `${label}: ${shown}, p ${p}` },
      h("span", { class: "bar-label" }, label),
      h("span", { class: "bar-track zero" }, h("span", { class: "bar-fill", style: `left:${left}%;width:${width}%` })),
      h("span", { class: "bar-value" }, shown));
  }));
}

/** Share of native prey in the diet against its share of the supply. */
function dietPlot() {
  // Means read off Figure 2, so approximate. Supply shares are exact: 2, 4, 8, 15, 22, 26 and 28 of 30.
  const points = [[2, 0.08], [4, 0.43], [8, 0.54], [15, 0.79], [22, 0.89], [26, 1.0], [28, 0.99]];
  const W = 420, H = 300, L = 48, B = 44, T = 14, R = 26;
  const x = (v) => L + v * (W - L - R);
  const y = (v) => H - B - v * (H - B - T);
  const text = (px, py, str, anchor = "middle") => svg("text", { x: px, y: py, "text-anchor": anchor }, str);
  const ticks = [0, 0.5, 1];
  return svg("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", class: "plot",
    "aria-label": "Native prey made up a larger share of the diet than of the supply at every ratio offered." },
    ...ticks.flatMap((t) => [
      svg("line", { class: "grid", x1: x(0), x2: x(1), y1: y(t), y2: y(t) }),
      text(L - 8, y(t) + 4, `${t * 100}%`, "end"),
      text(x(t), H - B + 18, `${t * 100}%`)]),
    svg("line", { class: "reference", x1: x(0), y1: y(0), x2: x(1), y2: y(1) }),
    text(x(0.62), y(0.4), "No preference", "start"),
    text(x(0.24), y(0.86), "Native prey eaten", "start"),
    text((L + W - R) / 2, H - 6, "Native mayfly, share of prey offered"),
    ...points.map(([n, eaten]) => svg("circle", { class: "dot", cx: x(n / 30), cy: y(eaten), r: 5.5 },
      svg("title", {}, `Offered ${n} of 30 (${Math.round((100 * n) / 30)}%), eaten about ${Math.round(eaten * 100)}%`))));
}

const rootProbability = (richness) => 1 / (1 + Math.exp(-(1.67 - 0.866 * richness)));

const CHARTS = {
  leprieurTable1: () => figure("Adjusted correlation with non-native fish richness",
    correlations([
      ["Urban area", 0.556, "< 0.0001"], ["GDP", 0.55, "< 0.0001"], ["Population density", 0.306, "< 0.0001"],
      ["Altitude range", 0.264, "< 0.0001"], ["Basin area", 0.175, "< 0.0001"], ["Net primary productivity", -0.008, "= 0.842"],
      ["Native richness, tested for biotic acceptance", 0.093, "= 0.062"],
      ["Native richness, tested for biotic resistance", -0.034, "= 0.400", true]]),
    "Spearman rₛ from Table 1 (n = 597). Each hypothesis has its own set of controls, which is why native richness appears twice. The three values nearest zero are not significant."),
  leprieurTable2: () => figure("Independent effect on non-native fish richness",
    bars([["GDP", 43.06, "43.06%"], ["Basin area", 15.08, "15.08%"], ["Urban area", 13.94, "13.94%"],
      ["Population density", 13.36, "13.36%"], ["Altitude range", 7.11, "7.11%"],
      ["Native richness", 5.16, "5.16%", true], ["Net primary productivity", 2.26, "2.26%"]], 45),
    "Values from Table 2 (n = 597). These are shares of the independent contribution of the seven variables together. They are not shares of all variation, and they show neither direction nor cause."),
  petruzzellaColonization: () => figure("Mesocosms where the invader rooted in the sediment",
    bars([["Bare sediment", 66.7, "4 of 6"], ["With native plants", 7.6, "5 of 66", true]], 100),
    "Counts from the Results text. Bars show the percentage of mesocosms: 66.7% and 7.6%."),
  petruzzellaRoots: () => figure("Modelled probability that the invader forms roots",
    bars([0, 1, 2, 4].map((n) => [n === 1 ? "1 native species" : `${n} native species`, rootProbability(n), `${Math.round(100 * rootProbability(n))}%`]), 1),
    "Calculated from the equation printed in Figure 1A, p = 1 / [1 + e^−(1.67 − 0.866x)]. These are model values, not observed percentages."),
  petruzzellaShoots: () => figure("Invader shoot weight beside each native species",
    bars([["Bare sediment", 1.71, "1.71 g"], ["U. vulgaris, non-rooted", 1.44, "1.44 g"], ["C. demersum, non-rooted", 1.42, "1.42 g"],
      ["P. perfoliatus, rooted", 1.0, "1.00 g", true], ["M. spicatum, rooted", 0.91, "0.91 g", true]], 1.8),
    "Mean dry weight from Table 2 (n = 6 each). Standard deviations are between 0.16 and 0.28 g."),
  cuthbertDiet: () => figure("Native prey were eaten more than their share", dietPlot(),
    "Approximate means read from Figure 2 (n = 6 per ratio). The paper’s error bars are not redrawn. At the lowest ratio, the mean is close to the no-preference line."),
};

export const chart = (name) => CHARTS[name]();
