import { ConfigService } from "@nestjs/config";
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
  GrammarService,
  GrammaticalCombination,
  SubjectService,
} from "@codebase/affirmancy-db";
import { InferenceService } from "@codebase/inference";
import { startPostgresContainer } from "@codebase/persistence/testing";

import { runCommand, threadIdsIn } from "../../../testing/run-command";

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

/** Stands in for SearxNG and the model. */
interface Stubs {
  readonly configuration: ConfigService;
  readonly inference: InferenceService;
  readonly research: ResearchService;
}

/** The application module, imported after the environment is set. */
let MainModule: Type<unknown>;
let container: StartedPostgresContainer;
let previousEnvironment: NodeJS.ProcessEnv;
let combinationId: string;

/** Fails unless `list-runs` finds no run at all. */
async function expectNoRuns(): Promise<void> {
  const { output } = await runCommand(MainModule, ["list-runs"]);

  expect(output).toBe("No runs match.\n");
}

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
 * Runs `generate` through the real application module and runner; `prepare`
 * swaps SearxNG and the model for canned answers.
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
      configuration: application.get(ConfigService, { strict: false }),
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

/**
 * Makes the application read the setting as unset. The application caches what
 * it read from configuration/.env when its module loads, so deleting the
 * variable would leave a developer's own key in place.
 */
function withoutSetting(configuration: ConfigService, name: string): void {
  const read: (key: string) => unknown = configuration.get.bind(configuration);

  vi.spyOn(configuration, "get").mockImplementation((key: string) =>
    key === name ? undefined : read(key),
  );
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
    const { failures } = await runGenerate([]);

    expect(failures.map(({ message }) => message)).toStrictEqual([
      "Choose the subjects with --category <slug> and/or --subject <slug>",
    ]);

    await expectNoRuns();
  });

  it("refuses an unknown category, naming it, before creating a run", async () => {
    const { failures } = await runGenerate(["--category", "nonsense"]);

    expect(failures[0]?.message).toMatch(
      /^Unknown subject category "nonsense"\./u,
    );

    await expectNoRuns();
  });

  it("fails before creating a run when the OpenRouter key is not set", async () => {
    const { failures } = await runGenerate(
      ["--subject", "rune/fehu"],
      ({ configuration }) => {
        withoutSetting(configuration, "OPENROUTER_API_KEY");
      },
    );

    expect(failures.map(({ message }) => message)).toStrictEqual([
      "OPENROUTER_API_KEY is not set. Set it in configuration/.env or the environment; the OpenRouter key and model come from infrastructure/terraform/openrouter.",
    ]);

    await expectNoRuns();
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

    await expectNoRuns();
  });

  it("saves a failed run, finishes the command and fails it naming the run, when the model breaks mid-run", async () => {
    const { failures } = await runGenerate(
      ["--category", "rune", "--combination", combinationId],
      (stubs) => {
        const { inference } = stubs;

        succeedingStubs(stubs);
        vi.spyOn(inference, "generate").mockReset();
        vi.spyOn(inference, "generate").mockRejectedValue(
          new Error("model said no"),
        );
      },
    );
    const listing = await runCommand(MainModule, ["list-runs"]);
    const [threadId] = threadIdsIn(listing.output);

    expect(threadIdsIn(listing.output)).toHaveLength(1);
    expect(listing.output).toMatch(/rune\/fehu +failed /u);
    expect(failures.map(({ message }) => message)).toStrictEqual([
      `Generation failed for 1 of 1 subjects: rune/fehu (see: view-run ${threadId}). Each failed run is saved with its failure; read it with "view-run <thread id>".`,
    ]);
    await expect(
      rows("SELECT id FROM affirmancy.affirmations"),
    ).resolves.toStrictEqual([]);

    const view = await runCommand(MainModule, ["view-run", threadId ?? ""]);

    expect(view.output).toContain("  Status   failed\n");
    expect(view.output).toContain("  Error    model said no\n");
  });

  it("generates for one subject, stores only the passing affirmations under the run's thread, and view-run shows the run", async () => {
    const { failures } = await runGenerate([
      "--subject",
      "rune/fehu",
      "--combination",
      combinationId,
    ]);

    expect(failures).toStrictEqual([]);

    const stored = await rows<{
      slug: string;
      text: string;
      threadId: string;
    }>(
      `SELECT a.text, a.thread_id::text AS "threadId", s.slug
       FROM affirmancy.affirmations AS a JOIN affirmancy.subjects AS s ON s.id = a.subject_id
       ORDER BY a.position`,
    );
    const [first] = stored;
    const threadId = first?.threadId ?? "";

    expect(stored).toStrictEqual(
      [
        "I welcome what I have",
        "I am grateful for today",
        "I trust the path",
      ].map((text) => ({ slug: "fehu", text, threadId })),
    );

    const listing = await runCommand(MainModule, [
      "list-runs",
      "--kind",
      "affirmations",
      "--subject",
      "fehu",
    ]);

    expect(listing.output).toMatch(
      new RegExp(
        `${threadId} +affirmations +rune/fehu +completed .* 6860\n`,
        "u",
      ),
    );

    const view = await runCommand(MainModule, [
      "view-run",
      threadId,
      "--messages",
    ]);

    expect(view.failures).toStrictEqual([]);
    expect(view.output).toContain(`Run ${threadId}\n`);
    expect(view.output).toContain("  Status   completed\n");
    expect(view.output).toContain("Sources\n  rendered sources\n");
    expect(view.output).toContain(
      "Document: Reference document\n  the document\n",
    );
    expect(view.output).toContain("kept (attempt 1): I welcome what I have");
    expect(view.output).toContain("  6860 tokens (5600 input, 1260 output)\n");
    expect(view.output).toContain("Messages\n");
  });

  it("makes a new run each time it is invoked", async () => {
    await runGenerate([
      "--subject",
      "rune/fehu",
      "--combination",
      combinationId,
    ]);

    const { output } = await runCommand(MainModule, [
      "list-runs",
      "--kind",
      "affirmations",
    ]);

    expect(output.match(/ completed /gu)).toHaveLength(2);
  });
});
