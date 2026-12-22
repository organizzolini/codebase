import fs from "node:fs";
import path from "node:path";

import { beforeEach, describe, expect, it } from "vitest";

import { createTemporaryDirectory, writeFileTree } from "@codebase/testing";

import { fingerprintFiles } from "./eslint.fingerprint";
import { readProgram } from "./eslint.program";

import type { EslintWorkerRequest } from "../eslint.types";

const STORE = "node_modules/.pnpm";

describe(fingerprintFiles, () => {
  let workspaceRoot: string;

  const request = (
    overrides: Partial<EslintWorkerRequest> = {},
  ): EslintWorkerRequest => ({
    boundaries: "",
    cache: true,
    cacheLocation: ".eslintcache/",
    configuration: "configuration/eslint.config.ts",
    id: "a:eslint",
    project: "a",
    projectRoot: "projects/a",
    workspaceRoot,
    ...overrides,
  });

  /** Fingerprints the project as it stands. */
  const fingerprint = (
    overrides: Partial<EslintWorkerRequest> = {},
  ): Map<string, string> => {
    const program = readProgram(
      path.join(workspaceRoot, "projects/a/configuration/tsconfig.json"),
      path.join(workspaceRoot, "projects/a/configuration/eslint.config.ts"),
    );

    return program === undefined
      ? new Map()
      : fingerprintFiles(request(overrides), program);
  };

  /** Names the files whose fingerprint a change to the workspace moved. */
  const changedBy = (
    change: () => void,
    overrides: Partial<EslintWorkerRequest> = {},
  ): string[] => {
    const before = fingerprint();

    change();

    return [...fingerprint(overrides)]
      .filter(([file, after]) => before.get(file) !== after)
      .map(([file]) => path.basename(file))
      .toSorted();
  };

  const write = (files: Record<string, string>): void => {
    writeFileTree(workspaceRoot, files);
  };

  /** Links an installed package into a `node_modules` folder, as pnpm does. */
  const link = (from: string, to: string): void => {
    fs.mkdirSync(path.dirname(path.join(workspaceRoot, from)), {
      recursive: true,
    });
    fs.rmSync(path.join(workspaceRoot, from), { force: true });
    fs.symlinkSync(
      path.join(workspaceRoot, to),
      path.join(workspaceRoot, from),
    );
  };

  /** Writes one installed package with its types. */
  const install = (name: string, version: string, types: string): string => {
    const directory = `${STORE}/${name}@${version}/node_modules/${name}`;

    write({
      [`${directory}/index.d.ts`]: types,
      [`${directory}/package.json`]: JSON.stringify({
        name,
        types: "index.d.ts",
        version,
      }),
    });

    return directory;
  };

  const EVERY_FILE = [
    "consumer.ts",
    "page.ts",
    "router.ts",
    "shape.ts",
    "unrelated.ts",
  ];

  beforeEach(() => {
    workspaceRoot = createTemporaryDirectory("fingerprint");
    write({
      "configuration/lint/codebase-structure.json": "{}",
      "package.json": '{\n  "version": "1.0.0"\n}\n',
      "projects/a/configuration/eslint.config.ts": "export default [];\n",
      "projects/a/configuration/tsconfig.json": JSON.stringify({
        compilerOptions: {
          module: "ESNext",
          moduleResolution: "Bundler",
          types: [],
        },
        include: ["../src/**/*.ts"],
      }),
      "projects/a/package.json": '{\n  "name": "a",\n  "version": "1.0.0"\n}\n',
      "projects/a/src/consumer.ts":
        'import { shape } from "./shape";\nexport const width = shape.width;\n',
      "projects/a/src/page.css": "",
      "projects/a/src/page.ts":
        'import "./page.css?url";\nimport { start } from "start";\nexport const page = start;\n',
      "projects/a/src/placeholder.ts": "// Nothing to declare yet.\n",
      "projects/a/src/router.ts":
        'import "route";\ndeclare module "route" {\n  interface Register { path: "/" }\n}\n',
      "projects/a/src/shape.ts": "export const shape = { width: 1 };\n",
      "projects/a/src/unrelated.ts": "export const unrelated = 1;\n",
    });

    const route = install("route", "1.0.0", "export interface Register {}\n");
    const start = install("start", "1.0.0", "export const start: 1;\n");

    link("projects/a/node_modules/route", route);
    link("projects/a/node_modules/start", start);
    link(`${STORE}/start@1.0.0/node_modules/route`, route);
    link(`${STORE}/start@1.0.0/node_modules/optional`, "nowhere");
  });

  it("keeps every fingerprint while nothing changes", () => {
    expect(changedBy(() => {})).toStrictEqual([]);
  });

  it("changes a file and whatever imports it", () => {
    expect(
      changedBy(() => {
        write({
          "projects/a/src/shape.ts": 'export const shape = { width: "1" };\n',
        });
      }),
    ).toStrictEqual(["consumer.ts", "shape.ts"]);
  });

  it("changes the consumer of a stylesheet that goes missing", () => {
    expect(
      changedBy(() => {
        fs.rmSync(path.join(workspaceRoot, "projects/a/src/page.css"));
      }),
    ).toStrictEqual(["page.ts"]);
  });

  it("changes the users of a package whose types a file adds to, even through another package", () => {
    expect(
      changedBy(() => {
        write({
          "projects/a/src/router.ts":
            'import "route";\ndeclare module "route" {\n  interface Register { path: "/new" }\n}\n',
        });
      }),
    ).toStrictEqual(["page.ts", "router.ts"]);
  });

  it.each([
    [
      "a global declaration",
      { "projects/a/src/unrelated.ts": "declare const unrelated: 1;\n" },
    ],
    [
      "the lint configuration",
      { "projects/a/configuration/eslint.config.ts": "export default [{}];\n" },
    ],
    [
      "the folder structure",
      { "configuration/lint/codebase-structure.json": '{ "rules": {} }' },
    ],
    [
      "a dependency in package.json",
      {
        "projects/a/package.json":
          '{\n  "dependencies": {},\n  "name": "a",\n  "version": "1.0.0"\n}\n',
      },
    ],
  ])("changes every file with %s", (_change, files) => {
    expect(
      changedBy(() => {
        write(files);
      }),
    ).toStrictEqual([...EVERY_FILE, "placeholder.ts"].toSorted());
  });

  it("changes every file with an indirect package upgrade", () => {
    expect(
      changedBy(() => {
        link(
          `${STORE}/start@1.0.0/node_modules/route`,
          install("route", "2.0.0", "export interface Register {}\n"),
        );
      }),
    ).toHaveLength(6);
  });

  it("changes every file with a package that only a reference names", () => {
    write({
      "projects/a/src/unrelated.ts":
        '/// <reference types="ambient" />\nexport const unrelated = 1;\n',
    });
    link(
      "projects/a/node_modules/ambient",
      install("ambient", "1.0.0", "declare const ambient: 1;\n"),
    );

    expect(
      changedBy(() => {
        link(
          "projects/a/node_modules/ambient",
          install("ambient", "2.0.0", "declare const ambient: 1;\n"),
        );
      }),
    ).toHaveLength(6);
  });

  it("changes every file with what the boundary rules see", () => {
    expect(changedBy(() => {}, { boundaries: "another tag" })).toHaveLength(6);
  });

  it("ignores a release's version bump", () => {
    expect(
      changedBy(() => {
        write({
          "projects/a/package.json":
            '{\n  "name": "a",\n  "version": "2.0.0"\n}\n',
        });
      }),
    ).toStrictEqual([]);
  });
});
