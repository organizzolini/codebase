import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import { startDatabaseTestingModule } from "@codebase/persistence/testing";
import {
  SEMPIENTOR_DATABASE_ENTITIES,
  SEMPIENTOR_DATABASE_MIGRATIONS,
  SempientorDatabaseModule,
} from "@codebase/sempientor-db";

import {
  seedMorpheme,
  seedReading,
  seedSurvey,
  seedWord,
} from "../../../../../../../testing/coinage-readings";

import { RenderSummariesModule } from "./render-summaries.module";
import { RenderSummariesService } from "./render-summaries.service";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";

/** Starting Postgres and running the migrations takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

describe(RenderSummariesService, () => {
  let database: DatabaseTestingModule;
  let service: RenderSummariesService;

  beforeAll(async () => {
    database = await startDatabaseTestingModule({
      database: SempientorDatabaseModule,
      entities: [...SEMPIENTOR_DATABASE_ENTITIES],
      extensions: ["vector"],
      imports: [RenderSummariesModule],
      migrations: [...SEMPIENTOR_DATABASE_MIGRATIONS],
      project: "sempientor",
    });
    service = database.module.get(RenderSummariesService);
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  beforeEach(async () => {
    await database.dataSource.query(
      "truncate table coinage_reading_parts, coinage_readings, surveys, morpheme_forms, words cascade",
    );
  });

  afterAll(async () => {
    await database.close();
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  it("counts a survey's readings by flag, judgment and decision", async () => {
    expect.hasAssertions();

    const surveyId = await seedSurvey(database.dataSource, "summary");
    const un = await seedMorpheme(database.dataSource, "un", "prefix");
    const wordId = await seedWord(database.dataSource, "unhappy");
    const parts = [{ morphemeId: un }];

    await seedReading(database.dataSource, {
      breaksSpelling: true,
      definition: "not happy",
      form: "unnnhappy",
      meaningVerdict: "passed",
      parts,
      reviewDecision: "approved",
      surveyId,
    });
    await seedReading(database.dataSource, {
      form: "unhappy",
      newSense: true,
      partOfSpeechMatches: true,
      parts,
      surveyId,
      wordId,
    });
    await seedReading(database.dataSource, {
      form: "unzeal",
      parts,
      reviewDecision: "approved",
      surveyId,
    });

    const { files } = await service.renderSummaries();
    const summary = files.find(({ name }) => name !== "index.md")?.text ?? "";

    expect(summary).toContain("- Generated: 3 readings");
    expect(summary).toContain("- Breaks spelling: 1 of 3");
    expect(summary).toContain("- Already a word: 1 of 3");
    expect(summary).toContain("- New sense: 1 of 3");
    expect(summary).toContain("- Part of speech matches: 1 of 3");
    expect(summary).toContain("- Judged: 1 of 3");
    expect(summary).toContain("- Approved: 2");
    expect(summary).toContain("- Awaiting review: 1");
    expect(summary).toContain("- Approved, awaiting definition: 1");
    expect(summary).toContain("- Coinages recorded: 1");
  });

  it("escapes Markdown in a parameter", async () => {
    expect.hasAssertions();

    await seedSurvey(database.dataSource, "# *x* <b>|[l](u)");

    const { files } = await service.renderSummaries();
    const text = files.map(({ text: file }) => file).join("\n");

    expect(text).toContain(String.raw`- seed: \# \*x\* \<b\>\|\[l\](u)`);
  });

  it("orders the index by kind and parameters, whenever the surveys were made", async () => {
    expect.hasAssertions();

    await seedSurvey(database.dataSource, "zz");
    await seedSurvey(database.dataSource, "aa");
    await seedSurvey(database.dataSource, "mm");

    const { count, files } = await service.renderSummaries();
    const links = (files[0]?.text ?? "")
      .split("\n")
      .filter((line) => line.startsWith("- ["))
      .map((line) => /\((.*)\.md\)/u.exec(line)?.[1]);

    expect(count).toBe(3);
    expect(links).toStrictEqual(
      files.slice(1).map(({ name }) => name.slice(0, -3)),
    );
    expect(
      files.slice(1).map(({ text }) => /- seed: (\w+)/u.exec(text)?.[1]),
    ).toStrictEqual(["aa", "mm", "zz"]);
  });

  it("renders the same bytes again, and after the database is rebuilt", async () => {
    expect.hasAssertions();

    await seedSurvey(database.dataSource, "zz");

    const first = await service.renderSummaries();

    await expect(service.renderSummaries()).resolves.toStrictEqual(first);

    await database.dataSource.query("truncate table surveys cascade");
    await seedSurvey(database.dataSource, "zz");

    await expect(service.renderSummaries()).resolves.toStrictEqual(first);

    const text = first.files.map(({ text: file }) => file).join("\n");

    expect(text).not.toMatch(/\d{4}-\d{2}-\d{2}/u);
    expect(text).not.toMatch(/[\da-f]{8}-[\da-f]{4}-/u);
  });
});
