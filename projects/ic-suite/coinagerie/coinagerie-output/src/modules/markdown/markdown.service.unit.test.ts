import { MalformedGlossaryError } from "@coinagerie/interface";
import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { MarkdownService } from "./markdown.service";

import type { Glossary } from "@coinagerie/interface";

const START = "<!-- coinagerie:start -->";
const END = "<!-- coinagerie:end -->";

describe(MarkdownService, () => {
  let service: MarkdownService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(MarkdownService));
  });

  /** A file holding exactly the given lines, each ended by a newline. */
  function file(...lines: string[]): string {
    return `${lines.join("\n")}\n`;
  }

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(MarkdownService);

    expect(instance).toBeInstanceOf(MarkdownService);
  });

  describe("render", () => {
    it("renders sorted bullets between the anchors under the heading", () => {
      // Listed out of order on purpose: rendering sorts.
      const unsorted: [string, string][] = [
        ["gate", ""],
        ["aspect", "An angle between two bodies."],
      ];

      expect(service.render({ glossary: new Map(unsorted) })).toBe(
        [
          START,
          "",
          "## 🪙 Coinagerie",
          "",
          "- **aspect**: An angle between two bodies.",
          "- **gate**:",
          "",
          END,
        ].join("\n"),
      );
    });

    it("renders the description under the heading", () => {
      expect(
        service.render({
          description: "Words this project uses.",
          glossary: new Map([["gate", ""]]),
        }),
      ).toBe(
        [
          START,
          "",
          "## 🪙 Coinagerie",
          "",
          "Words this project uses.",
          "",
          "- **gate**:",
          "",
          END,
        ].join("\n"),
      );
    });

    it("renders an empty glossary as a heading alone", () => {
      expect(service.render({ glossary: new Map() })).toBe(
        [START, "", "## 🪙 Coinagerie", "", END].join("\n"),
      );
    });
  });

  describe("parse", () => {
    it.each<[string, Glossary]>([
      ["an empty glossary", new Map()],
      [
        "undefined words",
        new Map([
          ["alpha", ""],
          ["beta", ""],
        ]),
      ],
      [
        "one-line definitions",
        new Map([
          ["alpha", "The first."],
          ["beta", "The second, with **bold** and `code`: colons too."],
        ]),
      ],
      [
        "a definition continued on indented lines",
        new Map([
          ["alpha", "The first line.\n  The second line.\n  - a nested item"],
        ]),
      ],
      [
        "a definition with a blank line between its paragraphs",
        new Map([["alpha", "First paragraph.\n\n  Second paragraph."]]),
      ],
      [
        "a definition that starts on the line below its word",
        new Map([["alpha", "\n  Written below the word."]]),
      ],
    ])("reads back %s exactly as rendered", (_case, glossary) => {
      const content = file("# Readme", "", service.render({ glossary }));

      expect(service.parse(content, "/repo/README.md")).toStrictEqual(glossary);
    });

    it("reads a block whose description was written by hand", () => {
      const content = file(
        START,
        "## 🪙 Coinagerie",
        "Any prose may sit above the first bullet.",
        "",
        "- **gate**: A check.",
        END,
      );

      expect(service.parse(content, "/repo/README.md")).toStrictEqual(
        new Map([["gate", "A check."]]),
      );
    });

    it("reads a file written with CRLF line endings", () => {
      expect(
        service.parse(
          `${START}\r\n- **gate**: A check.\r\n  More.\r\n${END}\r\n`,
          "/repo/README.md",
        ),
      ).toStrictEqual(new Map([["gate", "A check.\n  More."]]));
    });

    it("finds no glossary in a file without anchors", () => {
      expect(
        service.parse(file("# Readme", "- **gate**: x"), "/repo/README.md"),
      ).toBeUndefined();
    });

    it.each([
      [
        "a line that is neither a bullet nor a continuation",
        file(START, "- **gate**: A check.", "stray text", END),
        "/repo/README.md:3",
      ],
      [
        "a duplicated word",
        file(START, "- **gate**:", "- **gate**: again", END),
        "/repo/README.md:3",
      ],
      [
        "a bullet that is not a word bullet",
        file(START, "- gate: A check.", END),
        "/repo/README.md:2",
      ],
      [
        "a bullet whose colon runs into its definition",
        file(START, "- **gate**:A check.", END),
        "/repo/README.md:2",
      ],
      [
        "a start anchor with no end",
        file(START, "- **gate**:"),
        "/repo/README.md:1",
      ],
      [
        "an end anchor with no start",
        file("- **gate**:", END),
        "/repo/README.md:2",
      ],
      [
        "a second start anchor",
        file(START, END, START, END),
        "/repo/README.md:3",
      ],
      ["a second end anchor", file(START, END, END), "/repo/README.md:3"],
      ["an end anchor above its start", file(END, START), "/repo/README.md:1"],
    ])("refuses %s, naming the line", (_case, content, location) => {
      expect(() => service.parse(content, "/repo/README.md")).toThrow(
        MalformedGlossaryError,
      );
      expect(() => service.parse(content, "/repo/README.md")).toThrow(location);
    });
  });

  describe("splice", () => {
    const block = [START, "new", END].join("\n");

    it("replaces the block between the anchors and keeps everything around it", () => {
      expect(
        service.splice(file("# Before", START, "old", END, "After"), block),
      ).toBe(file("# Before", START, "new", END, "After"));
    });

    it("appends the block, after a blank line, to a file without anchors", () => {
      expect(service.splice(file("# Readme"), block)).toBe(
        file("# Readme", "", START, "new", END),
      );
    });

    it("appends to a file whose last line has no newline", () => {
      expect(service.splice("# Readme", block)).toBe(
        file("# Readme", "", START, "new", END),
      );
    });

    it.each([undefined, ""])("writes the block alone into %j", (content) => {
      expect(service.splice(content, block)).toBe(file(START, "new", END));
    });

    it("keeps a CRLF file's line endings, whether replacing or appending", () => {
      expect(
        service.splice(`# Before\r\n${START}\r\nold\r\n${END}\r\n`, block),
      ).toBe(`# Before\r\n${START}\r\nnew\r\n${END}\r\n`);
      expect(service.splice("# Readme\r\n", block)).toBe(
        `# Readme\r\n\r\n${START}\r\nnew\r\n${END}\r\n`,
      );
    });
  });

  describe("write", () => {
    const destination = {
      description: undefined,
      path: "/repo/README.md",
      type: "markdown" as const,
    };
    const handWritten = file(
      START,
      "",
      "## 🪙 Coinagerie",
      "",
      "Prose a person wrote.",
      "",
      "- **gate**:",
      "",
      END,
    );

    it("keeps the prose above the first bullet when no description is configured", () => {
      expect(
        service.write({
          content: handWritten,
          destination,
          glossary: new Map([["gate", ""]]),
        }),
      ).toBe(handWritten);
    });

    it("replaces that prose with a configured description", () => {
      expect(
        service.write({
          content: handWritten,
          destination: { ...destination, description: "Configured." },
          glossary: new Map([["gate", ""]]),
        }),
      ).toContain("\nConfigured.\n\n- **gate**:");
    });

    it("keeps the prose when the destination can carry no description", () => {
      expect(
        service.write({
          content: handWritten,
          destination: { path: "/repo/glossary.json", type: "json" },
          glossary: new Map([["gate", ""]]),
        }),
      ).toBe(handWritten);
    });

    it("writes a new file with no description at all", () => {
      expect(
        service.write({
          content: undefined,
          destination,
          glossary: new Map([["gate", ""]]),
        }),
      ).toBe(file(START, "", "## 🪙 Coinagerie", "", "- **gate**:", "", END));
    });
  });
});
