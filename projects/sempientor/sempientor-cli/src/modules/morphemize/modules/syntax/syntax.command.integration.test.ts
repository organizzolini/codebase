import { Test } from "@nestjs/testing";
import { CommandRunnerModule, CommandRunnerService } from "nest-commander";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { startDatabaseTestingModule } from "@codebase/persistence/testing";
import {
  SEMPIENTOR_MODEL,
  SempientorDeterministicModelService,
} from "@codebase/sempientor-core";
import {
  SEMPIENTOR_DATABASE_ENTITIES,
  SEMPIENTOR_DATABASE_MIGRATIONS,
  SempientorDatabaseModule,
} from "@codebase/sempientor-db";

import { captureStandardOutput } from "../../../../../testing/standard-output";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";
import type { Type } from "@nestjs/common";

/** Starting Postgres and running the migrations takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

/** The application module, imported after the environment is set. */
let SempientorCliModule: Type<unknown>;
let database: DatabaseTestingModule;

/** What one command run printed and what its service error handler received. */
interface CommandResult {
  /** What nest-commander handed its service error handler, which `main` turns into exit code 1. */
  readonly failures: readonly Error[];

  /** Everything the command wrote to standard output. */
  readonly output: string;
}

/**
 * Runs a command through the real application module and runner, capturing its
 * output; the model, if given, replaces the one bound to OpenRouter.
 */
async function runCommand(
  argumentsList: readonly string[],
  model?: SempientorDeterministicModelService,
): Promise<CommandResult> {
  const failures: Error[] = [];
  const builder = Test.createTestingModule({
    imports: [
      CommandRunnerModule.forModule(SempientorCliModule, {
        abortOnError: false,
        errorHandler: (error: Error) => {
          failures.push(error);
        },
        serviceErrorHandler: (error: Error) => {
          failures.push(error);
        },
      }),
    ],
  });
  const compiled = await (
    model === undefined
      ? builder
      : builder.overrideProvider(SEMPIENTOR_MODEL).useValue(model)
  ).compile();
  const application = await compiled.init();

  try {
    const output = await captureStandardOutput(async () =>
      application
        .get(CommandRunnerService)
        .run(["node", "sempientor-cli", ...argumentsList]),
    );

    return { failures, output };
  } finally {
    await application.close();
  }
}

/** Runs `syntax` through the real application over an empty lexicon, with the deterministic model. */
async function syntax(argumentsList: string[]): ReturnType<typeof runCommand> {
  return runCommand(
    ["syntax", ...argumentsList],
    new SempientorDeterministicModelService(),
  );
}

// The ranking of a known query is tested over the genuine fixtures in the core service's integration test.
describe("sempientor-cli syntax", () => {
  beforeAll(async () => {
    database = await startDatabaseTestingModule({
      database: SempientorDatabaseModule,
      entities: [...SEMPIENTOR_DATABASE_ENTITIES],
      extensions: ["vector"],
      migrations: [...SEMPIENTOR_DATABASE_MIGRATIONS],
      project: "sempientor",
    });
    ({ SempientorCliModule } =
      await import("../../../../sempientor-cli.module"));
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  afterAll(async () => {
    await database.close();
  });

  it("joins the words of the description and says, as Markdown, that nothing is embedded, exiting cleanly", async () => {
    const { failures, output } = await syntax(["someone", "who", "is", "kind"]);

    expect(failures).toStrictEqual([]);
    expect(output.startsWith("# Coinages for: someone who is kind\n")).toBe(
      true,
    );
    expect(output).toContain(
      "- Existing words: hidden unless they hold a new sense",
    );
    expect(output).toContain("No sense is embedded by the configured model");
    expect(output).toContain("## About these scores");
  });

  it("prints every field as JSON in the documented order, honoring the flags", async () => {
    const { failures, output } = await syntax([
      "someone who is kind",
      "--format=json",
      "--limit",
      "2",
    ]);

    expect(failures).toStrictEqual([]);
    expect(Object.keys(JSON.parse(output) as object)).toStrictEqual([
      "description",
      "language",
      "includeDictionary",
      "reason",
      "meaningJudged",
      "quotaExhausted",
      "notes",
      "composed",
      "eligible",
      "truncated",
      "blocked",
      "model",
      "version",
      "candidates",
    ]);
    expect(JSON.parse(output)).toMatchObject({
      candidates: [],
      includeDictionary: false,
      reason: "no-embeddings",
    });
  });

  it("takes --include-dictionary to keep existing words", async () => {
    const { failures, output } = await syntax([
      "kind",
      "--include-dictionary",
      "--format",
      "json",
    ]);

    expect(failures).toStrictEqual([]);
    expect(JSON.parse(output)).toMatchObject({ includeDictionary: true });
  });

  it.each([
    [["--format", "yaml"], '--format must be markdown or json, not "yaml".'],
    [
      ["--limit", "7abc"],
      '--limit needs a whole number from 1 to 10, not "7abc".',
    ],
    [["--limit", "11"], '--limit needs a whole number from 1 to 10, not "11".'],
  ])("refuses %j before reading anything", async (flags, message) => {
    const { failures, output } = await syntax(["kind", ...flags]);

    expect(failures.map((error) => error.message)).toStrictEqual([message]);
    expect(output).toBe("");
  });

  it("refuses a description that is too long, in plain lines", async () => {
    const { failures, output } = await syntax(["x".repeat(501)]);

    expect(failures).toHaveLength(1);
    expect(failures[0]?.message).toMatch(/^Cannot read the request: /u);
    expect(output).toBe("");
  });

  it("names the variables to set when the models are not configured", async () => {
    vi.stubEnv("OPENROUTER_API_KEY", undefined);
    vi.stubEnv("OPENROUTER_EMBEDDING_MODEL", undefined);
    vi.stubEnv("OPENROUTER_MODEL", undefined);

    try {
      const { failures, output } = await runCommand(["syntax", "kind"]);

      expect(failures.map((error) => error.message)).toStrictEqual([
        expect.stringContaining(
          "set OPENROUTER_API_KEY, OPENROUTER_EMBEDDING_MODEL and OPENROUTER_MODEL",
        ),
      ]);
      expect(output).toBe("");
    } finally {
      vi.unstubAllEnvs();
    }
  });
});
