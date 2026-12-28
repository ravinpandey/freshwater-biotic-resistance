// Browser tests at desktop and phone width. Run: npm install, npx playwright install chromium, npm test
import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname } from "node:path";
import { chromium } from "playwright";

const ROOT = new URL("../", import.meta.url);
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".woff2": "font/woff2" };
const claims = JSON.parse(await readFile(new URL("data/claims.json", ROOT)));
let server, browser, base;

before(async () => {
  server = createServer(async (req, res) => {
    const path = new URL(req.url, "http://localhost").pathname.slice(1) || "index.html";
    try {
      const body = await readFile(new URL(path, ROOT));
      res.writeHead(200, { "Content-Type": MIME[extname(path)] ?? "application/octet-stream" }).end(body);
    } catch { res.writeHead(404).end(); }
  });
  await new Promise((done) => server.listen(0, "127.0.0.1", done));
  base = `http://127.0.0.1:${server.address().port}/`;
  browser = await chromium.launch();
});
after(async () => { await browser?.close(); server?.close(); });

for (const [device, viewport] of [["desktop", { width: 1280, height: 860 }], ["phone", { width: 375, height: 800 }]]) {
  /** Opens a view, runs the steps, and fails on script errors or sideways scrolling. */
  const check = (name, hash, steps) => test(`${device}: ${name}`, async () => {
    const page = await browser.newPage({ viewport });
    const errors = [];
    page.on("pageerror", (e) => errors.push(String(e)));
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    await page.goto(base + hash);
    await page.waitForSelector("main h2");
    await steps(page);
    assert.deepEqual(errors, []);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "page scrolls sideways");
    await page.close();
  });
  const count = (page, selector) => page.locator(selector).count();
  const pick = (page, value) => page.click(`button[data-value="${value}"]`);

  check("tabs open every view", "", async (page) => {
    for (const view of ["compare", "meaning", "causal", "evidence", "method", "network"]) {
      await page.click(`.tabs a[href="#${view}"]`);
      await page.waitForSelector(`main[data-view="${view}"] h2`);
      assert.equal(await page.getAttribute(".tabs [aria-current]", "href"), `#${view}`);
    }
  });

  check("network nodes update the panel", "#network", async (page) => {
    for (const node of await page.locator(".node").all()) {
      await node.click();
      assert.equal(await page.textContent(".panel h2"), await node.locator("strong").textContent());
    }
  });

  check("comparison filters by part and study", "#compare", async (page) => {
    for (const [part, rows] of [["H", 2], ["O", 3], ["C", 3], ["E", 3], ["all", 11]]) {
      await pick(page, part);
      assert.equal(await count(page, "tbody tr:not(.band)"), rows);
    }
    for (const study of ["leprieur", "petruzzella", "cuthbert"]) await pick(page, study);
    assert.equal(await count(page, "thead th"), 2, "one study always stays visible");
  });

  check("difference filters match their counts", "#meaning", async (page) => {
    for (const pair of ["petruzzella-cuthbert", "leprieur-cuthbert", "leprieur-petruzzella"]) {
      await pick(page, pair);
      for (const kind of ["same", "measurement", "meaning"]) {
        const button = page.locator(`button[data-value="${kind}"]`);
        if (!(await button.count())) continue;
        const expected = Number((await button.textContent()).match(/\((\d+)\)/)[1]);
        await button.click();
        assert.equal(await count(page, ".aspect"), expected);
      }
    }
  });

  check("causal relationships highlight one line", "#causal", async (page) => {
    for (const study of ["petruzzella", "cuthbert", "leprieur"]) {
      await pick(page, study);
      for (const button of await page.locator(".edges button").all()) {
        await button.click();
        assert.equal(await count(page, ".wire.active"), 1);
      }
    }
  });

  check("evidence detail always belongs to the filtered list", "#evidence", async (page) => {
    const shown = () => page.textContent(".detail .id");
    for (const [filter, value] of [["study", "cuthbert"], ["origin", "project"], ["study", "petruzzella"], ["origin", ""], ["type", "table"]]) {
      await page.selectOption(`#filter-${filter}`, value);
      const listed = await page.locator(".claim-list .id").allTextContents();
      assert.ok(listed.includes(await shown()), `${filter}=${value}: detail shows ${await shown()}`);
      assert.equal(await page.locator(".claim-list [aria-current] .id").textContent(), await shown());
    }
    await page.fill("#filter-query", "no such text");
    assert.equal(await count(page, ".detail .id"), 0, "no claim is shown when nothing matches");
    await page.click(".none button");
    assert.equal(await count(page, ".claim-list a"), claims.length);
    // A claim that was filtered out and back in can still be opened.
    await page.click('.claim-list a[href="#claim-L-E1"]');
    await page.selectOption("#filter-study", "cuthbert");
    await page.selectOption("#filter-study", "");
    await page.click('.claim-list a[href="#claim-L-E1"]');
    await page.waitForFunction(() => document.querySelector(".detail .id")?.textContent === "L-E1");
  });

  check("every claim has a working address", "#evidence", async (page) => {
    for (const { id } of claims) {
      await page.evaluate((claim) => { location.hash = `claim-${claim}`; }, id);
      await page.waitForFunction((claim) => document.querySelector(".detail .id")?.textContent === claim, id);
    }
  });
}
