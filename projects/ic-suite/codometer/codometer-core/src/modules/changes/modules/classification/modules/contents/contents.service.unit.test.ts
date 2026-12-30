import { symlinkSync, writeFileSync } from "node:fs";
import path from "node:path";

import { beforeAll, describe, expect, it } from "vitest";

import {
  ExecutionService,
  LinksService,
  ScratchService,
  SnapshotsService,
} from "@codebase/processes";
import { createTemporaryDirectory, writeFileTree } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { HclSyntaxService } from "../../../../../syntax/modules/hcl-syntax/hcl-syntax.service";
import { ScriptSyntaxService } from "../../../../../syntax/modules/script-syntax/script-syntax.service";
import { SyntaxService } from "../../../../../syntax/syntax.service";

import { ContentsService } from "./contents.service";

const PROVIDERS = [
  HclSyntaxService,
  ScriptSyntaxService,
  ExecutionService,
  LinksService,
  ScratchService,
  SnapshotsService,
  SyntaxService,
];

const branch = {
  after: { directory: "/after", paths: [] },
  before: { directory: "/before", paths: [] },
  files: [],
  renames: new Map<string, string>(),
  root: "/root",
};

const file = { after: "new.ts", before: "old.ts", edits: 0 };

describe(ContentsService, () => {
  let service: ContentsService;

  /** A file's code, imports and spans as asked. */
  const code = (
    filePath: string,
    imports: "drop" | "keep" | "names" = "keep",
    spans: { end: number; start: number }[] = [],
  ): string | undefined =>
    service.readCode({
      declarations: spans.map((span) => ({
        extent: { kind: "declaration", path: filePath },
        name: "left",
        path: filePath,
        project: "codebase",
        span,
        type: "thing",
      })),
      directory: tree(),
      imports,
      path: filePath,
    });

  /** A folder holding one file of each kind the tests read. */
  function tree(): string {
    const directory = createTemporaryDirectory("codometer-contents");
    writeFileTree(directory, {
      "a.ts": 'import a from "a";\n\n  keep();  \r\nskip();\n',
      "a.yaml": "a:\n  b: 1\n",
      "broken.ts": 'import a from "a";\nclass {\n',
      "imports.ts": [
        'import { b as c, a } from "a";',
        'import d, * as n from "d";',
        'import e = require("e");',
        'import "../e/f";',
        "x();",
      ].join("\n"),
    });
    writeFileSync(path.join(directory, "image.png"), Buffer.from([1, 0, 2]));
    symlinkSync("a.ts", path.join(directory, "link.ts"));

    return directory;
  }

  beforeAll(async () => {
    const { instance } = await buildTestingModule(ContentsService, {
      providers: PROVIDERS,
    });
    service = instance;
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ContentsService, {
      providers: PROVIDERS,
    });

    expect(instance).toBeInstanceOf(ContentsService);
  });

  it("drops blank lines, line ends and declarations, keeping imports", () => {
    expect(code("a.ts", "keep", [{ end: 40, start: 33 }])).toBe(
      'import a from "a";\n  keep();',
    );
  });

  it("drops imports when asked, and from a file it cannot read keeps them", () => {
    expect(code("a.ts", "drop")).toBe("  keep();\nskip();");
    expect(code("a.yaml", "drop")).toBe("a:\n  b: 1");
    expect(code("broken.ts", "drop")).toBe('import a from "a";\nclass {');
  });

  it("reduces imports to the names they bring in", () => {
    expect(code("imports.ts", "names")).toBe(
      ["x();", "a", "c", "d", "e", "n", "runs f"].join("\n"),
    );
  });

  it("compares a binary file whole and a link by where it points", () => {
    expect(code("image.png")).toBe(Buffer.from([1, 0, 2]).toString("base64"));
    expect(code("link.ts")).toBe("link to a.ts");
  });

  it("has no code for what is not there", () => {
    expect(
      service.readCode({
        declarations: [],
        directory: tree(),
        imports: "keep",
        path: undefined,
      }),
    ).toBeUndefined();
    expect(code("gone.ts")).toBeUndefined();
    expect(code(".")).toBeUndefined();
  });

  it("reads a declaration whatever its indentation", () => {
    expect(
      service.readDeclaration(tree(), {
        extent: { kind: "declaration", path: "a.yaml" },
        name: "b",
        path: "a.yaml",
        project: "codebase",
        span: { end: 9, start: 0 },
        type: "key",
      }),
    ).toBe("a:\nb: 1");
  });

  describe("sideOf", () => {
    it.each([
      { directory: "/after", path: "new.ts", side: "after" as const },
      { directory: "/before", path: "old.ts", side: "before" as const },
    ])("reads a file on the $side side", ({ directory, path, side }) => {
      expect(
        service.sideOf({ branch, declarations: [], file, side }),
      ).toStrictEqual({
        declarations: [],
        directory,
        path,
      });
    });
  });
});
