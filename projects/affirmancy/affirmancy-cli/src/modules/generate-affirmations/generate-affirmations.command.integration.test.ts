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

import {
  distinctnessVerdictSchema,
  facetAssignmentSchema,
  generatedAffirmationsSchema,
  ResearchService,
  validationResultSchema,
  writtenFacetsSchema,
} from "@codebase/affirmancy-core";
import {
  AFFIRMANCY_DATABASE_MIGRATIONS,
  Color,
  Grammar,
  GrammarService,
  SubjectService,
} from "@codebase/affirmancy-db";
import { InferenceService } from "@codebase/inference";
import { startPostgresContainer } from "@codebase/persistence/testing";

import { runCommand, threadIdsIn } from "../../../testing/run-command";

import type { StartedPostgresContainer } from "@codebase/persistence/testing";
import type { INestApplicationContext, Type } from "@nestjs/common";

type CommandWithoutRunningOptions = Readonly<
  Extract<
    Parameters<typeof CommandFactory.createWithoutRunning>[1],
    { bufferLogs?: boolean }
  >
>;

const QUIET_COMMAND_OPTIONS: CommandWithoutRunningOptions = {
  abortOnError: false,
  logger: false,
};

const MODEL = "test/model";
const STARTUP_TIMEOUT_MILLISECONDS = 120_000;
const ANALYSIS_USAGE = {
  inputTokens: 1200,
  outputTokens: 340,
  totalTokens: 1540,
};
const NO_USAGE = { inputTokens: 0, outputTokens: 0, totalTokens: 0 };
const WRITTEN = [
  "I welcome what I have",
  "I am grateful for today",
  "I trust the path",
];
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
let AffirmancyCliModule: Type<unknown>;
let container: StartedPostgresContainer;
let previousEnvironment: NodeJS.ProcessEnv;
let grammarId: string;

/** Fails unless `threads` finds no thread at all. */
async function expectNoRuns(): Promise<void> {
  const { output } = await runCommand(AffirmancyCliModule, ["threads"]);

  expect(output).toBe("No threads match.\n");
}

/** Rows of a query against the container's database. */
async function rows<Row>(query: string): Promise<Row[]> {
  const application = await CommandFactory.createWithoutRunning(
    AffirmancyCliModule,
    QUIET_COMMAND_OPTIONS,
  );

  try {
    return await application.get(DataSource).query(query);
  } finally {
    await application.close();
  }
}

/**
 * Runs `generate-affirmations` through the real application module and runner; `prepare`
 * swaps SearxNG and the model for canned answers.
 */
async function runGenerate(
  argumentsList: readonly string[],
  prepare: (stubs: Stubs) => void = succeedingStubs,
): Promise<GenerateRun> {
  const failures: Error[] = [];
  const options: CommandWithoutRunningOptions = {
    abortOnError: false,
    logger: false,
    serviceErrorHandler: (error: Error) => {
      failures.push(error);
    },
  };
  const application = await CommandFactory.createWithoutRunning(
    AffirmancyCliModule,
    options,
  );

  try {
    prepare({
      configuration: application.get(ConfigService, { strict: false }),
      inference: application.get(InferenceService, { strict: false }),
      research: application.get(ResearchService, { strict: false }),
    });
    await application
      .get(CommandRunnerService)
      .run([
        "node",
        "affirmancy-cli",
        "generate-affirmations",
        ...argumentsList,
      ]);

    return { failures };
  } finally {
    await application.close();
  }
}

/** Seeds the grammar and one subject, through an application of its own. */
async function seedFixtures(): Promise<void> {
  const application: INestApplicationContext =
    await CommandFactory.createWithoutRunning(
      AffirmancyCliModule,
      QUIET_COMMAND_OPTIONS,
    );

  try {
    const dataSource = application.get(DataSource);

    await dataSource.transaction(async (entityManager) => {
      await application
        .get(GrammarService, { strict: false })
        .seed(entityManager);
      await application
        .get(SubjectService, { strict: false })
        .seedSubjects(entityManager, { entity: Color }, [
          { emoji: "🔴", name: "Red", rank: 1 },
        ]);
    });
    const [grammar] = await dataSource
      .getRepository(Grammar)
      .find({ order: { id: "ASC" }, take: 1 });

    grammarId = grammar?.id ?? "";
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
  vi.spyOn(inference, "generateStructured").mockImplementation(
    async (_tier, schema) => {
      await Promise.resolve();

      if (schema === writtenFacetsSchema) {
        return {
          output: {
            facets: [{ imagery: "warmth", lesson: "gratitude", name: "Glow" }],
          },
          usage: NO_USAGE,
        };
      }

      if (schema === facetAssignmentSchema) {
        return { output: { assignments: [] }, usage: NO_USAGE };
      }

      if (schema === distinctnessVerdictSchema) {
        return { output: { groups: [] }, usage: NO_USAGE };
      }

      if (schema === generatedAffirmationsSchema) {
        return { output: { affirmations: WRITTEN }, usage: GENERATION_USAGE };
      }

      if (schema === validationResultSchema) {
        return { output: { valid: true }, usage: VALIDATION_USAGE };
      }

      throw new Error("The fake inference has no answer for this schema");
    },
  );
}

/** Makes the application read the setting as unset, since it caches `.env` values at module load. */
function withoutSetting(configuration: ConfigService, name: string): void {
  const read: (key: string) => unknown = configuration.get.bind(configuration);

  vi.spyOn(configuration, "get").mockImplementation((key: string) =>
    key === name ? undefined : read(key),
  );
}

describe("affirmancy-cli generate-affirmations", () => {
  beforeAll(async () => {
    previousEnvironment = { ...process.env };
    container = await startPostgresContainer({
      migrations: [...AFFIRMANCY_DATABASE_MIGRATIONS],
      project: "affirmancy",
    });
    Object.assign(process.env, container.environment);
    ({ AffirmancyCliModule } = await import("../../affirmancy-cli.module"));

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

  it("refuses a request with no subject flag before creating a thread", async () => {
    const { failures } = await runGenerate([]);

    expect(failures.map(({ message }) => message)).toStrictEqual([
      "Choose the subjects with --type <type> and/or --subject <slug> (or AFFIRMANCY_TYPE and AFFIRMANCY_SUBJECT)",
    ]);

    await expectNoRuns();
  });

  it("refuses an unknown type, naming it, before creating a thread", async () => {
    const { failures } = await runGenerate(["--type", "nonsense"]);

    expect(failures[0]?.message).toMatch(/^Unknown subject type "nonsense"\./u);

    await expectNoRuns();
  });

  it("reads the subject types from AFFIRMANCY_TYPE when no flag is given", async () => {
    vi.stubEnv("AFFIRMANCY_TYPE", "nonsense");

    try {
      const { failures } = await runGenerate([]);

      expect(failures[0]?.message).toMatch(
        /^Unknown subject type "nonsense"\./u,
      );

      await expectNoRuns();
    } finally {
      vi.unstubAllEnvs();
    }
  });

  it("fails before creating a thread when the OpenRouter key is not set", async () => {
    const { failures } = await runGenerate(
      ["--subject", "color/red"],
      ({ configuration }) => {
        withoutSetting(configuration, "OPENROUTER_API_KEY");
      },
    );

    expect(failures.map(({ message }) => message)).toStrictEqual([
      "OPENROUTER_API_KEY is not set. Set it in configuration/.env or the environment; the OpenRouter key and model come from infrastructure/terraform/openrouter.",
    ]);

    await expectNoRuns();
  });

  it("fails before creating a thread, naming how to start it, when SearxNG is down", async () => {
    const { failures } = await runGenerate(
      ["--subject", "color/red"],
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

  it("saves a failed thread, finishes the command and fails it naming the thread, when the model breaks partway through", async () => {
    const { failures } = await runGenerate(
      ["--type", "color", "--grammar", grammarId],
      (stubs) => {
        const { inference } = stubs;

        succeedingStubs(stubs);
        vi.spyOn(inference, "generate").mockReset();
        vi.spyOn(inference, "generate").mockRejectedValue(
          new Error("model said no"),
        );
      },
    );
    const listing = await runCommand(AffirmancyCliModule, ["threads"]);
    const [threadId] = threadIdsIn(listing.output);

    expect(threadIdsIn(listing.output)).toHaveLength(1);
    expect(listing.output).toMatch(/color\/red +failed /u);
    expect(failures.map(({ message }) => message)).toStrictEqual([
      `Generation failed for 1 of 1 subjects: color/red (see: thread ${threadId}). Each failed thread is saved with its failure; read it with "thread <thread id>".`,
    ]);
    await expect(
      rows("SELECT id FROM affirmancy.affirmations"),
    ).resolves.toStrictEqual([]);

    const view = await runCommand(AffirmancyCliModule, [
      "thread",
      threadId ?? "",
    ]);

    expect(view.output).toContain("- **Status:** failed\n");
    expect(view.output).toContain("- **Error:** model said no\n");
  });

  it("generates for one subject, stores only the passing affirmations under the thread, and `thread` shows it", async () => {
    const { failures } = await runGenerate([
      "--subject",
      "color/red",
      "--grammar",
      grammarId,
    ]);

    expect(failures).toStrictEqual([]);

    const stored = await rows<{
      slug: string;
      text: string;
      threadId: string;
    }>(
      `SELECT a.text, a.thread_id::text AS "threadId", s.slug
       FROM affirmancy.affirmations AS a JOIN affirmancy.colors AS s ON s.id = a.subject_id AND a.subject_type = 'color'
       ORDER BY a.rank`,
    );
    const [first] = stored;
    const threadId = first?.threadId ?? "";

    expect(stored).toStrictEqual(
      [
        "I welcome what I have",
        "I am grateful for today",
        "I trust the path",
      ].map((text) => ({
        slug: "red",
        text,
        threadId,
      })),
    );

    const listing = await runCommand(AffirmancyCliModule, [
      "threads",
      "--kind",
      "affirmations",
      "--subject",
      "red",
    ]);

    expect(listing.output).toMatch(
      new RegExp(
        `${threadId} +affirmations +color/red +completed .* 6860\n`,
        "u",
      ),
    );

    const view = await runCommand(AffirmancyCliModule, [
      "thread",
      threadId,
      "--messages",
    ]);

    expect(view.failures).toStrictEqual([]);
    expect(view.output).toContain(`# Thread ${threadId}\n`);
    expect(view.output).toContain("- **Status:** completed\n");
    expect(view.output).toContain(
      "## Sources\n\n```text\nrendered sources\n```",
    );
    expect(view.output).toContain(
      "## Document: Reference document\n\n```text\nthe document\n```",
    );
    expect(view.output).toContain("kept (attempt 1): I welcome what I have");
    expect(view.output).toContain("6860 tokens (5600 input, 1260 output)");
    expect(view.output).toContain("## Messages\n");

    const json = await runCommand(AffirmancyCliModule, [
      "thread",
      threadId,
      "--format",
      "json",
    ]);

    expect(JSON.parse(json.output)).toMatchObject({
      status: "completed",
      threadId,
      tokenUsage: { totalTokens: 6860 },
    });
  });

  it("starts a new thread each time it is invoked", async () => {
    await runGenerate(["--subject", "color/red", "--grammar", grammarId]);

    const { output } = await runCommand(AffirmancyCliModule, [
      "threads",
      "--kind",
      "affirmations",
    ]);

    expect(output.match(/ completed /gu)).toHaveLength(2);
  });
});
