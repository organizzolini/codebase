import { CommandFactory, CommandRunnerService } from "nest-commander";
import { DataSource } from "typeorm";
import {
  afterAll,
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
  GrammarService,
  GrammaticalCombination,
  SubjectService,
} from "@codebase/affirmancy-db";
import { InferenceService } from "@codebase/inference";
import { startPostgresContainer } from "@codebase/persistence/testing";

import type { StartedPostgresContainer } from "@codebase/persistence/testing";
import type { INestApplicationContext, Type } from "@nestjs/common";

const MODEL = "test/model";
const STARTUP_TIMEOUT_MILLISECONDS = 120_000;
const ANALYSIS_USAGE = {
  inputTokens: 1200,
  outputTokens: 340,
  totalTokens: 1540,
};
const GENERATION_USAGE = {
  inputTokens: 800,
  outputTokens: 120,
  totalTokens: 920,
};
const VALIDATION_USAGE = {
  inputTokens: 200,
  outputTokens: 20,
  totalTokens: 220,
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

interface GenerateRun {
  /** What nest-commander handed its service error handler, which `main` turns into exit code 1. */
  readonly failures: readonly Error[];
}

/** Stands in for what `generate` calls outside the process: SearxNG and the model. */
interface Stubs {
  readonly inference: InferenceService;
  readonly research: ResearchService;
}

/** The application module, imported once the environment is set: the environment is validated when the file loads. */
let MainModule: Type<unknown>;
let container: StartedPostgresContainer;
let previousEnvironment: NodeJS.ProcessEnv;
let combinationId: string;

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
 * Runs `generate` through the real application module and nest-commander
 * runner, as `main` does. `prepare` replaces SearxNG and the model on the
 * running application with canned answers.
 */
async function runGenerate(
  argumentsList: readonly string[],
  prepare: (stubs: Stubs) => void = succeedingStubs,
): Promise<GenerateRun> {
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
      .run(["node", "affirmancy-cli", "generate", ...argumentsList]);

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
      await application
        .get(GrammarService, { strict: false })
        .seed(entityManager);
      const subjects = application.get(SubjectService, { strict: false });

      await subjects.seed(entityManager);
      await subjects.seedSubjects(entityManager, "rune", [
        { name: "Fehu", order: 1, slug: "fehu" },
      ]);
    });
    const [combination] = await dataSource
      .getRepository(GrammaticalCombination)
      .find({ order: { id: "ASC" }, take: 1 });

    combinationId = combination?.id ?? "";
  } finally {
    await application.close();
  }
}

/** SearxNG answers with one page; the model writes one affirmation and approves it twice. */
function succeedingStubs({ inference, research }: Stubs): void {
  vi.spyOn(research, "requireSearxng").mockResolvedValue(undefined);
  vi.spyOn(research, "gatherSources").mockResolvedValue(SOURCES);
  vi.spyOn(research, "renderSources").mockReturnValue("rendered sources");
  vi.spyOn(inference, "generate")
    .mockResolvedValueOnce({
      output: "the source analysis",
      usage: ANALYSIS_USAGE,
    })
    .mockResolvedValueOnce({ output: "the document", usage: ANALYSIS_USAGE })
    .mockResolvedValueOnce({
      output: "the document analysis",
      usage: ANALYSIS_USAGE,
    });
  vi.spyOn(inference, "generateStructured")
    .mockResolvedValueOnce({
      output: {
        affirmations: [
          "I welcome what I have",
          "I am grateful for today",
          "I trust the path",
        ],
      },
      usage: GENERATION_USAGE,
    })
    .mockResolvedValue({ output: { valid: true }, usage: VALIDATION_USAGE });
}

describe("affirmancy-cli generate", () => {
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
    const { failures } = await runGenerate([]);

    expect(failures.map(({ message }) => message)).toStrictEqual([
      "Choose the subjects with --category <slug> and/or --subject <slug>",
    ]);
    await expect(
      rows("SELECT id FROM affirmancy.generation_runs"),
    ).resolves.toStrictEqual([]);
  });

  it("refuses an unknown category, naming it, before creating a run", async () => {
    const { failures } = await runGenerate(["--category", "nonsense"]);

    expect(failures[0]?.message).toMatch(
      /^Unknown subject category "nonsense"\./u,
    );
    await expect(
      rows("SELECT id FROM affirmancy.generation_runs"),
    ).resolves.toStrictEqual([]);
  });

  it("fails before creating a run when the OpenRouter key is not set", async () => {
    Reflect.deleteProperty(process.env, "OPENROUTER_API_KEY");

    const { failures } = await runGenerate(["--subject", "rune/fehu"]);

    expect(failures.map(({ message }) => message)).toStrictEqual([
      "OPENROUTER_API_KEY is not set. Set it in configuration/.env or the environment; the OpenRouter key and model come from infrastructure/terraform/openrouter.",
    ]);
    await expect(
      rows("SELECT id FROM affirmancy.generation_runs"),
    ).resolves.toStrictEqual([]);
  });

  it("fails before creating a run, naming how to start it, when SearxNG is down", async () => {
    const { failures } = await runGenerate(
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

  it("stores a failed run, finishes the command and fails it, when the model breaks mid-run", async () => {
    const { failures } = await runGenerate(
      ["--category", "rune", "--combination", combinationId],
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
        `SELECT r.status::text AS status, r.failure_message AS "failureMessage", s.slug
         FROM affirmancy.generation_runs AS r JOIN affirmancy.subjects AS s ON s.id = r.subject_id`,
      ),
    ).resolves.toStrictEqual([
      { failureMessage: "model said no", slug: "fehu", status: "failed" },
    ]);
  });

  it("generates for one subject and stores the run, its documents, affirmations and token usage", async () => {
    const { failures } = await runGenerate([
      "--subject",
      "rune/fehu",
      "--combination",
      combinationId,
    ]);

    expect(failures).toStrictEqual([]);

    const runs = await rows<{
      id: string;
      kind: string;
      slug: string;
      status: string;
    }>(
      `SELECT r.id, r.kind::text AS kind, r.status::text AS status, s.slug
       FROM affirmancy.generation_runs AS r JOIN affirmancy.subjects AS s ON s.id = r.subject_id
       WHERE r.status = 'succeeded'`,
    );

    expect(runs).toHaveLength(1);
    expect(runs[0]).toMatchObject({
      kind: "affirmations",
      slug: "fehu",
      status: "succeeded",
    });

    const runId = runs[0]?.id ?? "";

    await expect(
      rows(
        `SELECT kind::text AS kind FROM affirmancy.run_documents WHERE run_id = '${runId}' ORDER BY kind::text`,
      ),
    ).resolves.toHaveLength(3);
    await expect(
      rows(`SELECT url FROM affirmancy.run_sources WHERE run_id = '${runId}'`),
    ).resolves.toStrictEqual([{ url: "https://a.test/fehu" }]);
    await expect(
      rows(
        `SELECT text FROM affirmancy.affirmations WHERE run_id = '${runId}'`,
      ),
    ).resolves.toStrictEqual([
      { text: "I welcome what I have" },
      { text: "I am grateful for today" },
      { text: "I trust the path" },
    ]);
    await expect(
      rows(
        `SELECT sum(input_tokens)::int AS "inputTokens", sum(output_tokens)::int AS "outputTokens", sum(total_tokens)::int AS "totalTokens"
         FROM affirmancy.language_model_calls WHERE run_id = '${runId}'`,
      ),
    ).resolves.toStrictEqual([
      {
        inputTokens: 3 * 1200 + 800 + 6 * 200,
        outputTokens: 3 * 340 + 120 + 6 * 20,
        totalTokens: 3 * 1540 + 920 + 6 * 220,
      },
    ]);
  });

  it("makes a new run each time it is invoked", async () => {
    await runGenerate([
      "--subject",
      "rune/fehu",
      "--combination",
      combinationId,
    ]);

    await expect(
      rows(
        "SELECT id FROM affirmancy.generation_runs WHERE status = 'succeeded'",
      ),
    ).resolves.toHaveLength(2);
  });
});
