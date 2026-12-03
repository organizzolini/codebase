import { createMock } from "@golevelup/ts-vitest";
import { Annotation, END, START, StateGraph } from "@langchain/langgraph";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import {
  AFFIRMANCY_DATABASE_MIGRATIONS,
  Color,
  DATABASE_ENTITIES,
  SubjectService,
} from "@codebase/affirmancy-db";
import {
  CheckpointerModule,
  CheckpointerService,
  InferenceService,
  ThreadModule,
  ThreadNotFoundError,
} from "@codebase/inference";
import { LoggerModule } from "@codebase/observability";
import { startDatabaseTestingModule } from "@codebase/persistence/testing";

import { PromptService } from "../prompt/prompt.service";
import { ReferenceDocumentService } from "../reference-document/reference-document.service";
import { THREAD_APPLICATION } from "../research-graph/research-graph.constants";
import { ResearchGraphService } from "../research-graph/research-graph.service";
import { NoSourcesError } from "../research/research.constants";
import { ResearchService } from "../research/research.service";

import { AffirmancyThreadsService } from "./affirmancy-threads.service";

import type { SubjectReference } from "@codebase/affirmancy-db";
import type { DatabaseTestingModule } from "@codebase/persistence/testing";
import type { DeepMocked } from "@golevelup/ts-vitest";
import type { EntityManager } from "typeorm";

const STARTUP_TIMEOUT_MILLISECONDS = 120_000;
const USAGE = { inputTokens: 10, outputTokens: 5, totalTokens: 15 };

let checkpointer: CheckpointerService;
let database: DatabaseTestingModule;
let history: AffirmancyThreadsService;
let inference: DeepMocked<InferenceService>;
let research: DeepMocked<ResearchService>;
let reference: ReferenceDocumentService;
let headSubject: SubjectReference;
let heartSubject: SubjectReference;

/** Saves a thread that stopped after its first step, as a killed process would leave it. */
async function leaveIncompleteRun(subject: SubjectReference): Promise<string> {
  const { configuration, threadId } = checkpointer.startThread({
    application: THREAD_APPLICATION,
    kind: "affirmations",
    subjectId: subject.subjectId,
    subjectSlug: "head",
    subjectType: subject.subjectType,
  });
  const state = Annotation.Root({ step: Annotation<string>() });

  await new StateGraph(state)
    .addNode("one", () => ({ step: "one" }))
    .addNode("two", () => ({ step: "two" }))
    .addEdge(START, "one")
    .addEdge("one", "two")
    .addEdge("two", END)
    .compile({
      checkpointer: await checkpointer.saver(),
      interruptBefore: ["two"],
    })
    .invoke({}, configuration);

  return threadId;
}

describe(AffirmancyThreadsService, () => {
  beforeAll(async (): Promise<void> => {
    inference = createMock<InferenceService>();
    research = createMock<ResearchService>();
    database = await startDatabaseTestingModule({
      entities: [...DATABASE_ENTITIES],
      imports: [
        LoggerModule,
        CheckpointerModule.forRoot({ project: "affirmancy" }),
        ThreadModule.forRoot({ project: "affirmancy" }),
      ],
      migrations: [...AFFIRMANCY_DATABASE_MIGRATIONS],
      project: "affirmancy",
      providers: [
        PromptService,
        ReferenceDocumentService,
        ResearchGraphService,
        AffirmancyThreadsService,
        SubjectService,
        { provide: InferenceService, useValue: inference },
        { provide: ResearchService, useValue: research },
      ],
    });
    checkpointer = database.module.get(CheckpointerService);
    history = database.module.get(AffirmancyThreadsService);
    reference = database.module.get(ReferenceDocumentService);
    await database.dataSource.transaction(
      async (entityManager: EntityManager) => {
        const subjects = database.module.get(SubjectService);
        await subjects.seedSubjects(entityManager, { entity: Color }, [
          { emoji: "🙂", name: "Head", rank: 1, slug: "head" },
          { emoji: "❤️", name: "Heart", rank: 2, slug: "heart" },
        ]);
      },
    );
    const head = await database
      .repository(Color)
      .findOneByOrFail({ slug: "head" });
    const heart = await database
      .repository(Color)
      .findOneByOrFail({ slug: "heart" });

    headSubject = { subjectId: head.id, subjectType: "color" };
    heartSubject = { subjectId: heart.id, subjectType: "color" };
  }, STARTUP_TIMEOUT_MILLISECONDS);

  beforeEach(() => {
    inference.generate.mockReset();
    research.gatherSources.mockReset();
    research.renderSources.mockReset();
    research.requireSearxng.mockReset();
    research.requireSearxng.mockResolvedValue(undefined);
    research.gatherSources.mockResolvedValue([]);
    research.renderSources.mockReturnValue("rendered sources");
    inference.generate.mockResolvedValue({
      output: "a document",
      usage: USAGE,
    });
  });

  afterAll(async (): Promise<void> => {
    await database.close();
  }, STARTUP_TIMEOUT_MILLISECONDS);

  it("lists completed, failed and incomplete threads newest first, with their kind, subject and tokens", async () => {
    expect.hasAssertions();

    const completed = await reference.run(headSubject);

    research.gatherSources.mockRejectedValueOnce(new NoSourcesError("q"));

    await expect(reference.run(heartSubject)).rejects.toMatchObject({
      cause: new NoSourcesError("q"),
      name: "ThreadFailedError",
    });

    const incomplete = await leaveIncompleteRun(headSubject);
    const rows = await history.listThreads({ limit: 3 });

    expect(rows.map(({ status }) => status)).toStrictEqual([
      "incomplete",
      "failed",
      "completed",
    ]);
    expect(rows[0]).toMatchObject({
      kind: "affirmations",
      subjectSlug: "head",
      threadId: incomplete,
      totalTokens: 0,
    });
    expect(rows[1]).toMatchObject({
      kind: "reference",
      subjectSlug: "heart",
      subjectType: "color",
    });
    expect(rows[2]).toMatchObject({
      kind: "reference",
      stepCount: 2,
      threadId: completed.threadId,
      totalTokens: 15,
    });
    expect(rows[2]?.startedAt.getTime()).toBeLessThan(
      rows[0]?.startedAt.getTime() ?? 0,
    );
  });

  it("filters by kind and by subject, and limits", async () => {
    expect.hasAssertions();

    const referenceRows = await history.listThreads({
      kind: "reference",
      limit: 50,
    });
    const heartRows = await history.listThreads({
      limit: 50,
      subjectSlug: "heart",
    });
    const headReference = await history.listThreads({
      kind: "reference",
      limit: 50,
      subjectSlug: "head",
    });
    const newest = await history.listThreads({ limit: 1 });

    expect(referenceRows.length).toBeGreaterThan(0);
    expect(referenceRows.every(({ kind }) => kind === "reference")).toBe(true);
    expect(heartRows.length).toBeGreaterThan(0);
    expect(heartRows.every(({ subjectSlug }) => subjectSlug === "heart")).toBe(
      true,
    );
    expect(headReference.length).toBeGreaterThan(0);
    expect(
      headReference.every(
        ({ kind, subjectSlug }) =>
          kind === "reference" && subjectSlug === "head",
      ),
    ).toBe(true);
    expect(newest).toHaveLength(1);
  });

  it("does not list threads of other applications", async () => {
    expect.hasAssertions();

    const { configuration } = checkpointer.startThread({
      application: "lexico",
      kind: "reference",
    });
    const state = Annotation.Root({ step: Annotation<string>() });

    await new StateGraph(state)
      .addNode("one", () => ({ step: "one" }))
      .addEdge(START, "one")
      .addEdge("one", END)
      .compile({ checkpointer: await checkpointer.saver() })
      .invoke({}, configuration);

    const rows = await history.listThreads({ limit: 100 });

    expect(
      rows.every(
        ({ threadId }) =>
          threadId !== configuration.configurable?.["thread_id"],
      ),
    ).toBe(true);
  });

  it("views a failed thread with its message, and an incomplete one without", async () => {
    expect.hasAssertions();

    research.gatherSources.mockRejectedValueOnce(new NoSourcesError("q"));

    await expect(reference.run(heartSubject)).rejects.toMatchObject({
      cause: new NoSourcesError("q"),
      name: "ThreadFailedError",
    });

    const [failed] = await history.listThreads({ limit: 1 });
    const incomplete = await leaveIncompleteRun(headSubject);

    await expect(
      history.viewThread(failed?.threadId ?? ""),
    ).resolves.toMatchObject({
      errorMessage: "No content could be extracted for query: q",
      status: "failed",
    });

    const view = await history.viewThread(incomplete);

    expect(view.status).toBe("incomplete");
    expect(view.errorMessage).toBeUndefined();
  });

  it("names the id of a thread that is not there", async () => {
    expect.hasAssertions();

    await expect(history.viewThread("no-such-thread")).rejects.toThrow(
      new ThreadNotFoundError("no-such-thread"),
    );
  });

  it("renders a thread as JSON and as markdown from its checkpoints", async () => {
    expect.hasAssertions();

    const [row] = await history.listThreads({ limit: 1 });
    const threadId = row?.threadId ?? "";
    const json = await history.renderThread(threadId, { format: "json" });
    const markdown = await history.renderThread(threadId, {
      format: "markdown",
      includeMessages: true,
    });

    expect(JSON.parse(json)).toMatchObject({ threadId });
    expect(markdown).toContain(`# Thread ${threadId}`);
    expect(markdown).toContain("## Usage");
  });
});
