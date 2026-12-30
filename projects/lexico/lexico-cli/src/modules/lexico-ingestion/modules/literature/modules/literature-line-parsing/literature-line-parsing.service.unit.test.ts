import { beforeAll, describe, expect, it } from "vitest";

import { Author, Text } from "@codebase/lexico-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { NumeralsService } from "../../../../../numerals/numerals.service";

import { LiteratureLineParsingService } from "./literature-line-parsing.service";

describe(LiteratureLineParsingService, () => {
  let service: LiteratureLineParsingService;

  beforeAll(async () => {
    const built = await buildTestingModule(LiteratureLineParsingService, {
      providers: [NumeralsService],
    });
    service = built.instance;
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      LiteratureLineParsingService,
      { providers: [NumeralsService] },
    );

    expect(instance).toBeInstanceOf(LiteratureLineParsingService);
  });

  it.each([
    [
      "a numeral, keeping what follows",
      "IV. arma",
      " virumque",
      "4",
      "arma  virumque",
    ],
    [
      "a number, keeping what follows",
      "12) arma",
      " virumque",
      "12",
      ") arma  virumque",
    ],
    ["a numeral alone", "IV", " virumque", "4", " virumque"],
    ["a short heading", "proemium", "  cano", "proemium", "cano"],
    [
      "a long heading, kept as text",
      "a".repeat(40),
      " cano",
      "3",
      `${"a".repeat(40)}  cano`,
    ],
  ])(
    "should read a line's label from %s",
    (_kind, strong, rest, label, data) => {
      const text = Object.assign(new Text(), {
        author: Object.assign(new Author(), { id: "author-id" }),
        id: "text-id",
      });

      expect(
        service.buildLineEntityFromParagraph(
          {
            children: [
              { children: [{ type: "text", value: strong }], type: "strong" },
              { type: "text", value: rest },
            ],
            type: "paragraph",
          },
          7,
          text,
        ),
      ).toStrictEqual({
        author: { id: "author-id" },
        data,
        index: 7,
        label,
        text: { id: "text-id" },
      });
    },
  );
});
