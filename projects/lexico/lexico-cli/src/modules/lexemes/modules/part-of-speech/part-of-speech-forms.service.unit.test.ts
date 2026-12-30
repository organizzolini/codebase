import * as cheerio from "cheerio";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { Lexeme } from "@codebase/lexico-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { loadCheerioElement } from "../../../../../testing/mocks";

import { PartOfSpeechFormsService } from "./part-of-speech-forms.service";

import type { CheerioAPI } from "cheerio";
import type { AnyNode } from "domhandler";

/** One cell's words and where the table's headings place them. */
interface PlacedForm {
  identifiers: string[];
  word: string[];
}

/** The parser's private steps, which these tests take one at a time. */
interface PrivateSteps {
  collectTableIdentifiers: (
    index: number,
    index_: number,
    table_: string[][],
  ) => Set<string>;
  findGenericIdentifiers: (args: {
    index: number;
    index_: number;
    lexeme: Lexeme;
    table_: string[][];
  }) => string[][];
  findVerbIdentifiers: (
    index: number,
    index_: number,
    table_: string[][],
  ) => string[];
  parseFormTable: ($: CheerioAPI, elt: AnyNode) => null | string[][];
  parseVerbWordCell: (cell: string, number: string, person: string) => string[];
  processVerbFormRow: (args: {
    cell: string;
    disorganizedForms: PlacedForm[];
    index: number;
    index_: number;
    table: string[][];
  }) => void;
  resolveVerbSumEntry: (
    cleaned: string,
    number: string,
    person: string,
  ) => string[];
  scanTableAxis: ScanHeadings;
  scanVerbHeader: ScanHeadings;
  sortIdentifiers: (
    inflection: PlacedForm,
    object: Record<string, unknown>,
  ) => Record<string, unknown>;
}

/** Reads the headings above or beside a cell. */
type ScanHeadings = (
  startIndex: number,
  getCell: (index: number) => string,
) => { finalIndex: number; identifiers: Set<string> };

describe(PartOfSpeechFormsService, () => {
  let service: PartOfSpeechFormsService;

  const privates = (): PrivateSteps => service as unknown as PrivateSteps;

  // Re-resolved per test: the parser accumulates state across a parse, so a
  // shared instance would let one case's forms leak into the next.
  beforeEach(async () => {
    ({ instance: service } = await buildTestingModule(
      PartOfSpeechFormsService,
    ));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(PartOfSpeechFormsService);

    expect(instance).toBeInstanceOf(PartOfSpeechFormsService);
  });

  describe("parseGenericForms", () => {
    it("returns null when no form table exists", () => {
      const { $, element } = loadCheerioElement(
        '<p id="entry">word</p>',
        "#entry",
      );

      const forms = service.parseGenericForms({
        $,
        elt: element,
        lexeme: Object.assign(new Lexeme(), { partOfSpeech: "noun" }),
      });

      expect(forms).toBeNull();
    });

    it("builds nested identifier structure for adjective forms", () => {
      vi.spyOn(privates(), "parseFormTable").mockReturnValue([
        ["Singular", "Plural"],
        ["Nominative", '<span class="Latn" lang="la">bonus</span>'],
        ["Accusative", '<span class="Latn" lang="la">bonum</span>'],
      ]);

      const { $, element } = loadCheerioElement("<p />", "p");

      const forms = service.parseGenericForms({
        $,
        elt: element,
        lexeme: Object.assign(new Lexeme(), { partOfSpeech: "adjective" }),
      });

      expect(forms).toStrictEqual({
        neuter: {
          accusative: { plural: ["bonum"] },
          nominative: { plural: ["bonus"] },
        },
      });
    });

    it.each(["pronoun", "determiner"] as const)(
      "orders the gender, case and number of a gendered %s table as an adjective's",
      (partOfSpeech) => {
        vi.spyOn(privates(), "parseFormTable").mockReturnValue([
          ["", "singular", "plural"],
          ["", "masculine", "masculine"],
          [
            "nominative",
            '<span class="Latn" lang="la">hic</span>',
            '<span class="Latn" lang="la">hi</span>',
          ],
        ]);
        const { $, element } = loadCheerioElement("<p />", "p");

        const forms = service.parseGenericForms({
          $,
          elt: element,
          lexeme: Object.assign(new Lexeme(), { partOfSpeech }),
        });

        expect(forms).toStrictEqual({
          masculine: { nominative: { plural: ["hi"], singular: ["hic"] } },
        });
      },
    );

    it.each([
      "adjective",
      "participle",
      "numeral",
      "pronoun",
      "determiner",
    ] as const)(
      "gives a %s column shared by two genders to both",
      (partOfSpeech) => {
        const cell = (word: string): string =>
          `<td><span class="Latn">${word}</span></td>`;
        const { $, element } = loadCheerioElement(
          `<p id="entry">omnis</p><div><table><tr><th></th><th colspan="2">Singular</th><th colspan="2">Plural</th></tr><tr><th></th><th>Masc./Fem.</th><th>Neuter</th><th>Masc./Fem.</th><th>Neuter</th></tr><tr><th>Accusative</th>${cell("omnem")}${cell("omne")}${cell("omnēs, omnīs")}${cell("omnia")}</tr></table></div>`,
          "#entry",
        );

        const forms = service.parseGenericForms({
          $,
          elt: element,
          lexeme: Object.assign(new Lexeme(), { partOfSpeech }),
        });

        const shared = {
          accusative: { plural: ["omnēs", "omnīs"], singular: ["omnem"] },
        };

        expect(forms).toStrictEqual({
          feminine: shared,
          masculine: shared,
          neuter: { accusative: { plural: ["omnia"], singular: ["omne"] } },
        });
      },
    );

    it("skips non-latin content cells", () => {
      vi.spyOn(privates(), "parseFormTable").mockReturnValue([
        ["Singular", "Plural"],
        ["Nominative", '<span class="Latn" lang="la">123</span>'],
      ]);

      const forms = service.parseGenericForms({
        $: cheerio.load("<p />"),
        elt: cheerio.load("<p />")("p").get(0) as AnyNode,
        lexeme: Object.assign(new Lexeme(), { partOfSpeech: "noun" }),
      });

      expect(forms).toStrictEqual({});
    });

    it("handles sparse generic form tables without row entries", () => {
      const sparseTable: string[][] = [];
      sparseTable[1] = [
        "Nominative",
        '<span class="Latn" lang="la">bonus</span>',
      ];

      vi.spyOn(privates(), "parseFormTable").mockReturnValue(sparseTable);

      const forms = service.parseGenericForms({
        $: cheerio.load("<p />"),
        elt: cheerio.load("<p />")("p").get(0) as AnyNode,
        lexeme: Object.assign(new Lexeme(), { partOfSpeech: "noun" }),
      });

      expect(forms).toStrictEqual({
        nominative: ["bonus"],
      });
    });
  });

  describe("choosing the table of an entry", () => {
    const heading = (text: string): string =>
      `<div class="mw-heading"><h3>${text}</h3></div>`;
    const headword = (id: string): string =>
      `<p id="${id}"><strong class="Latn headword">amō</strong></p>`;
    const cell = (word: string): string =>
      `<td><span class="Latn">${word}</span></td>`;
    const conjugation = `<div><table><tr><th></th><th></th><th>singular</th></tr><tr><th></th><th></th><th>first</th></tr><tr><th>active</th><th>present</th>${cell("amō")}</tr><tr><th>indicative</th><th></th><th></th></tr></table></div>`;
    const declension = `<div><table class="inflection-table"><tr><th></th><th>Singular</th></tr><tr><th>Nominative</th>${cell("amō")}</tr><tr><th>Genitive</th>${cell("amōris")}</tr></table></div>`;
    const labels = `<div><table class="inflection-table"><tr><td><span class="Latn">oculus</span></td></tr></table></div>`;
    const parseTable = (html: string, id: string): null | string[][] => {
      const { $, element } = loadCheerioElement(html, `#${id}`);
      return privates().parseFormTable($, element);
    };

    it("keeps a verb's own table when a noun of the same spelling follows", () => {
      const html = `${heading("Verb")}${headword("verb")}${heading("Conjugation")}${conjugation}${heading("Noun")}${headword("noun")}${heading("Declension")}${declension}`;

      expect(JSON.stringify(parseTable(html, "verb"))).toContain("indicative");
      expect(JSON.stringify(parseTable(html, "noun"))).toContain("amōris");
    });

    it("gives an entry without a table none of the next entry's", () => {
      const html = `${heading("Verb")}${headword("verb")}${heading("Noun")}${headword("noun")}${declension}`;

      expect(parseTable(html, "verb")).toBeNull();
    });

    it("shares a table between headwords of one section", () => {
      const html = `${heading("Noun")}${headword("first")}${headword("second")}${heading("Declension")}${declension}`;

      expect(parseTable(html, "first")).toStrictEqual(
        parseTable(html, "second"),
      );
      expect(parseTable(html, "first")).not.toBeNull();
    });

    it("skips tables without grammatical headings, whatever their class", () => {
      const html = `${headword("verb")}${labels}${conjugation}${labels}`;

      expect(JSON.stringify(parseTable(html, "verb"))).toContain("indicative");
    });
  });

  describe("parseVerbForms", () => {
    it("returns null when no form table exists", () => {
      const $ = cheerio.load('<p id="entry">verb entry</p>');
      const entryNode = $("#entry").get(0);

      expect(entryNode).toBeDefined();

      const forms = service.parseVerbForms({
        $,
        elt: entryNode as AnyNode,
      });

      expect(forms).toBeNull();
    });

    it("sorts processed verb inflections into nested objects", () => {
      vi.spyOn(privates(), "parseFormTable").mockReturnValue([
        ["ignore", "target-one"],
        ["ignore", "target-two"],
      ]);

      vi.spyOn(privates(), "processVerbFormRow").mockImplementation(
        ({ cell, disorganizedForms }) => {
          if (cell === "target-one") {
            disorganizedForms.push({
              identifiers: ["present", "indicative"],
              word: ["present-form"],
            });
          }
          if (cell === "target-two") {
            disorganizedForms.push({
              identifiers: ["future", "indicative"],
              word: ["future-form"],
            });
          }
        },
      );

      const forms = service.parseVerbForms({
        $: cheerio.load("<p />"),
        elt: cheerio.load("<p />")("p").get(0) as AnyNode,
      });

      expect(forms).toStrictEqual({
        indicative: {
          future: ["future-form"],
          present: ["present-form"],
        },
      });
    });

    it("handles sparse verb form tables without row entries", () => {
      const sparseTable: string[][] = [];
      sparseTable[1] = ["", '<span class="Latn" lang="la">amo</span>'];

      vi.spyOn(privates(), "parseFormTable").mockReturnValue(sparseTable);

      const forms = service.parseVerbForms({
        $: cheerio.load("<p />"),
        elt: cheerio.load("<p />")("p").get(0) as AnyNode,
      });

      expect(forms).toStrictEqual({});
    });
  });

  describe("resolveVerbSumEntry", () => {
    it("expands known sum/esse/fui lookup entries", () => {
      const words = privates().resolveVerbSumEntry(
        "sample indicative active present",
        "singular",
        "first",
      );

      expect(words).toStrictEqual(["sample sum"]);
    });

    it("returns original input when lookup does not exist", () => {
      const words = privates().resolveVerbSumEntry(
        "sample unknown voice tense",
        "singular",
        "first",
      );

      expect(words).toStrictEqual(["sample unknown voice tense"]);
    });
  });

  describe("private helpers", () => {
    it("parses verb word cell variants", () => {
      expect(
        privates().parseVerbWordCell("amo, amas", "singular", "first"),
      ).toStrictEqual(["amo", "amas"]);

      expect(
        privates().parseVerbWordCell("sample +", "singular", "first"),
      ).toStrictEqual(expect.arrayContaining([expect.any(String)]));

      expect(
        privates().parseVerbWordCell("amo", "plural", "first"),
      ).toStrictEqual(["amo"]);
    });

    it("finds generic identifiers for adjective and noun", () => {
      const table = [
        ["", "singular", "plural"],
        ["nominative", '<span class="Latn">bonus</span>', ""],
        ["accusative", '<span class="Latn">bonum</span>', ""],
      ];

      const adjectiveIdentifiers = privates().findGenericIdentifiers({
        index: 1,
        index_: 1,
        lexeme: Object.assign(new Lexeme(), { partOfSpeech: "adjective" }),
        table_: table,
      });
      const nounIdentifiers = privates().findGenericIdentifiers({
        index: 1,
        index_: 1,
        lexeme: Object.assign(new Lexeme(), { partOfSpeech: "noun" }),
        table_: table,
      });

      expect(adjectiveIdentifiers).toStrictEqual([
        ["singular", "nominative", "neuter"],
      ]);
      expect(nounIdentifiers).toHaveLength(1);
    });

    it("uses empty defaults for missing adjective number and case identifiers", () => {
      vi.spyOn(privates(), "collectTableIdentifiers").mockReturnValue(
        new Set(["masculine"]),
      );

      const identifiers = privates().findGenericIdentifiers({
        index: 0,
        index_: 0,
        lexeme: Object.assign(new Lexeme(), { partOfSpeech: "adjective" }),
        table_: [[""]],
      });

      expect(identifiers).toStrictEqual([["masculine"]]);
    });

    it.each([
      [
        ["indicative", "future perfect"],
        ["first", "indicative", "futurePerfect"],
      ],
      [
        ["verbal nouns", "non-finite forms"],
        ["first", "verbalNoun", "nonFinite"],
      ],
    ])("names the verb headings %j", ([corner = "", row = ""], expected) => {
      const identifiers = privates().findVerbIdentifiers(1, 1, [
        [corner, "first"],
        [row, '<span class="Latn">x</span>'],
      ]);

      expect(identifiers.toSorted()).toStrictEqual(expected.toSorted());
    });

    it("finds verb identifiers when row lookup falls back to empty cells", () => {
      expect(
        privates().findVerbIdentifiers(1, 0, [["indicative", "present"]]),
      ).toStrictEqual(["indicative"]);
    });

    it.each([
      ["a word", '<span class="Latn">amo</span>', [["amo"]]],
      ["a form of sum", "sum + esse", [["sum + esse"]]],
      ["plain text", "plain text", []],
      ["a number", '<span class="Latn">123</span>', []],
    ])("reads a verb cell holding %s", (_kind, cell, words) => {
      const disorganizedForms: PlacedForm[] = [];

      privates().processVerbFormRow({
        cell,
        disorganizedForms,
        index: 1,
        index_: 1,
        table: [
          ["", "indicative"],
          ["first", cell],
        ],
      });

      expect(disorganizedForms.map(({ word }) => word)).toStrictEqual(words);
    });

    it("scans table axis and verb headers", () => {
      const axis = privates().scanTableAxis(2, (index) => {
        const values = ["", "nominative", '<span class="Latn">amo</span>'];
        return values[index] ?? "";
      });

      const header = privates().scanVerbHeader(1, (index) => {
        const values = ["indicative", '<span class="Latn">amo</span>'];
        return values[index] ?? "";
      });

      expect(axis.identifiers.size).toBeGreaterThanOrEqual(1);
      expect(header.identifiers.has("indicative")).toBe(true);
    });

    it("includes previous verb header cell when start cell is not a form cell", () => {
      const header = privates().scanVerbHeader(1, (index) => {
        const values = ["indicative", "present"];
        return values[index] ?? "";
      });

      expect(header.identifiers.has("present")).toBe(true);
      expect(header.identifiers.has("indicative")).toBe(true);
    });

    it("returns only current verb header cell when scanning from index zero", () => {
      const header = privates().scanVerbHeader(0, (index) => {
        const values = ["indicative"];
        return values[index] ?? "";
      });

      expect(header.finalIndex).toBe(0);
      expect(header.identifiers).toStrictEqual(new Set(["indicative"]));
    });

    it("sorts identifiers into nested object", () => {
      const sorted = privates().sortIdentifiers(
        {
          identifiers: ["indicative", "present"],
          word: ["amo"],
        },
        {},
      );

      expect(sorted).toStrictEqual({
        present: {
          indicative: ["amo"],
        },
      });
    });

    it("returns object unchanged when sortIdentifiers receives no identifiers", () => {
      const base = { keep: "value" };
      const sorted = privates().sortIdentifiers(
        {
          identifiers: [],
          word: ["amo"],
        },
        base,
      );

      expect(sorted).toBe(base);
      expect(sorted).toStrictEqual({ keep: "value" });
    });

    it("replaces non-record intermediate values while sorting identifiers", () => {
      const sorted = privates().sortIdentifiers(
        {
          identifiers: ["indicative", "present"],
          word: ["amo"],
        },
        { present: "invalid-branch" },
      );

      expect(sorted).toStrictEqual({
        present: {
          indicative: ["amo"],
        },
      });
    });

    it.each([
      [
        "a nearby table, keeping the markup of a cell with a word",
        '<tr><th></th><th>Singular</th></tr><tr><th>Nominative</th><td><span class="Latn">bonus</span></td></tr>',
        [
          ["", "Singular"],
          ["Nominative", '<span class="Latn">bonus</span>'],
        ],
      ],
      ["no table from an empty one", "", null],
      [
        "a sparse table, filling its cells with empty text",
        "<tr><th>Nominative</th><th>B</th></tr><tr><td>x</td></tr>",
        [
          ["Nominative", "B"],
          ["x", ""],
        ],
      ],
    ])("reads %s", (_kind, rows, expected) => {
      const { $, element } = loadCheerioElement(
        `<p id="entry">entry</p><div><table>${rows}</table></div>`,
        "#entry",
      );

      expect(privates().parseFormTable($, element)).toStrictEqual(expected);
    });

    it("collects table identifiers when row lookup falls back to empty strings", () => {
      const identifiers = privates().collectTableIdentifiers(1, 0, [
        ["nominative", "plural"],
      ]);

      expect([...identifiers]).toStrictEqual(
        expect.arrayContaining(["nominative"]),
      );
    });
  });
});
