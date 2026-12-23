// 🛠️ Utilities

import { createRequire } from "node:module";
import path from "node:path";
import readline from "node:readline";
import { fileURLToPath } from "node:url";

import { ESLINT_BINARY } from "./eslint.constants";

import type { EslintWorkerRequest, EslintWorkerResponse } from "./eslint.types";

/** Minimal shape of ESLint's Node API used inside the persistent worker. */
type EslintConstructor = new (options: {
  readonly cache: boolean;
  readonly cacheLocation?: string | undefined;
  readonly cacheStrategy?: "content" | "metadata" | undefined;
  readonly cwd: string;
  readonly overrideConfigFile: string;
}) => EslintInstance;

/** Minimal shape of an `ESLint` instance. */
interface EslintInstance {
  lintFiles: (patterns: readonly string[]) => Promise<readonly LintResult[]>;
  loadFormatter: (name: string) => Promise<{
    format: (results: readonly LintResult[]) => Promise<string> | string;
  }>;
}

/** Minimal shape of one linted file result. */
interface LintResult {
  readonly errorCount: number;
  readonly fatalErrorCount: number;
}

/** Minimal shape of `@typescript-eslint/parser` for releasing TypeScript programs. */
interface TypeScriptParserModule {
  readonly clearCaches: () => void;
}

/** Lints one project in-process and releases its TypeScript program cache. */
export async function lintProject(
  ESLint: EslintConstructor,
  tsParser: TypeScriptParserModule,
  request: EslintWorkerRequest,
): Promise<EslintWorkerResponse> {
  const projectDirectory = path.join(
    request.workspaceRoot,
    request.projectRoot,
  );
  const configFile = path.join(projectDirectory, request.configuration);

  try {
    const eslint = new ESLint({
      cache: request.cache,
      ...(request.cache
        ? {
            cacheLocation: path.join(
              request.workspaceRoot,
              request.cacheLocation,
            ),
            cacheStrategy: "content",
          }
        : {}),
      cwd: projectDirectory,
      overrideConfigFile: configFile,
    });
    const results = await eslint.lintFiles(["."]);
    const formatter = await eslint.loadFormatter("stylish");
    const formatted = await formatter.format(results);
    const hasErrors = results.some(
      (result) => result.errorCount > 0 || result.fatalErrorCount > 0,
    );

    return {
      id: request.id,
      success: !hasErrors,
      terminalOutput: formatted.trim(),
    };
  } catch (error) {
    return {
      id: request.id,
      success: false,
      terminalOutput: error instanceof Error ? error.message : String(error),
    };
  } finally {
    tsParser.clearCaches();
  }
}

/** Absolute path to this worker script for spawning child ESLint workers. */
export const WORKER_SCRIPT_PATH = fileURLToPath(import.meta.url);

/** Optional dependencies injected by unit tests for `runWorkerLoop`. */
export interface WorkerLoopDependencies {
  readonly argv?: string[] | undefined;
  readonly ESLint?: EslintConstructor | undefined;
  readonly input?: NodeJS.ReadableStream | undefined;
  readonly output?: Pick<NodeJS.WritableStream, "write"> | undefined;
  readonly tsParser?: TypeScriptParserModule | undefined;
  readonly workspaceRoot?: string | undefined;
}

/** Resolves ESLint's constructor from the workspace root `package.json`. */
export function loadEslintConstructor(
  workspaceRoot: string,
): EslintConstructor {
  const rootRequire = createRequire(path.join(workspaceRoot, "package.json"));
  const loaded = rootRequire("eslint") as { ESLint: EslintConstructor };

  return loaded.ESLint;
}

/** Resolves `@typescript-eslint/parser` through `configuration`'s `typescript-eslint`. */
export function loadTypeScriptParser(
  workspaceRoot: string,
): TypeScriptParserModule {
  const configurationRequire = createRequire(
    path.join(workspaceRoot, "configuration/package.json"),
  );
  const tseslintRequire = createRequire(
    configurationRequire.resolve("typescript-eslint"),
  );

  return tseslintRequire("@typescript-eslint/parser") as TypeScriptParserModule;
}

/**
 * Persistent worker loop: reads project tasks on stdin, lints them in-process,
 * clears TypeScript caches, and writes JSON verdicts to stdout.
 */
export async function runWorkerLoop(
  dependencies: WorkerLoopDependencies = {},
): Promise<void> {
  const argv = dependencies.argv ?? process.argv;
  const workspaceRoot = dependencies.workspaceRoot ?? process.cwd();

  // `@nx/eslint-plugin` re-reads the whole project graph for every file unless
  // `argv[1]` names a binary it knows, so the worker goes by ESLint's.
  argv[1] = path.join(workspaceRoot, ESLINT_BINARY);

  const ESLint = dependencies.ESLint ?? loadEslintConstructor(workspaceRoot);
  const tsParser = dependencies.tsParser ?? loadTypeScriptParser(workspaceRoot);
  const output = dependencies.output ?? process.stdout;
  const reader = readline.createInterface({
    crlfDelay: Number.POSITIVE_INFINITY,
    input: dependencies.input ?? process.stdin,
  });

  for await (const line of reader) {
    if (line.trim() !== "") {
      const request = JSON.parse(line) as EslintWorkerRequest;
      const response = await lintProject(ESLint, tsParser, request);

      // Only a last-resort collection frees the types of the finished project.
      // A plain one can leave gigabytes behind, and the next project runs out.
      globalThis.gc?.({
        execution: "sync",
        flavor: "last-resort",
        type: "major",
      });
      output.write(`${JSON.stringify(response)}\n`);
    }
  }
}

if (process.argv[1] === WORKER_SCRIPT_PATH) {
  void runWorkerLoop();
}
