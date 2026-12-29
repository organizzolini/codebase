import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { BlockCommentsService } from "../block-comments/block-comments.service";

import { SqlCommentsService } from "./sql-comments.service";

describe(SqlCommentsService, () => {
  let service: SqlCommentsService;

  beforeAll(async () => {
    const { instance } = await buildTestingModule(SqlCommentsService, {
      providers: [BlockCommentsService],
    });

    service = instance;
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(SqlCommentsService, {
      providers: [BlockCommentsService],
    });

    expect(instance).toBeInstanceOf(SqlCommentsService);
  });

  it("reads a line comment's line, prose, and source", () => {
    expect(service.read("-- a note\nSELECT 1;\n")).toStrictEqual([
      {
        line: 1,
        ownLine: true,
        prose: " a note",
        source: "-- a note",
      },
    ]);
  });

  it("reads a block comment spanning several lines as one token", () => {
    expect(service.read("/* line one\nline two */\nSELECT 1;\n")).toStrictEqual(
      [
        {
          line: 1,
          ownLine: true,
          prose: " line one\nline two ",
          source: "/* line one\nline two */",
        },
      ],
    );
  });

  it("never measures a `--` found inside a block comment twice", () => {
    const tokens = service.read("/* see -- below */\nSELECT 1;\n");

    expect(tokens).toHaveLength(1);
    expect(tokens[0]?.source).toBe("/* see -- below */");
  });

  it("reads a comment in the order it appears when both syntaxes are used", () => {
    const tokens = service.read("/* block */\n-- line\nSELECT 1;\n");

    expect(tokens.map((token) => token.line)).toStrictEqual([1, 2]);
  });
});
