import { describe, expect, it } from "vitest";

import { makeDirectory } from "../../../../temporary-directory.utilities";
import { createFileTree, writeFileTree } from "../../file-tree.utilities";

import {
  describePluginManifest,
  describePluginRegistration,
  findModuleProblems,
  findSchemaProblems,
  readReferences,
  readRegisteredInputs,
} from "./plugin-manifest.utilities";

const NAME = "@sample/nx";

/** A plugin package with one batched executor and one generator, all shipped. */
const FILES = {
  "configuration/vite.config.ts": `
    "src/executors/check/batch-executor": "",
    "src/executors/check/executor": "",
    "src/generators/sync/generator": "",
  `,
  "executors.json": JSON.stringify({
    executors: {
      check: {
        batchImplementation: `${NAME}/src/executors/check/batch-executor`,
        implementation: `${NAME}/src/executors/check/executor`,
        schema: "./src/executors/check/schema.json",
      },
    },
  }),
  "generators.json": JSON.stringify({
    generators: {
      sync: {
        factory: `${NAME}/src/generators/sync/generator`,
        schema: "./src/generators/sync/schema.json",
      },
    },
  }),
  "nx.json": JSON.stringify({
    plugins: [
      "@other/nx",
      {
        options: { inputs: ["{workspaceRoot}/core/**/!(*.test.*)"] },
        plugin: NAME,
      },
      { plugin: "@bare/nx" },
    ],
  }),
  "package.json": JSON.stringify({
    exports: {
      ".": "./src/index.ts",
      "./src/executors/*": "./src/executors/*",
      "./src/generators/*": "./src/generators/*",
    },
    files: ["src/*/*/schema.json"],
    name: NAME,
    publishConfig: {
      exports: {
        ".": { default: "./dist/src/index.js" },
        "./src/executors/*": "./dist/src/executors/*.js",
        "./src/generators/*": "./dist/src/generators/*.js",
      },
    },
  }),
  "src/executors/check/batch-executor.ts": "",
  "src/executors/check/executor.ts": "",
  "src/executors/check/schema.json": "{}",
  "src/generators/sync/generator.ts": "",
  "src/generators/sync/schema.json": "{}",
};

const packageDirectory = makeDirectory("plugin-manifest");

writeFileTree(packageDirectory, FILES);

// A plugin with just enough in it for every check of both helpers to pass.
describePluginManifest({
  executors: ["check"],
  generators: ["sync"],
  name: NAME,
  packageDirectory,
});
describePluginRegistration({
  plugin: NAME,
  source: "core/run.service",
  workspaceRoot: packageDirectory,
});

describe("plugin manifest utilities", () => {
  describe(readReferences, () => {
    it("reads every module and schema both manifests name", () => {
      expect(
        readReferences(packageDirectory).map(
          ({ entry, field }) => `${entry} ${field}`,
        ),
      ).toStrictEqual([
        "check implementation",
        "check schema",
        "check batchImplementation",
        "sync factory",
        "sync schema",
      ]);
    });

    it("lists the implementation and schema an entry leaves out, so their checks fail", () => {
      const root = createFileTree({
        "executors.json": '{"executors":{"check":{}}}',
      });

      expect(readReferences(root)).toStrictEqual([
        {
          entry: "check",
          field: "implementation",
          folder: "src/executors",
          value: undefined,
        },
        {
          entry: "check",
          field: "schema",
          folder: "src/executors",
          value: undefined,
        },
      ]);
    });
  });

  describe(findModuleProblems, () => {
    it("names every reason the module would not load", () => {
      const root = createFileTree({
        "configuration/vite.config.ts": "",
        "package.json": '{"name":"@renamed/nx"}',
      });

      expect(
        findModuleProblems(
          { name: NAME, packageDirectory: root },
          {
            entry: "check",
            field: "implementation",
            folder: "src/executors",
            value: "./src/executors/check/executor",
          },
        ),
      ).toStrictEqual([
        "package.json is not named @sample/nx",
        "implementation is not @sample/nx/src/executors/check/executor",
        "publishConfig.exports does not resolve src/executors/check/executor",
        "exports does not resolve src/executors/check/executor",
        "src/executors/check/executor.ts does not exist",
        "the build leaves out src/executors/check/executor",
      ]);
    });
  });

  describe(findSchemaProblems, () => {
    it("names a schema that is missing and left out of the tarball", () => {
      const root = createFileTree({ "package.json": '{"files":["dist"]}' });

      expect(findSchemaProblems(root, "./schema.json")).toStrictEqual([
        "schema.json does not exist",
        "files leaves out schema.json",
      ]);
    });

    it("names an entry without a schema", () => {
      expect(findSchemaProblems(packageDirectory, undefined)).toStrictEqual([
        "no schema is named",
      ]);
    });
  });

  describe(readRegisteredInputs, () => {
    it.each(["@bare/nx", "@absent/nx"])("reads no inputs for %s", (plugin) => {
      expect(
        readRegisteredInputs({ plugin, workspaceRoot: packageDirectory }),
      ).toStrictEqual([]);
    });
  });
});
