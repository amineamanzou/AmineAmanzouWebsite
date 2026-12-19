import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import test from "node:test";

const articles = new URL("../src/content/articles/", import.meta.url);
const assets = new URL("../public/", import.meta.url);
const files = readdirSync(articles).filter((file) => file.endsWith(".md"));
const read = (file) => readFileSync(new URL(file, articles), "utf8");
const attribute = (tag, name) => tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1];

function imageSize(path) {
  const bytes = readFileSync(new URL(path.slice(1), assets));
  if (path.endsWith(".svg")) {
    const root = bytes.toString("utf8").match(/<svg[^>]*>/)[0];
    return [Number(attribute(root, "width")), Number(attribute(root, "height"))];
  }
  const format = bytes.toString("latin1", 12, 16);
  if (format === "VP8X") return [bytes.readUIntLE(24, 3) + 1, bytes.readUIntLE(27, 3) + 1];
  assert.equal(format, "VP8 ", `${path}: unsupported image format`);
  return [bytes.readUInt16LE(26) & 0x3fff, bytes.readUInt16LE(28) & 0x3fff];
}

test("article tables scroll inside a labelled, focusable region", () => {
  for (const file of files) {
    const lines = read(file).split("\n");
    lines.forEach((line, index) => {
      if (!/^\|[\s:|-]+\|$/.test(line) || !line.includes("---")) return;
      const wrapper = lines[index - 3] ?? "";
      assert.equal(lines[index - 2], "", `${file}:${index + 1} needs a blank line before the table`);
      assert.equal(attribute(wrapper, "class"), "table-scroll", `${file}:${index + 1} needs a scroll wrapper`);
      assert.equal(attribute(wrapper, "tabindex"), "0", `${file}:${index + 1} wrapper must be focusable`);
      assert.equal(attribute(wrapper, "role"), "region", `${file}:${index + 1} wrapper needs a role`);
      assert.ok(attribute(wrapper, "aria-label"), `${file}:${index + 1} wrapper needs a label`);
      const headers = lines[index - 1].split("|").slice(1, -1);
      assert.ok(headers.every((header) => header.trim()), `${file}:${index} has an empty column header`);
    });
  }
});

test("fleet management figures reserve their real aspect ratio", () => {
  const series = files.filter((file) => /^(telflo|linkmesh|collectorctrl)-fleet-management/.test(file));
  assert.equal(series.length, 6);
  for (const file of series) {
    for (const [tag] of read(file).matchAll(/<img\s[^>]*>/g)) {
      const source = attribute(tag, "src");
      const size = [Number(attribute(tag, "width")), Number(attribute(tag, "height"))];
      assert.deepEqual(size, imageSize(source), `${file}: ${source}`);
    }
  }
});
