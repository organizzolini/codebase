import { ConfigService } from "@nestjs/config";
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
} from "@codebase/affirmancy-core";
import {
  Color,
  Grammar,
  GrammarService,
  SubjectService,
} from "@codebase/affirmancy-db";
import { InferenceService } from "@codebase/inference";

import {
  runCommand,
  startAffirmancyCli,
  STARTUP_TIMEOUT_MILLISECONDS,
  threadIdsIn,
  withApplication,
} from "../../../testing/run-command";

import type {
  AffirmancyCli,
  CommandResult,
} from "../../../testing/run-command";

const MODEL = "test/model";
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

/** Stands in for SearxNG and the model. */
interface Stubs {
  readonly configuration: ConfigService;
  readonly inference: InferenceService;
  readonly research: ResearchService;
}

let affirmancy: AffirmancyCli;
let grammarId: string;

/** Fails unless `threads` finds no thread at all. */
async function expectNoRuns(): Promise<void> {
  const { output } = await runCommand(affirmancy.applicationModule, [
    "threads",
  ]);

  expect(output).toBe("No threads match.\n");
}

/** Rows of a query against the container's database. */
async function rows<Row>(query: string): Promise<Row[]> {
  return withApplication(affirmancy.applicationModule, async (application) =>
    application.get(DataSource).query(query),
  );
}

/** Runs `generate-affirmations`; `prepare` swaps SearxNG and the model for canned answers. */
async function runGenerate(
  argumentsList: readonly string[],
  prepare: (stubs: Stubs) => void = succeedingStubs,
): Promise<CommandResult> {
  return runCommand(
    affirmancy.applicationModule,
    ["generate-affirmations", ...argumentsList],
    (application) => {
      prepare({
        configuration: application.get(ConfigService, { strict: false }),
        inference: application.get(InferenceService, { strict: false }),
        research: application.get(ResearchService, { strict: false }),
      });
    },
  );
}

/** Seeds the grammar and one subject, through an application of its own. */
async function seedFixtures(): Promise<void> {
  await withApplication(affirmancy.applicationModule, async (application) => {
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
  });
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
        return {
          output: { reason: "It fits", valid: true },
          usage: VALIDATION_USAGE,
        };
      }

      // The facet schema is built per run, so it is the one left.
      return {
        output: {
          facets: [{ imagery: "warmth", lesson: "gratitude", name: "Glow" }],
        },
        usage: NO_USAGE,
      };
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
    affirmancy = await startAffirmancyCli();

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
    await affirmancy.stop();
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
    const listing = await runCommand(affirmancy.applicationModule, ["threads"]);
    const [threadId] = threadIdsIn(listing.output);

    expect(threadIdsIn(listing.output)).toHaveLength(1);
    expect(listing.output).toMatch(/color\/red +failed /u);
    expect(failures.map(({ message }) => message)).toStrictEqual([
      `Generation failed for 1 of 1 subjects: color/red (see: thread ${threadId}). Each failed thread is saved with its failure; read it with "thread <thread id>".`,
    ]);
    await expect(
      rows("SELECT id FROM affirmancy.affirmations"),
    ).resolves.toStrictEqual([]);

    const view = await runCommand(affirmancy.applicationModule, [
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

    const listing = await runCommand(affirmancy.applicationModule, [
      "threads",
      "--subject",
      "red",
    ]);

    expect(listing.output).toMatch(
      new RegExp(
        `${threadId} +affirmations +color/red +completed .* 6860\n`,
        "u",
      ),
    );

    const view = await runCommand(affirmancy.applicationModule, [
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

    const json = await runCommand(affirmancy.applicationModule, [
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

    const { output } = await runCommand(affirmancy.applicationModule, [
      "threads",
    ]);

    expect(output.match(/ completed /gu)).toHaveLength(2);
  });
});
