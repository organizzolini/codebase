import fs from "node:fs";
import path from "node:path";

import { beforeEach, describe, expect, it, vi } from "vitest";

import { createTemporaryDirectory, writeFileTree } from "@codebase/testing";

import { reuseResults } from "./eslint.results";
import { lintProject } from "./eslint.worker";

import type { EslintWorkerRequest, LintResult } from "../eslint.types";

type EslintConstructor = Parameters<typeof lintProject>[0];
type EslintOptions = ConstructorParameters<EslintConstructor>[0];

describe(reuseResults, () => {
  let request: EslintWorkerRequest;
  let clean: string;
  let warned: string;

  /** An ESLint that reports something on every file it lints. */
  const buildEslint = (
    linted: string[],
    errorCount: number,
  ): EslintConstructor =>
    class {
      public constructor({ overrideConfig }: EslintOptions) {
        this.ignores = (file) =>
          overrideConfig.ignores.some((ignore) => ignore(file));
      }

      private readonly ignores: (file: string) => boolean;

      public async lintFiles(): Promise<LintResult[]> {
        const files = [warned, clean].filter((file) => !this.ignores(file));

        linted.push(...files.map((file) => path.basename(file)));

        return await Promise.resolve(
          files.map((filePath) => ({
            errorCount,
            fatalErrorCount: 0,
            filePath,
            messages: filePath === warned ? [{ message: "careful" }] : [],
            source: "never stored",
            warningCount: filePath === warned ? 1 : 0,
          })),
        );
      }

      public async loadFormatter(): Promise<{
        format: (results: readonly LintResult[]) => string;
      }> {
        return await Promise.resolve({
          format: (results) =>
            JSON.stringify(
              results.map(({ filePath, messages }) => [
                path.basename(filePath),
                messages,
              ]),
            ),
        });
      }
    };

  /** Lints with a fresh ESLint, and says which files it linted. */
  const lint = async (
    errorCount = 0,
  ): Promise<{ linted: string[]; terminalOutput: string }> => {
    const linted: string[] = [];
    const { terminalOutput } = await lintProject(
      buildEslint(linted, errorCount),
      { clearCaches: vi.fn<() => void>() },
      request,
    );

    return { linted, terminalOutput };
  };

  beforeEach(() => {
    const workspaceRoot = createTemporaryDirectory("lint-results");

    writeFileTree(workspaceRoot, {
      "configuration/lint/codebase-structure.json": "{}",
      "projects/a/configuration/eslint.config.ts": "export default [];\n",
      "projects/a/configuration/tsconfig.json": JSON.stringify({
        compilerOptions: { types: [] },
        include: ["../src/**/*.ts"],
      }),
      "projects/a/src/clean.ts": "export const clean = 1;\n",
      "projects/a/src/warned.ts": "export const warned = 1;\n",
    });
    clean = path.join(workspaceRoot, "projects/a/src/clean.ts");
    warned = path.join(workspaceRoot, "projects/a/src/warned.ts");
    request = {
      boundaries: "",
      cache: true,
      cacheLocation: ".eslintcache/",
      configuration: "configuration/eslint.config.ts",
      id: "a:eslint",
      project: "a",
      projectRoot: "projects/a",
      workspaceRoot,
    };
  });

  it("lints only what changed, and still reports the warnings of the rest", async () => {
    expect.hasAssertions();

    const first = await lint();

    expect(first.linted).toStrictEqual(["warned.ts", "clean.ts"]);
    expect(first.terminalOutput).toBe(
      '[["clean.ts",[]],["warned.ts",[{"message":"careful"}]]]',
    );

    fs.appendFileSync(clean, "export const more = 1;\n");

    await expect(lint()).resolves.toStrictEqual({
      linted: ["clean.ts"],
      terminalOutput: first.terminalOutput,
    });
    await expect(lint()).resolves.toStrictEqual({
      linted: [],
      terminalOutput: first.terminalOutput,
    });
  });

  it("combines the results of every task in the Nx cache, past a damaged one", async () => {
    expect.hasAssertions();

    const results = path.join(request.workspaceRoot, ".eslintcache/a.json");
    const cached = (hash: string): string =>
      path.join(request.workspaceRoot, `.nx/cache/${hash}/.eslintcache/a.json`);
    const original = fs.readFileSync(clean);

    await lint();
    fs.mkdirSync(path.dirname(cached("1")), { recursive: true });
    fs.renameSync(results, cached("1"));
    fs.appendFileSync(clean, "export const more = 1;\n");
    fs.appendFileSync(warned, "export const more = 1;\n");
    await lint();
    fs.mkdirSync(path.dirname(cached("2")), { recursive: true });
    fs.renameSync(results, cached("2"));
    fs.mkdirSync(path.dirname(cached("3")), { recursive: true });
    fs.writeFileSync(cached("3"), "{");
    fs.writeFileSync(clean, original);

    // `clean` is as the first task saw it, and `warned` as the second did.
    await expect(lint()).resolves.toMatchObject({ linted: [] });
  });

  it("keeps nothing of a run that failed", async () => {
    expect.hasAssertions();

    await lint(1);

    await expect(lint()).resolves.toMatchObject({
      linted: ["warned.ts", "clean.ts"],
    });
  });

  it("lints every file of a project without a TypeScript configuration", async () => {
    expect.hasAssertions();

    fs.rmSync(
      path.join(
        request.workspaceRoot,
        "projects/a/configuration/tsconfig.json",
      ),
    );
    await lint();

    await expect(lint()).resolves.toMatchObject({
      linted: ["warned.ts", "clean.ts"],
    });
  });

  it("lints every file when told not to reuse results", async () => {
    expect.hasAssertions();

    await lint();
    request = { ...request, cache: false };

    await expect(lint()).resolves.toMatchObject({
      linted: ["warned.ts", "clean.ts"],
    });
  });
});
