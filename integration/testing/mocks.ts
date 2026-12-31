import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

import { ConfigService } from "@nestjs/config";
import { afterEach, beforeEach, vi } from "vitest";

import { ExecutionService, NxExecutorService } from "@codebase/processes";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { TaskDatabaseService } from "../src/modules/task-database/task-database.service";

import type {
  Command,
  ExecutionOptions,
  ExecutionResult,
  NxExecutorRun,
  NxTool,
} from "@codebase/processes";
import type { createProcessesFake } from "@codebase/processes/testing";
import type { Type } from "@nestjs/common";
import type { CommandRunner } from "nest-commander";
import type { ProjectGraph } from "nx/src/config/project-graph";

/** The configuration file every lint tool under test is given. */
export const CONFIGURATION = "configuration/tool.config";

/** Workspaces go in this project, never the OS temp directory. */
export const TEMPORARY_ROOT = path.resolve(import.meta.dirname, "../tmp");

/** The environment without `GIT_*`: a hook's `GIT_DIR` overrides `git -C`. */
export const environmentWithoutGit = (): NodeJS.ProcessEnv =>
  Object.fromEntries(
    Object.entries(process.env).filter(([name]) => !name.startsWith("GIT_")),
  );

/** The repository's root, which the workspace's own checks read. */
export const WORKSPACE_ROOT = path.resolve(import.meta.dirname, "../..");

/** A task database command, its workspace, and what it printed. */
export interface TaskDatabaseHarness {
  /** Every line the command has printed. */
  readonly printed: string[];
  /** Runs the command over the real service and the workspace. */
  readonly runCommand: (...parameters: string[]) => Promise<void>;
  readonly workspace: TaskDatabaseWorkspace;
}

/** A task-database directory under `.nx`, for a test to fill. */
export interface TaskDatabaseWorkspace {
  /** Writes one file that is not a database, and the companions named by suffix. */
  add: (name: string, ageSeconds: number, companions?: string[]) => void;
  /** Writes a real SQLite database holding this many cached task results. */
  addDatabase: (name: string, ageSeconds: number, rows: number) => void;
  /** Removes the whole workspace. */
  cleanup: () => void;
  /** Overwrites the middle of a real database, so its header still reads fine. */
  damage: (name: string) => void;
  /** The absolute directory of databases the commands are pointed at. */
  directory: string;
  /** Every file in the directory, by name. */
  names: () => string[];
  /** The text of one file in the directory. */
  read: (name: string) => string;
  /** Writes a file beside the database directory, and returns its path. */
  writeBeside: (name: string, text: string) => string;
}

/** Builds a lint tool, and the command line it runs over two projects. */
export function buildLintTool<
  Tool extends NxTool<{ readonly configuration: string }>,
>(
  LintTool: new (nxExecutor: NxExecutorService) => Tool,
): {
  commandFor: (purpose: NxExecutorRun<unknown>["purpose"]) => Command;
  service: Tool;
} {
  const service = new LintTool(new NxExecutorService(new ExecutionService()));

  return {
    commandFor: (purpose) =>
      service.buildCommand({
        options: { configuration: CONFIGURATION },
        purpose,
        roots: ["projects/a", "projects/b"],
        workspaceRoot: "/workspace",
      }),
    service,
  };
}

/** Makes an empty task-database directory in the workspace. */
export function createTaskDatabaseWorkspace(): TaskDatabaseWorkspace {
  const parent = path.resolve(import.meta.dirname, "../../../.nx");

  fs.mkdirSync(parent, { recursive: true });

  const root = fs.mkdtempSync(path.join(parent, "integration-test-"));
  const directory = path.join(root, "workspace-data");

  fs.mkdirSync(directory);

  return {
    add: (name, ageSeconds, companions = []) => {
      const when = new Date(Date.now() - ageSeconds * 1000);

      for (const suffix of ["", ...companions]) {
        const file = path.join(directory, `${name}${suffix}`);

        fs.writeFileSync(file, `${name}${suffix}`);
        fs.utimesSync(file, when, when);
      }
    },
    addDatabase: (name, ageSeconds, rows) => {
      const file = path.join(directory, name);
      const connection = new DatabaseSync(file);

      connection.exec("CREATE TABLE cache_outputs (hash TEXT, payload TEXT)");

      const insert = connection.prepare(
        "INSERT INTO cache_outputs VALUES (?, ?)",
      );

      // One transaction, since each commit waits on the disk.
      connection.exec("BEGIN");
      for (let row = 0; row < rows; row += 1) {
        insert.run(`hash-${row}`, "x".repeat(200));
      }
      connection.exec("COMMIT");
      connection.close();

      const when = new Date(Date.now() - ageSeconds * 1000);

      fs.utimesSync(file, when, when);
    },
    cleanup: () => {
      fs.rmSync(root, { force: true, recursive: true });
    },
    damage: (name) => {
      const file = path.join(directory, name);
      const bytes = fs.readFileSync(file);

      bytes.fill(0xff, 4096, bytes.length);
      fs.writeFileSync(file, bytes);
    },
    directory,
    names: () => fs.readdirSync(directory).toSorted(),
    read: (name) => fs.readFileSync(path.join(directory, name), "utf8"),
    writeBeside: (name, text) => {
      const file = path.join(root, name);

      fs.writeFileSync(file, text);

      return file;
    },
  };
}

/** The hashes of every cached result a task database holds, sorted. */
export function readCachedHashes(file: string): string[] {
  const connection = new DatabaseSync(file);

  try {
    return connection
      .prepare("SELECT hash FROM cache_outputs ORDER BY hash")
      .all()
      .map((row) => String(row["hash"]));
  } finally {
    connection.close();
  }
}

/** The project graph Nx runs tasks from, inferred targets included. */
export function readProjectGraph(): ProjectGraph {
  const printed = execFileSync("pnpm", ["exec", "nx", "graph", "--print"], {
    cwd: WORKSPACE_ROOT,
    encoding: "utf8",
    env: { ...environmentWithoutGit(), NX_DAEMON: "false" },
    maxBuffer: 256 * 1024 * 1024,
  });

  return (JSON.parse(printed) as { graph: ProjectGraph }).graph;
}

/**
 * Records the options each command line ran with, the last run winning.
 */
export function recordOptions(
  fake: ReturnType<typeof createProcessesFake>,
): Map<string, ExecutionOptions> {
  const execution: ExecutionService = fake.execution;
  const execute = execution.execute.bind(execution);
  const options = new Map<string, ExecutionOptions>();

  vi.spyOn(execution, "execute").mockImplementation((command, runOptions) => {
    options.set(execution.commandLine(command), runOptions ?? {});

    return execute(command, runOptions);
  });

  return options;
}

/**
 * Scripts the processes fake from whole command lines, each passed as one word.
 */
export function scriptLines(
  fake: ReturnType<typeof createProcessesFake>,
  script: Readonly<Record<string, Partial<ExecutionResult>>>,
): void {
  for (const [line, result] of Object.entries(script)) {
    fake.script([line], result);
  }
}

/** Points a task database command at an empty workspace before each test. */
export function useTaskDatabaseCommand(
  TaskDatabaseCommand: Type<CommandRunner>,
): TaskDatabaseHarness {
  let printed: string[];
  let workspace: TaskDatabaseWorkspace;

  beforeEach(() => {
    workspace = createTaskDatabaseWorkspace();
    printed = [];
    vi.stubEnv("NX_WORKSPACE_DATA_DIRECTORY", workspace.directory);
    vi.stubEnv("MACHINE_ID_FILES", "");
    vi.spyOn(console, "info").mockImplementation((line: string) => {
      printed.push(line);
    });
  });

  afterEach(() => {
    workspace.cleanup();
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  return {
    get printed() {
      return printed;
    },
    runCommand: async (...parameters) => {
      const { module } = await buildTestingModule(TaskDatabaseCommand, {
        providers: [
          TaskDatabaseService,
          { provide: ConfigService, useValue: new ConfigService() },
        ],
      });
      const subject = await module.resolve(TaskDatabaseCommand);

      await subject.run(parameters);
    },
    get workspace() {
      return workspace;
    },
  };
}

/**
 * Writes a real Nx task database at `file`, holding one task and one cached
 * result per hash, with the foreign key Nx uses.
 */
export function writeTaskDatabase(
  file: string,
  hashes: readonly string[],
): void {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const connection = new DatabaseSync(file);

  connection.exec(`
    CREATE TABLE task_details (hash TEXT PRIMARY KEY NOT NULL, project TEXT NOT NULL, target TEXT NOT NULL, configuration TEXT);
    CREATE TABLE cache_outputs (hash TEXT PRIMARY KEY NOT NULL, code INTEGER NOT NULL, size INTEGER NOT NULL, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, accessed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, FOREIGN KEY (hash) REFERENCES task_details (hash));
  `);
  for (const hash of hashes) {
    connection
      .prepare("INSERT INTO task_details VALUES (?, 'project', 'target', NULL)")
      .run(hash);
    connection
      .prepare("INSERT INTO cache_outputs (hash, code, size) VALUES (?, 0, 1)")
      .run(hash);
  }
  connection.close();
}
