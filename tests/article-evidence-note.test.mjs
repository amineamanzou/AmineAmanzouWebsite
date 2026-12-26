import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");

test("an article may omit its evidence note", async () => {
  const schema = await read("src/content.config.ts");
  assert.match(schema, /proofLevel: z\.enum\(\["documentation", "lab", "experience", "hypothesis"\]\)\.optional\(\)/);
});

test("the article page renders the evidence note only when one is declared", async () => {
  const page = await read("src/components/ArticlePage.astro");
  assert.match(page, /article\.data\.proofLevel && \{/);
  assert.match(page, /\{proofCopy && <aside class="article-proof-note"/);
});
