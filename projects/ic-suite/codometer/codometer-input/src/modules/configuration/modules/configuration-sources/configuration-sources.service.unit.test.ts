import { symlinkSync } from "node:fs";
import path from "node:path";

import { beforeAll, describe, expect, it } from "vitest";

import { createTemporaryDirectory, writeFileTree } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { ConfigurationSourcesService } from "./configuration-sources.service";

describe(ConfigurationSourcesService, () => {
  let service: ConfigurationSourcesService;

  /** The sources of `app/a.config.ts` among these files, from their folder. */
  function listSources(files: Record<string, string>): string[] {
    const directory = createTemporaryDirectory("sources");
    writeFileTree(directory, files);

    return service
      .list(path.join(directory, "app/a.config.ts"))
      .map((file) => path.relative(directory, file));
  }

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(
      ConfigurationSourcesService,
    ));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ConfigurationSourcesService);

    expect(instance).toBeInstanceOf(ConfigurationSourcesService);
  });

  it("follows every import of a file, and of the files it imports", () => {
    expect(
      listSources({
        "app/a.config.ts": `import path from "node:path";
import { b } from "../shared/b.js";
import "./effect.mjs";
import data from "./data.json" with { type: "json" };
const c = require("./c.js");
const d = await import("./d.ts");
export default { b, c, d, data, path };`,
        "app/c.js": "module.exports = 1;",
        "app/d.ts": "export {};",
        "app/data.json": String.raw`{ "note": "from \"./unused.ts\"" }`,
        "app/effect.mjs": "",
        "app/unused.ts": "",
        "shared/b.ts": `export * from "./deep";\nimport "../app/a.config";`,
        "shared/deep.ts": "export const b = 1;",
      }).toSorted(),
    ).toStrictEqual([
      "app/a.config.ts",
      "app/c.js",
      "app/d.ts",
      "app/data.json",
      "app/effect.mjs",
      "shared/b.ts",
      "shared/deep.ts",
    ]);
  });

  it("leaves out types, packages, and what is not there", () => {
    expect(
      listSources({
        "app/a.config.ts": `import type { A } from "./types.ts";
import { b } from "installed";
import missing from "./missing.ts";
export type { B } from "./types.ts";`,
        "app/types.ts": "",
        "node_modules/installed/index.js": "export const b = 1;",
        "node_modules/installed/package.json":
          '{ "name": "installed", "main": "index.js" }',
      }),
    ).toStrictEqual(["app/a.config.ts"]);
  });

  it("names a linked package by its real path", () => {
    const directory = createTemporaryDirectory("sources");
    writeFileTree(directory, {
      "app/a.config.ts": 'import { b } from "linked";',
      "node_modules/.keep": "",
      "packages/linked/index.js": "export const b = 1;",
      "packages/linked/package.json":
        '{ "name": "linked", "main": "index.js" }',
    });
    symlinkSync(
      path.join(directory, "packages/linked"),
      path.join(directory, "node_modules/linked"),
    );

    expect(
      service
        .list(path.join(directory, "app/a.config.ts"))
        .map((file) => path.relative(directory, file)),
    ).toStrictEqual(["app/a.config.ts", "packages/linked/index.js"]);
  });
});
