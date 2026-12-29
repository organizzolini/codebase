import { existsSync } from "node:fs";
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

    /** Writes a hook template, its config, and a component with one hook. */
    async function writeFixture(fixtureRoot: string): Promise<string> {
      const templatePath = path.join(fixtureRoot, "templates/hook");
      const configurationPath = path.join(
        fixtureRoot,
        "conformetry.config.json",
      );

      await mkdir(
        path.join(fixtureRoot, "src/components/search/hooks/use-query-strip"),
        {
          recursive: true,
        },
      );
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
        JSON.stringify({
          generators: [
            {
              description: "A hook folder",
              inputs: { name: { description: "Name", type: "string" } },
              instances: [{ patterns: ["src/components/**/hooks/use-*"] }],
              name: "react-hook-folder",
              templatePath,
            },
          ],
        }),
        "utf8",
      );

      return configurationPath;
    }

    /** Runs `generate` through the real source entry, under SWC. */
    async function generate(args: {
      configurationPath: string;
      parent: string;
      scope: string;
    }): ReturnType<typeof runSourceCommand> {
      return await runSourceCommand({
        args: [
          "generate",
          "--config",
          args.configurationPath,
          "--template",
          "react-hook-folder",
          "--directory",
          args.scope,
          "--parent",
          args.parent,
          "--name",
          "use-x",
        ],
        directory: WORKSPACE_ROOT,
        entry:
          "projects/ic-suite/conformetry/conformetry-cli/src/conformetry-cli.main.ts",
        tsconfig:
          "projects/ic-suite/conformetry/conformetry-cli/configuration/tsconfig.json",
      });
    }

    it.each([
      ["component", "search", "search/hooks/use-x/use-x.ts"],
      [
        "hook",
        "use-query-strip",
        "search/hooks/use-query-strip/hooks/use-x/use-x.ts",
      ],
    ])(
      "writes a hook under its parent %s, as the Nx generator does",
      async (_kind, parent, expected) => {
        expect.hasAssertions();

        const fixtureRoot = readFixtureRoot();
        const scope = path.join(fixtureRoot, "src/components");
        const written = path.join(scope, expected);
        const result = await generate({
          configurationPath: await writeFixture(fixtureRoot),
          parent,
          scope,
        });

        expect(result.exitCode).toBe(0);
        expect(result.stdout).toContain(written);
        expect(existsSync(written)).toBe(true);
      },
      120_000,
    );

    it("refuses an unknown parent, naming the scope root, and writes nothing", async () => {
      expect.hasAssertions();

      const fixtureRoot = path.join(readFixtureRoot(), "unknown");
      const scope = path.join(fixtureRoot, "src/components");
      const result = await generate({
        configurationPath: await writeFixture(fixtureRoot),
        parent: "use-missing",
        scope,
      });

      expect(result.exitCode).toBe(1);
      expect(`${result.stdout}${result.stderr}`).toContain(
        `No unit named use-missing under ${scope}`,
      );
      expect(existsSync(path.join(scope, "use-x"))).toBe(false);
    }, 120_000);

    it("refuses a parent naming two units, listing both, and writes nothing", async () => {
      expect.hasAssertions();

      const fixtureRoot = path.join(readFixtureRoot(), "ambiguous");
      const scope = path.join(fixtureRoot, "src/components");
      const configurationPath = await writeFixture(fixtureRoot);
      const nested = path.join(scope, "other/hooks/use-query-strip");

      await mkdir(nested, { recursive: true });

      const result = await generate({
        configurationPath,
        parent: "use-query-strip",
        scope,
      });

      expect(result.exitCode).toBe(1);
      expect(`${result.stdout}${result.stderr}`).toContain(
        `${nested}, ${path.join(scope, "search/hooks/use-query-strip")}`,
      );
      expect(
        existsSync(path.join(scope, "search/hooks/use-query-strip/hooks")),
      ).toBe(false);
    }, 120_000);
  });

  describe("validate a nested instance", () => {
    const readFixtureRoot = useTemporaryDirectory("conformetry-cli-nested");

    /** Writes a template, a recursive instance pattern, and one nested instance. */
    async function writeFixture(fixtureRoot: string): Promise<string> {
      const templatePath = path.join(fixtureRoot, "templates/unit");
      const instancePath = path.join(
        fixtureRoot,
        "src/components/events-calendar/components/day-cell",
      );
      const configurationPath = path.join(
        fixtureRoot,
        "conformetry.config.json",
      );

      await mkdir(path.join(templatePath, "{{nameKebabCase}}"), {
        recursive: true,
      });
      await mkdir(instancePath, { recursive: true });
      await writeFile(
        path.join(templatePath, "{{nameKebabCase}}/{{nameKebabCase}}.md"),
        "# {{namePascalCase}}\n\n## Usage\n\nSay hello to {{nameKebabCase}}.\n",
        "utf8",
      );
      await writeFile(
        path.join(instancePath, "day-cell.md"),
        "# DayCell\n\n## Usage\n\nSay hello to day-cell.\n",
        "utf8",
      );
      await writeFile(
        configurationPath,
        JSON.stringify({
          generators: [
            {
              description: "A unit folder, nested or not",
              inputs: { name: { description: "Name", type: "string" } },
              instances: [
                {
                  patterns: [`${fixtureRoot}/src/components/**/components/*`],
                },
              ],
              name: "unit",
              templatePath,
            },
          ],
        }),
        "utf8",
      );

      return configurationPath;
    }

    it("finds and scores an instance nested under a parent", async () => {
      expect.hasAssertions();

      const fixtureRoot = readFixtureRoot();
      const configurationPath = await writeFixture(fixtureRoot);
      const result = await runSourceCommand({
        args: ["validate", "--config", configurationPath],
        directory: WORKSPACE_ROOT,
        entry:
          "projects/ic-suite/conformetry/conformetry-cli/src/conformetry-cli.main.ts",
        tsconfig:
          "projects/ic-suite/conformetry/conformetry-cli/configuration/tsconfig.json",
      });

      expect(result.exitCode).toBe(0);
      expect(result.stdout).toContain("All checked files conform.");
      expect(result.stdout).not.toContain('"level"');
      // One instance found: the nested one, and no unmatched path.
      expect(result.stderr).toContain(
        '"count":1,"failedCount":0,"unmatchedCount":0',
      );
    }, 120_000);
  });
});
