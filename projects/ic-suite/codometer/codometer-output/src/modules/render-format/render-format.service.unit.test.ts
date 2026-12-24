import { remark } from "remark";
import remarkGfm from "remark-gfm";
import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { RenderFormatService } from "./render-format.service";

describe(RenderFormatService, () => {
  let service: RenderFormatService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(RenderFormatService));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(RenderFormatService);

    expect(instance).toBeInstanceOf(RenderFormatService);
  });

  describe("formatBytes", () => {
    it.each([
      { bytes: 0, expected: "0.00 kB" },
      { bytes: 1000, expected: "1.00 kB" },
      { bytes: -2500, expected: "-2.50 kB" },
      { bytes: 1_000_000, expected: "1.00 MB" },
      { bytes: -1_500_000, expected: "-1.50 MB" },
    ])("formats $bytes as $expected", ({ bytes, expected }) => {
      expect(service.formatBytes(bytes)).toBe(expected);
    });

    it("uses decimal kilobytes, matching what codometer parses", () => {
      // `"8 KB"` in a config is 8000 bytes, so 8000 must print as 8.00 kB.
      expect(service.formatBytes(8000)).toBe("8.00 kB");
    });
  });

  describe("formatCount", () => {
    it.each([
      { expected: "0", value: 0 },
      { expected: "1", value: 1 },
      { expected: "1,234", value: 1234 },
      { expected: "-3", value: -3 },
    ])("formats $value as $expected", ({ expected, value }) => {
      expect(service.formatCount(value)).toBe(expected);
    });
  });

  describe("formatValue", () => {
    it("formats a byte-denominated value as bytes", () => {
      expect(service.formatValue(1500, "bytes")).toBe("1.50 kB");
    });

    it("formats a plain count as a count", () => {
      expect(service.formatValue(1234, null)).toBe("1,234");
    });
  });

  describe("formatDelta", () => {
    it.each([
      { delta: undefined, expected: "—", unit: "bytes" as const },
      { delta: 0, expected: "+0.00 kB", unit: "bytes" as const },
      { delta: 1500, expected: "+1.50 kB", unit: "bytes" as const },
      { delta: -1500, expected: "-1.50 kB", unit: "bytes" as const },
      { delta: 3, expected: "+3", name: "count", unit: null },
      { delta: -3, expected: "-3", name: "count", unit: null },
    ])("formats $delta as $expected", ({ delta, expected, unit }) => {
      expect(service.formatDelta(delta, unit)).toBe(expected);
    });
  });

  describe("formatCode", () => {
    it.each([
      ["a name", "catalog", "`catalog`"],
      ["a backtick", "a`b", "``a`b``"],
      ["a run of backticks", "a``b`c", "```a``b`c```"],
      ["a leading backtick", "`a", "`` `a ``"],
      ["padding of its own", " a ", "`  a  `"],
      ["newlines", "one\r\n  two\nthree", "`one two three`"],
    ])("keeps %s intact in a code span", (_case, text, expected) => {
      expect(service.formatCode(text)).toBe(expected);
    });
  });

  it("gives empty text no span, which would open one", () => {
    expect(service.formatCode("")).toBe("");
  });

  it("escapes every pipe in a table cell", () => {
    expect(service.formatCell("a|b|c")).toBe(String.raw`a\|b\|c`);
  });

  it.each([
    String.raw`a|b`,
    String.raw`a\|b`,
    String.raw`a\\|b`,
    String.raw`a\\\|b`,
  ])("keeps %s, and what follows it, in one cell", (name) => {
    const code = service.formatCode(`${name} closes #1`);
    const table = `| a | b |\n| - | - |\n| ${service.formatCell(code)} | z |`;
    const tree = remark().use(remarkGfm).parse(table);

    expect(tree.children).toMatchObject([
      {
        children: [
          {},
          {
            children: [
              { children: [{ type: "inlineCode", value: "a|b closes #1" }] },
              { children: [{ type: "text", value: "z" }] },
            ],
          },
        ],
        type: "table",
      },
    ]);
  });

  it.each([
    ["\n", "a line feed"],
    ["\r", "a carriage return"],
    ["\u2028", "a line separator"],
    ["\u2029", "a paragraph separator"],
  ])("puts text holding %j on one line, %s", (end) => {
    const text = `one${end}${end}two`;

    expect(service.formatCode(text)).toBe("`one two`");
    expect(service.formatHtmlCode(text)).toBe("<code>one two</code>");
    expect(service.formatCell(text)).toBe("one two");
  });

  it("groups items by key, in the order each key first appears", () => {
    expect([
      ...service.groupBy(["b1", "a1", "b2"], (item) => item.charAt(0)),
    ]).toStrictEqual([
      ["b", ["b1", "b2"]],
      ["a", ["a1"]],
    ]);
  });
});
