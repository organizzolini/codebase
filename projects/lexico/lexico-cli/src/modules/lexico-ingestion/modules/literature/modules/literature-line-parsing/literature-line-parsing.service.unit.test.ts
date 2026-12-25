import { createMock } from "@golevelup/ts-vitest";
import { beforeAll, describe, expect, it } from "vitest";

import { Author, Text } from "@codebase/lexico-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { NumeralsService } from "../../../../../numerals/numerals.service";

import { LiteratureLineParsingService } from "./literature-line-parsing.service";

const fixedDate = new Date("2026-01-01T00:00:00.000Z");

function createAuthorFixture(overrides: Partial<Author> = {}): Author {
  const author = new Author();
  author.createdAt = fixedDate;
  author.id = "author-id";
  author.name = "Vergil";
  author.slug = "vergil";
  author.texts = [];
  author.updatedAt = fixedDate;
  Object.assign(author, overrides);
  return author;
}

function createTextFixture(overrides: Partial<Text> = {}): Text {
  const author = overrides.author ?? createAuthorFixture();

  const text = new Text();
  text.author = author;
  text.childTexts = [];
  text.createdAt = fixedDate;
  text.id = "text-id";
  text.lines = [];
  text.slug = "vergil/aeneid";
  text.title = "Aeneid";
  text.type = "text";
  text.updatedAt = fixedDate;
  Object.assign(text, overrides);
  return text;
}

describe(LiteratureLineParsingService, () => {
  let service: LiteratureLineParsingService;
  const numeralsService = createMock<NumeralsService>();

  const providers = [{ provide: NumeralsService, useValue: numeralsService }];

  beforeAll(async () => {
    const built = await buildTestingModule(LiteratureLineParsingService, {
      providers,
    });
    service = built.instance;
    numeralsService.toDecimal.mockReturnValue(4);
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      LiteratureLineParsingService,
      { providers },
    );

    expect(instance).toBeInstanceOf(LiteratureLineParsingService);
  });

  it("should parse labels from strong nodes", () => {
    const parseLabelFromStrongNode = (
      service as unknown as {
        parseLabelFromStrongNode: (
          strongNode: {
            children: { type: string; value: string }[];
            type: string;
          },
          lineNodes: { children?: unknown[]; type: string; value?: string }[],
        ) => {
          label: string;
          lineNodes: { children?: unknown[]; type: string; value?: string }[];
        };
      }
    ).parseLabelFromStrongNode.bind(service);

    const standard = parseLabelFromStrongNode(
      {
        children: [{ type: "text", value: "IV. arma" }],
        type: "strong",
      },
      [
        {
          children: [{ type: "text", value: "IV. arma" }],
          type: "strong",
        },
        { type: "text", value: " virumque" },
      ],
    );

    const nonStandard = parseLabelFromStrongNode(
      {
        children: [{ type: "text", value: "proemium" }],
        type: "strong",
      },
      [
        {
          children: [{ type: "text", value: "proemium" }],
          type: "strong",
        },
        { type: "text", value: "  cano" },
      ],
    );

    expect(standard.label).toBe("4");
    expect(nonStandard.label).toBe("proemium");
    expect(nonStandard.lineNodes[0]).toStrictEqual({
      type: "text",
      value: "cano",
    });
  });

  it("should keep oversized non-standard label as line content", () => {
    const parseLabelFromStrongNode = (
      service as unknown as {
        parseLabelFromStrongNode: (
          strongNode: {
            children: { type: string; value: string }[];
            type: string;
          },
          lineNodes: { children?: unknown[]; type: string; value?: string }[],
        ) => {
          label: string;
          lineNodes: { children?: unknown[]; type: string; value?: string }[];
        };
      }
    ).parseLabelFromStrongNode.bind(service);

    const longLabel = "a".repeat(40);
    const parsed = parseLabelFromStrongNode(
      {
        children: [{ type: "text", value: longLabel }],
        type: "strong",
      },
      [
        {
          children: [{ type: "text", value: longLabel }],
          type: "strong",
        },
        { type: "text", value: " tail" },
      ],
    );

    expect(parsed.label).toBe("3");
    expect(parsed.lineNodes[0]).toStrictEqual({
      type: "text",
      value: `${longLabel} `,
    });
  });

  it("should preserve standard label remainder as text", () => {
    const parseLabelFromStrongNode = (
      service as unknown as {
        parseLabelFromStrongNode: (
          strongNode: {
            children: { type: string; value: string }[];
            type: string;
          },
          lineNodes: { children?: unknown[]; type: string; value?: string }[],
        ) => {
          label: string;
          lineNodes: { children?: unknown[]; type: string; value?: string }[];
        };
      }
    ).parseLabelFromStrongNode.bind(service);

    const parsed = parseLabelFromStrongNode(
      {
        children: [{ type: "text", value: "12) remainder" }],
        type: "strong",
      },
      [
        {
          children: [{ type: "text", value: "12) remainder" }],
          type: "strong",
        },
        { type: "text", value: " content" },
      ],
    );

    expect(parsed.label).toBe("12");
    expect(parsed.lineNodes[0]).toStrictEqual({
      type: "text",
      value: ") remainder ",
    });
  });

  it("should parse non-standard roman numeral label", () => {
    const parseLabelFromStrongNode = (
      service as unknown as {
        parseLabelFromStrongNode: (
          strongNode: {
            children: { type: string; value: string }[];
            type: string;
          },
          lineNodes: { children?: unknown[]; type: string; value?: string }[],
        ) => {
          label: string;
          lineNodes: { children?: unknown[]; type: string; value?: string }[];
        };
      }
    ).parseLabelFromStrongNode.bind(service);

    const parsed = parseLabelFromStrongNode(
      {
        children: [{ type: "text", value: "IV" }],
        type: "strong",
      },
      [
        {
          children: [{ type: "text", value: "IV" }],
          type: "strong",
        },
        { type: "text", value: " next" },
      ],
    );

    expect(parsed.label).toBe("4");
    expect(parsed.lineNodes[0]).toStrictEqual({ type: "text", value: " next" });
  });

  it("should parse roman numeral through parseNonStandardLabel", () => {
    const parseNonStandardLabel = (
      service as unknown as {
        parseNonStandardLabel: (
          rawLabel: string,
          lineNodes: { type: string; value?: string }[],
        ) => {
          label: string;
          lineNodes: { type: string; value?: string }[];
        };
      }
    ).parseNonStandardLabel.bind(service);

    const parsed = parseNonStandardLabel("X", [
      { type: "text", value: "X" },
      { type: "text", value: " next" },
    ]);

    expect(parsed.label).toBe("4");
  });

  it("should fallback to empty label when parseStandardLabel receives missing capture", () => {
    const parseStandardLabel = (
      service as unknown as {
        parseStandardLabel: (
          labelMatch: RegExpExecArray,
          lineNodes: { type: string; value?: string }[],
        ) => {
          label: string;
          lineNodes: { type: string; value?: string }[];
        };
      }
    ).parseStandardLabel.bind(service);

    const missingCaptureMatch = [
      "",
      undefined,
      "tail",
    ] as unknown as RegExpExecArray;
    const parsed = parseStandardLabel(missingCaptureMatch, [
      { type: "text", value: "head" },
      { type: "text", value: "content" },
    ]);

    expect(parsed.label).toBe("");
    expect(parsed.lineNodes[0]).toStrictEqual({ type: "text", value: "tail " });
  });

  it("should preserve nodes when next parsed node is not text", () => {
    const parseLabelFromStrongNode = (
      service as unknown as {
        parseLabelFromStrongNode: (
          strongNode: {
            children: { type: string; value: string }[];
            type: string;
          },
          lineNodes: { children?: unknown[]; type: string; value?: string }[],
        ) => {
          label: string;
          lineNodes: { children?: unknown[]; type: string; value?: string }[];
        };
      }
    ).parseLabelFromStrongNode.bind(service);

    const parsed = parseLabelFromStrongNode(
      {
        children: [{ type: "text", value: "proemium" }],
        type: "strong",
      },
      [
        {
          children: [{ type: "text", value: "proemium" }],
          type: "strong",
        },
        {
          children: [{ type: "text", value: "not-text-node" }],
          type: "strong",
        },
      ],
    );

    expect(parsed.label).toBe("proemium");
    expect(parsed.lineNodes[0]).toStrictEqual({
      children: [{ type: "text", value: "not-text-node" }],
      type: "strong",
    });
  });

  it("should build line entity from paragraph nodes", () => {
    const buildLineEntityFromParagraph = (
      service as unknown as {
        buildLineEntityFromParagraph: (
          paragraph: {
            children: { children?: unknown[]; type: string; value?: string }[];
            type: string;
          },
          index: number,
          text: Text,
        ) => { data: string; index: number; label: string; text: Text };
      }
    ).buildLineEntityFromParagraph.bind(service);

    const text = createTextFixture({
      author: createAuthorFixture({ slug: "vergil" }),
      id: "text-id",
      slug: "vergil/aeneid",
      title: "Aeneid",
    });

    const line = buildLineEntityFromParagraph(
      {
        children: [
          {
            children: [{ type: "text", value: "I. arma" }],
            type: "strong",
          },
          { type: "text", value: " virumque cano" },
        ],
        type: "paragraph",
      },
      0,
      text,
    );

    expect(line.label).toBe("4");
    expect(line.data).toContain("arma");
    expect(line.data).toContain("virumque cano");
    expect(line.index).toBe(0);
  });
});
