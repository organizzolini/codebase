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
  SubjectService,
} from "@codebase/affirmancy-db";
import { InferenceService } from "@codebase/inference";
import { LoggerService } from "@codebase/observability";
import { startPostgresContainer } from "@codebase/persistence/testing";

import { runCommand, threadIdsIn } from "../../../testing/run-command";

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

/** Fails unless `list-runs` finds no run at all. */
async function expectNoRuns(): Promise<void> {
  const { output } = await runCommand(MainModule, ["list-runs"]);

  expect(output).toBe("No runs match.\n");
}

/**
 * Runs `semantics` through the real application module and runner; `prepare`
 * swaps SearxNG and the model for canned answers.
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
      configuration: application.get(ConfigService, { strict: false }),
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

    await expectNoRuns();
  });

  it("refuses an unknown category, naming it, before creating a run", async () => {
    const { failures } = await runSemantics(["--category", "nonsense"]);

    expect(failures[0]?.message).toMatch(
      /^Unknown subject category "nonsense"\./u,
    );

    await expectNoRuns();
  });

  it("fails before creating a run when the OpenRouter key is not set", async () => {
    const { failures } = await runSemantics(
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

    await expectNoRuns();
  });

  it("saves a failed run, finishes the command and fails it naming the run, when the model breaks", async () => {
    const { failures } = await runSemantics(
      ["--subject", "rune/fehu"],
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
    expect(listing.output).toMatch(/semantic +rune\/fehu +failed /u);
    expect(failures.map(({ message }) => message)).toStrictEqual([
      `Generation failed for 1 of 1 subjects: rune/fehu (see: view-run ${threadId}). Each failed run is saved with its failure; read it with "view-run <thread id>".`,
    ]);

    const view = await runCommand(MainModule, ["view-run", threadId ?? ""]);

    expect(view.output).toContain("  Status   failed\n");
    expect(view.output).toContain("  Error    model said no\n");
  });

  it("writes a semantic document for one subject, reports the tokens used, and view-run shows the run", async () => {
    const informed = vi.spyOn(LoggerService.prototype, "info");
    const { failures } = await runSemantics(["--subject", "rune/fehu"]);

    expect(failures).toStrictEqual([]);

    const listing = await runCommand(MainModule, [
      "list-runs",
      "--kind",
      "semantic",
    ]);
    const completed = listing.output
      .split("\n")
      .find((line) => line.includes(" completed "));
    const threadId = completed?.split(/\s+/u)[0] ?? "";

    expect(completed).toMatch(/semantic +rune\/fehu +completed .* 1540$/u);
    expect(informed).toHaveBeenCalledWith(
      `✅ Wrote semantic document for Rune / Fehu (rune/fehu): run ${threadId}, 1540 tokens (1200 input, 340 output)`,
      undefined,
      { subject: "rune/fehu", threadId, totalTokens: 1540 },
    );

    const view = await runCommand(MainModule, ["view-run", threadId]);

    expect(view.failures).toStrictEqual([]);
    expect(view.output).toContain("  Kind     semantic\n");
    expect(view.output).toContain("  Status   completed\n");
    expect(view.output).toContain("Sources\n  rendered sources\n");
    expect(view.output).toContain(
      "Document: Semantic document\n  the semantic document\n",
    );
    expect(view.output).toContain("  1540 tokens (1200 input, 340 output)\n");
  });

  it("makes a new run each time it is invoked", async () => {
    await runSemantics(["--subject", "rune/fehu"]);

    const { output } = await runCommand(MainModule, [
      "list-runs",
      "--kind",
      "semantic",
    ]);

    expect(output.match(/ completed /gu)).toHaveLength(2);
  });
});
