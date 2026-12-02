import { CommandFactory, CommandRunnerService } from "nest-commander";
import { DataSource } from "typeorm";
import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import { ResearchService } from "@codebase/affirmancy-core";
import {
  AFFIRMANCY_DATABASE_MIGRATIONS,
  SubjectService,
} from "@codebase/affirmancy-db";
import { InferenceService } from "@codebase/inference";
import { LoggerService } from "@codebase/observability";
import { startPostgresContainer } from "@codebase/persistence/testing";

import type { StartedPostgresContainer } from "@codebase/persistence/testing";
import type { INestApplicationContext, Type } from "@nestjs/common";

const MODEL = "test/model";
const STARTUP_TIMEOUT_MILLISECONDS = 120_000;
const SEMANTIC_USAGE = {
  inputTokens: 1200,
  outputTokens: 340,
  totalTokens: 1540,
};
const SOURCES = [
  {
    extractor: "readability",
    position: 1,
    text: "Fehu is the rune of cattle and wealth.",
    title: "Fehu",
    url: "https://a.test/fehu",
  },
];

interface SemanticsRun {
  /** What nest-commander handed its service error handler, which `main` turns into exit code 1. */
  readonly failures: readonly Error[];
}

/** Stands in for what `semantics` calls outside the process: SearxNG and the model. */
interface Stubs {
  readonly inference: InferenceService;
  readonly research: ResearchService;
}

/** The application module, imported once the environment is set: the environment is validated when the file loads. */
let MainModule: Type<unknown>;
let container: StartedPostgresContainer;
let previousEnvironment: NodeJS.ProcessEnv;

/** Rows of a query against the container's database. */
async function rows<Row>(query: string): Promise<Row[]> {
  const application = await CommandFactory.createWithoutRunning(MainModule, {
    abortOnError: false,
    logger: false,
  });

  try {
    return await application.get(DataSource).query(query);
  } finally {
    await application.close();
  }
}

/**
 * Runs `semantics` through the real application module and nest-commander
 * runner, as `main` does. `prepare` replaces SearxNG and the model on the
 * running application with canned answers.
 */
async function runSemantics(
  argumentsList: readonly string[],
  prepare: (stubs: Stubs) => void = succeedingStubs,
): Promise<SemanticsRun> {
  const failures: Error[] = [];
  const application = await CommandFactory.createWithoutRunning(MainModule, {
    abortOnError: false,
    logger: false,
    serviceErrorHandler: (error) => {
      failures.push(error);
    },
  });

  try {
    prepare({
      inference: application.get(InferenceService, { strict: false }),
      research: application.get(ResearchService, { strict: false }),
    });
    await application
      .get(CommandRunnerService)
      .run(["node", "affirmancy-cli", "semantics", ...argumentsList]);

    return { failures };
  } finally {
    await application.close();
  }
}

/** Seeds the grammar, the categories and one subject, through an application of its own. */
async function seedFixtures(): Promise<void> {
  const application: INestApplicationContext =
    await CommandFactory.createWithoutRunning(MainModule, {
      abortOnError: false,
      logger: false,
    });

  try {
    const dataSource = application.get(DataSource);

    await dataSource.transaction(async (entityManager) => {
      const subjects = application.get(SubjectService, { strict: false });

      await subjects.seed(entityManager);
      await subjects.seedSubjects(entityManager, "rune", [
        { name: "Fehu", order: 1, slug: "fehu" },
      ]);
    });
  } finally {
    await application.close();
  }
}

/** SearxNG answers with one page; the model writes the semantic document once. */
function succeedingStubs({ inference, research }: Stubs): void {
  vi.spyOn(research, "requireSearxng").mockResolvedValue(undefined);
  vi.spyOn(research, "gatherSources").mockResolvedValue(SOURCES);
  vi.spyOn(research, "renderSources").mockReturnValue("rendered sources");
  vi.spyOn(inference, "generate").mockResolvedValueOnce({
    output: "the semantic document",
    usage: SEMANTIC_USAGE,
  });
}

describe("affirmancy-cli semantics", () => {
  beforeAll(async () => {
    previousEnvironment = { ...process.env };
    container = await startPostgresContainer({
      migrations: [...AFFIRMANCY_DATABASE_MIGRATIONS],
      project: "affirmancy",
    });
    Object.assign(process.env, container.environment);
    ({ MainModule } = await import("../../affirmancy-cli.module"));
    await seedFixtures();
  }, STARTUP_TIMEOUT_MILLISECONDS);

  beforeEach(() => {
    process.env["OPENROUTER_API_KEY"] = "test-key";
    process.env["OPENROUTER_MODEL"] = MODEL;
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  afterAll(async () => {
    for (const key of Object.keys(process.env)) {
      if (!(key in previousEnvironment)) {
        Reflect.deleteProperty(process.env, key);
      }
    }

    Object.assign(process.env, previousEnvironment);
    await container.stop();
  });

  it("refuses a request with no subject flag before creating a run", async () => {
    const { failures } = await runSemantics([]);

    expect(failures.map(({ message }) => message)).toStrictEqual([
      "Choose the subjects with --category <slug> and/or --subject <slug>",
    ]);
    await expect(
      rows("SELECT id FROM affirmancy.generation_runs"),
    ).resolves.toStrictEqual([]);
  });

  it("refuses an unknown category, naming it, before creating a run", async () => {
    const { failures } = await runSemantics(["--category", "nonsense"]);

    expect(failures[0]?.message).toMatch(
      /^Unknown subject category "nonsense"\./u,
    );
    await expect(
      rows("SELECT id FROM affirmancy.generation_runs"),
    ).resolves.toStrictEqual([]);
  });

  it("fails before creating a run when the OpenRouter key is not set", async () => {
    Reflect.deleteProperty(process.env, "OPENROUTER_API_KEY");

    const { failures } = await runSemantics(["--subject", "rune/fehu"]);

    expect(failures.map(({ message }) => message)).toStrictEqual([
      "OPENROUTER_API_KEY is not set. Set it in configuration/.env or the environment; the OpenRouter key and model come from infrastructure/terraform/openrouter.",
    ]);
    await expect(
      rows("SELECT id FROM affirmancy.generation_runs"),
    ).resolves.toStrictEqual([]);
  });

  it("fails before creating a run, naming how to start it, when SearxNG is down", async () => {
    const { failures } = await runSemantics(
      ["--subject", "rune/fehu"],
      ({ research }) => {
        vi.spyOn(research, "requireSearxng").mockRejectedValue(
          new Error(
            "SearxNG is not reachable. Start it with: nx run infrastructure:searxng:up",
          ),
        );
      },
    );

    expect(failures[0]?.message).toContain("nx run infrastructure:searxng:up");
    await expect(
      rows("SELECT id FROM affirmancy.generation_runs"),
    ).resolves.toStrictEqual([]);
  });

  it("stores a failed run, finishes the command and fails it, when the model breaks", async () => {
    const { failures } = await runSemantics(
      ["--subject", "rune/fehu"],
      ({ inference, research }) => {
        succeedingStubs({ inference, research });
        vi.spyOn(inference, "generate").mockReset();
        vi.spyOn(inference, "generate").mockRejectedValue(
          new Error("model said no"),
        );
      },
    );

    expect(failures.map(({ message }) => message)).toStrictEqual([
      "Generation failed for 1 of 1 subjects: rune/fehu. Each failed run is stored with its failure message (generation_runs where status is 'failed').",
    ]);
    await expect(
      rows(
        `SELECT r.kind::text AS kind, r.status::text AS status, r.failure_message AS "failureMessage"
         FROM affirmancy.generation_runs AS r`,
      ),
    ).resolves.toStrictEqual([
      {
        failureMessage: "model said no",
        kind: "semantic",
        status: "failed",
      },
    ]);
  });

  it("writes a semantic document for one subject, stores it under a new run, and reports the tokens used", async () => {
    const informed = vi.spyOn(LoggerService.prototype, "info");
    const { failures } = await runSemantics(["--subject", "rune/fehu"]);

    expect(failures).toStrictEqual([]);

    const runs = await rows<{ id: string; kind: string; status: string }>(
      `SELECT r.id, r.kind::text AS kind, r.status::text AS status
       FROM affirmancy.generation_runs AS r
       WHERE r.status = 'succeeded'`,
    );

    expect(runs).toHaveLength(1);
    expect(runs[0]).toMatchObject({ kind: "semantic", status: "succeeded" });

    const runId = runs[0]?.id ?? "";

    await expect(
      rows(
        `SELECT kind::text AS kind, text FROM affirmancy.run_documents WHERE run_id = '${runId}'`,
      ),
    ).resolves.toStrictEqual([
      { kind: "semantic", text: "the semantic document" },
    ]);
    await expect(
      rows(
        `SELECT input_tokens::int AS "inputTokens", output_tokens::int AS "outputTokens", total_tokens::int AS "totalTokens"
         FROM affirmancy.language_model_calls WHERE run_id = '${runId}'`,
      ),
    ).resolves.toStrictEqual([
      { inputTokens: 1200, outputTokens: 340, totalTokens: 1540 },
    ]);
    expect(informed).toHaveBeenCalledWith(
      `✅ Wrote semantic document for Rune / Fehu (rune/fehu): run ${runId}, 1540 tokens (1200 input, 340 output)`,
      undefined,
      { runId, subject: "rune/fehu", totalTokens: 1540 },
    );
  });

  it("makes a new run each time it is invoked", async () => {
    await runSemantics(["--subject", "rune/fehu"]);

    await expect(
      rows(
        "SELECT id FROM affirmancy.generation_runs WHERE status = 'succeeded' AND kind = 'semantic'",
      ),
    ).resolves.toHaveLength(2);
  });
});
