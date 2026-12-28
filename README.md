# Biotic resistance in freshwater

An interactive comparison of how three freshwater studies interpret, measure and test the **biotic resistance hypothesis**. Made for the EcoAIRE candidate screening task (TIB, Ref. 44/2026).

**Open the application: https://ravinpandey.github.io/freshwater-biotic-resistance/**

![Hypothesis network with two branches and three studies](docs/screenshots/network.png)

## The answer in short

Leprieur 2008 and Petruzzella 2018 test the same claim, that more native species means more resistance to invaders. They differ in measurement: one counts fish species in river basins worldwide, the other plants 0 to 4 species in buckets. Cuthbert 2018 does not test that claim. It examines a related mechanism, whether a native predator resists an invader by eating it, without varying the number of native species. That is a difference in meaning.

| | Leprieur 2008 | Petruzzella 2018 | Cuthbert 2018 |
|---|---|---|---|
| Relationship to the hypothesis (project interpretation) | Direct test | Direct test | Indirect, mechanistic |
| Reported finding | No significant support | Supporting | Limited resistance |
| Hi Knowledge annotation | Questioned | Not listed | Not listed |

"No significant support" is not evidence that biotic resistance is absent.

## A short tour

The views follow each other, and each one ends with a link to the next.

1. **Hypothesis network.** Select a box to see how a study connects to the hypothesis. Below it are the three pairs of studies, each with its verdict.
2. **Compare studies.** Read hypothesis, operationalization, context and evidence side by side.
3. **Meaning or measurement.** Pick a pair. The app fills one sentence with what each study measured and shows whether the claim survives the swap.
4. **Causal diagrams.** See what each design tested, assumed or left unmeasured.
5. **Evidence.** Search and filter 65 statements and open the source passage, table or figure.

Codes such as `L-E1` appear beside every claim. Selecting one shows the source, and often a chart, without leaving the page. The letters give the study (L, P, C) and the part of the framework (H, O, C, E; X for Hi Knowledge annotations and N for project notes). Pairs, studies and statements have their own address, for example [`#meaning-petruzzella-cuthbert`](https://ravinpandey.github.io/freshwater-biotic-resistance/#meaning-petruzzella-cuthbert).

| | |
|---|---|
| ![Side-by-side comparison](docs/screenshots/compare.png) | ![Meaning or measurement](docs/screenshots/meaning.png) |
| ![Causal diagram](docs/screenshots/causal.png) | ![Evidence with source link and chart](docs/screenshots/evidence.png) |

## Methodology

**Selection.** The hypothesis comes from the [Hi Knowledge invasion biology network](https://v2020.hi-knowledge.org/invasion-biology/). Its definition is taken from Enders et al. 2020, Table 1. The three papers were chosen for contrast in scale, design and interpretation, and because all are openly licensed.

**Extraction.** Each paper was split into short paraphrased statements under the four headings of the task. Each statement has an identifier, a location (section and paragraph, table or figure) and one of three origins:

- *Author-reported*: the publication says or shows it.
- *Expert annotation*: it comes from the Hi Knowledge researchers.
- *Project interpretation*: an interpretation made for this project, linked to the statements it rests on.

**Classification.** To separate measurement from meaning, the sentence one study tests is filled in with what the other study measured. If it still makes the same claim, the difference is one of measurement. If the claim has to change, the difference is one of meaning.

**Verification.** Search phrases used in source links were matched against the online full text, and each occurs exactly once in its article. Numbers were compared with the text, tables and figures.

**Charts.** Charts are redrawn from published numbers, and no published figure is reproduced. The chart for Cuthbert 2018 uses approximate values read off Figure 2. The rooting probabilities for Petruzzella 2018 are calculated from the equation printed in Figure 1A.

**Limits.** Three papers show how a hypothesis is used, not whether it is true. The branches, difference labels and causal diagrams are interpretations. The Hi Knowledge spreadsheet lists only Leprieur 2008; the newest study found in it dates from 2015.

## Extracted material

| File | Content |
|---|---|
| [`data/claims.csv`](data/claims.csv) | All statements as a table, with source locations |
| [`data/claims.json`](data/claims.json) | The same statements, as used by the application |
| [`data/studies.json`](data/studies.json) | Citations, four-part summaries and causal diagrams |
| [`data/framework.json`](data/framework.json) | Definition, branches, labels and pairwise comparisons |

One statement looks like this. All scientific content sits in these files, and the code only displays it.

```json
{
  "id": "L-O1", "study": "leprieur", "dimension": "O", "origin": "author",
  "statement": "For biotic resistance, the explanatory variable is the number of native fish species.",
  "source": { "type": "passage", "label": "Materials and Methods, Databases, paragraph 2", "anchor": "…", "find": "…" }
}
```

`anchor` is the section on the publication's page, and `find` is the phrase the browser highlights there. Project interpretations carry `basedOn`, a list of the statements they rest on, instead of `source`.

## Run it locally

The application needs no installation or build step. The page loads JSON files, so it needs a local server:

```sh
python3 -m http.server 8000
```

Then open http://localhost:8000. After editing the data, run `node scripts/check.mjs`. It checks that every reference resolves and rewrites `data/claims.csv`.

The browser tests cover every view, filter and evidence address at desktop and phone width, and check accessibility with axe in light and dark mode. They need Node.js 22 and run on GitHub after every push:

```sh
npm install
npx playwright install chromium
npm test
```

```
index.html          page shell
css/styles.css      styles, light and dark
js/main.js          addresses, navigation and the source window
js/data.js          data loading and source links
js/connect.js       lines between boxes
js/charts.js        redrawn charts
js/parts.js, dom.js shared pieces
js/views/           one file per view
scripts/check.mjs   data check and CSV export
tests/              browser tests
```

**Deployment.** `.github/workflows/pages.yml` checks the data and publishes the site on every push to `main`. In the repository settings, Pages must be set to the source "GitHub Actions" once.

## References

- Cuthbert RN, Dickey JWE, McMorrow C, Laverty C, Dick JTA (2018). Resistance is futile: lack of predator switching and a preference for native prey predict the success of an invasive prey species. *Royal Society Open Science* 5(8): 180339. https://doi.org/10.1098/rsos.180339
- Leprieur F, Beauchard O, Blanchet S, Oberdorff T, Brosse S (2008). Fish invasions in the world's river systems: when natural processes are blurred by human activities. *PLoS Biology* 6(2): e28. https://doi.org/10.1371/journal.pbio.0060028 (a [correction](https://doi.org/10.1371/journal.pbio.0060322) concerns only supplementary Dataset S1)
- Petruzzella A, Manschot J, van Leeuwen CHA, Grutters BMC, Bakker ES (2018). Mechanisms of invasion resistance of aquatic plant communities. *Frontiers in Plant Science* 9: 134. https://doi.org/10.3389/fpls.2018.00134
- Enders M, Havemann F, Ruland F, et al. (2020). A conceptual map of invasion biology: integrating hypotheses into a consensus network. *Global Ecology and Biogeography* 29(6): 978–991. https://doi.org/10.1111/geb.13082
- Hi Knowledge. [Annotated spreadsheet for the biotic resistance hypothesis](https://v2020.hi-knowledge.org/invasion-biology/excel/Hi-K_Biotic_resistance.xlsx). Accessed 28 December 2026.

## AI-assisted tools

- **Claude (Anthropic), Claude Opus 5.6 in Claude Code** searched for candidate papers and proposed the selection, extracted and paraphrased the statements, drafted the classifications and causal diagrams, wrote the code, the tests and this README, and checked the statements and links against the online articles.
- **ChatGPT (OpenAI)** reviewed the paper selection. Its suggestions led to the two branches and the separate evidence labels. It later reviewed the finished application, which led to a fix in the evidence filters, a clearer introduction and the browser tests. A third review compared the statements with the three papers, which led to more precise wording on experimental setup, predictions and explanatory variables.

The candidate chose the direction, approved the papers and set the evidence framework and the requirements. The application itself contains no AI component and sends no data anywhere.

## Licences

The three papers are published under Creative Commons Attribution licences, as stated in each article. The fonts Source Sans 3 and Source Serif 4 are under the SIL Open Font License (see `fonts/`).
