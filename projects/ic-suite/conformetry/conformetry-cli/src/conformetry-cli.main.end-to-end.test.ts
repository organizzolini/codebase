import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { useTemporaryDirectory } from "@codebase/testing";
import { runSourceCommand } from "@codebase/testing/end-to-end";

import { environmentSchema } from "./conformetry-cli.constants";

/** The workspace root, where the source entry and its swc tsconfig resolve. */
const WORKSPACE_ROOT = path.resolve(import.meta.dirname, "../../../../..");

describe("main end-to-end suite", () => {
  describe("environment schema e2e", () => {
    it("allows an empty schema by default", () => {
      expect.hasAssertions();
      expect(environmentSchema.parse({})).toStrictEqual({});
    });
  });

  describe("generate under a parent", () => {
    const readFixtureRoot = useTemporaryDirectory("conformetry-cli-parent");

    it("writes a hook under its parent hook, as the Nx generator does", async () => {
      expect.hasAssertions();

      const fixtureRoot = readFixtureRoot();
      const scope = path.join(fixtureRoot, "src/hooks");
      const templatePath = path.join(fixtureRoot, "templates/hook");
      const configurationPath = path.join(
        fixtureRoot,
        "conformetry.config.json",
      );

      await mkdir(path.join(scope, "use-query-strip"), { recursive: true });
      await mkdir(path.join(templatePath, "{{nameKebabCase}}"), {
        recursive: true,
      });
      await writeFile(
        path.join(templatePath, "{{nameKebabCase}}/{{nameKebabCase}}.ts"),
        "export const {{nameCamelCase}} = 1;\n",
        "utf8",
      );
      await writeFile(
        configurationPath,
        JSON.stringify([
          {
            description: "A hook folder",
            inputs: { name: { description: "Name", type: "string" } },
            instances: [{ patterns: ["src/hooks/*"] }],
            name: "react-hook-folder",
            templatePath,
          },
        ]),
        "utf8",
      );

      const result = await runSourceCommand({
        args: [
          "generate",
          "--config",
          configurationPath,
          "--template",
          "react-hook-folder",
          "--directory",
          scope,
          "--parent",
          "use-query-strip",
          "--name",
          "use-x",
        ],
        directory: WORKSPACE_ROOT,
        entry:
          "projects/ic-suite/conformetry/conformetry-cli/src/conformetry-cli.main.ts",
        tsconfig:
          "projects/ic-suite/conformetry/conformetry-cli/configuration/tsconfig.json",
      });

      expect(result.exitCode).toBe(0);
      expect(result.stdout).toContain(
        path.join(scope, "use-query-strip/hooks/use-x/use-x.ts"),
      );
    }, 120_000);
  });
});
