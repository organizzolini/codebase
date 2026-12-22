// 🛠️ Utilities

import { createRequire } from "node:module";
import path from "node:path";
import readline from "node:readline";
import { fileURLToPath } from "node:url";

import _ from "lodash";

import { ESLINT_BINARY } from "../eslint.constants";

import { reuseResults } from "./eslint.results";

import type {
  EslintWorkerRequest,
  EslintWorkerResponse,
  LintResult,
} from "../eslint.types";

/** Minimal shape of ESLint's Node API used inside the persistent worker. */
type EslintConstructor = new (options: {
  readonly cwd: string;
  readonly errorOnUnmatchedPattern: boolean;
  readonly overrideConfig: {
    readonly ignores: ((file: string) => boolean)[];
  };
  readonly overrideConfigFile: string;
}) => EslintInstance;

/** Minimal shape of an `ESLint` instance. */
interface EslintInstance {
  lintFiles: (patterns: readonly string[]) => Promise<readonly LintResult[]>;
  loadFormatter: (name: string) => Promise<{
    format: (results: readonly LintResult[]) => Promise<string> | string;
  }>;
}

/** Minimal shape of `@typescript-eslint/parser` for releasing TypeScript programs. */
interface TypeScriptParserModule {
  readonly clearCaches: () => void;
}

/** Lints the files of one project that no earlier result covers, in-process. */
export async function lintProject(
  ESLint: EslintConstructor,
  tsParser: TypeScriptParserModule,
  request: EslintWorkerRequest,
): Promise<EslintWorkerResponse> {
  const projectDirectory = path.join(
    request.workspaceRoot,
    request.projectRoot,
  );

  try {
    const { reused, store } = reuseResults(request);
    const eslint = new ESLint({
      cwd: projectDirectory,
      errorOnUnmatchedPattern: reused.size === 0,
      overrideConfig: { ignores: [(file) => reused.has(file)] },
      overrideConfigFile: path.join(projectDirectory, request.configuration),
    });
    const linted = await eslint.lintFiles(["."]);
    const results = _.sortBy([...linted, ...reused.values()], "filePath");
    const formatter = await eslint.loadFormatter("stylish");
    const formatted = await formatter.format(results);
    const hasErrors = results.some(
      (result) => result.errorCount > 0 || result.fatalErrorCount > 0,
    );

    // `folder-structure` blames a bad folder on one of its files, so a failed
    // run would pass the others off as clean.
    if (!hasErrors) {
      store(results);
    }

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
