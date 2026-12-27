import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { BlockCommentsService } from "./block-comments.service";

describe(BlockCommentsService, () => {
  const linePatterns = [/#[^\n]*/g, /--[^\n]*/g];

  let service: BlockCommentsService;

  beforeAll(async () => {
    const { instance } = await buildTestingModule(BlockCommentsService);

    service = instance;
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(BlockCommentsService);

    expect(instance).toBeInstanceOf(BlockCommentsService);
  });

  it("strips the marker from every line pattern's prose", () => {
    expect(service.read("# hash\n-- dash\n", linePatterns)).toStrictEqual([
      { line: 1, ownLine: true, prose: " hash", source: "# hash" },
      { line: 2, ownLine: true, prose: " dash", source: "-- dash" },
    ]);
  });

  it("strips only the marker that opens a line comment", () => {
    const [token] = service.read("## two # marks\n", linePatterns);

    expect(token?.prose).toBe("# two # marks");
  });

  it("reads two block comments on one line as two tokens", () => {
    expect(service.read("/* a */ /* b */\n", linePatterns)).toStrictEqual([
      { line: 1, ownLine: true, prose: " a ", source: "/* a */" },
      { line: 1, ownLine: false, prose: " b ", source: "/* b */" },
    ]);
  });

  it("marks a comment following code as not starting its own line", () => {
    const [token] = service.read("code # trailing\n", linePatterns);

    expect(token?.ownLine).toBe(false);
  });

  it("marks an indented comment as starting its own line", () => {
    const [token] = service.read("  # indented\n", linePatterns);

    expect(token?.ownLine).toBe(true);
  });

  it("drops a line marker found inside a block comment", () => {
    const tokens = service.read("/* see # and -- */\n", linePatterns);

    expect(tokens.map((token) => token.source)).toStrictEqual([
      "/* see # and -- */",
    ]);
  });

  it("reads only block comments when given no line pattern", () => {
    const tokens = service.read("# hash\n/* block */\n", []);

    expect(tokens.map((token) => token.source)).toStrictEqual(["/* block */"]);
  });

  it("finds nothing in a file with no comments", () => {
    expect(service.read("code\n", linePatterns)).toStrictEqual([]);
  });

  it("ignores an unclosed block comment rather than reading to end of file", () => {
    expect(service.read("/* never closed\ncode\n", linePatterns)).toStrictEqual(
      [],
    );
  });
});
