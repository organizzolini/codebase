import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import { startDatabaseTestingModule } from "@codebase/persistence/testing";
import {
  SEMPIENTOR_DATABASE_ENTITIES,
  SEMPIENTOR_DATABASE_MIGRATIONS,
  SempientorDatabaseModule,
} from "@codebase/sempientor-db";

import { DraftingModel } from "../../../../../../../testing/drafting-model";
import {
  markReview as mark,
  seedReviewSurvey,
} from "../../../../../../../testing/review-survey";
import { IngestionModule } from "../../../../../ingestion/ingestion.module";
import { MorphemizeModule } from "../../../../../morphemize/morphemize.module";
import { ClusterAffixSensesModule } from "../../../../cluster-affix-senses.module";
import { ComposeCandidatesModule } from "../../compose-candidates.module";
import { AssayCandidatesModule } from "../assay-candidates/assay-candidates.module";
import { ModelVerdictsModule } from "../assay-candidates/modules/model-verdicts/model-verdicts.module";
import { DefineCoinagesModule } from "../define-coinages/define-coinages.module";
import { DefineCoinagesService } from "../define-coinages/define-coinages.service";
import { ExportCandidatesModule } from "../export-candidates/export-candidates.module";
import { ExportCandidatesService } from "../export-candidates/export-candidates.service";
import { ImportReviewModule } from "../import-review/import-review.module";
import { ImportReviewService } from "../import-review/import-review.service";
import { RecordCoinagesModule } from "../record-coinages/record-coinages.module";
import { RecordCoinagesService } from "../record-coinages/record-coinages.service";

import { RenderDictionaryModule } from "./render-dictionary.module";
import { RenderDictionaryService } from "./render-dictionary.service";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";

/** Starting Postgres and running the migrations takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

describe(RenderDictionaryService, () => {
  let database: DatabaseTestingModule;
  let service: RenderDictionaryService;
  let surveyId: string;

  /** Approves each form with its definition by marking up the survey's export and importing it. */
  async function approve(definitions: Record<string, string>): Promise<void> {
    const { text } = await database.module
      .get(ExportCandidatesService)
      .exportCandidates({ surveyId });
    let marked = text;

    for (const [form, definition] of Object.entries(definitions)) {
      marked = mark(marked, form, "approved", definition);
    }

    await database.module
      .get(ImportReviewService)
      .importReview({ text: marked });
  }

  /** The headwords of the rendered dictionary, in order. */
  async function headwords(): Promise<string[]> {
    const { text } = await service.renderDictionary();

    return text
      .split("\n")
      .filter((line) => line.startsWith("## "))
      .map((line) => line.slice(3));
  }

  beforeAll(async () => {
    database = await startDatabaseTestingModule({
      database: SempientorDatabaseModule,
      entities: [...SEMPIENTOR_DATABASE_ENTITIES],
      extensions: ["vector"],
      imports: [
        IngestionModule,
        MorphemizeModule,
        ClusterAffixSensesModule,
        ComposeCandidatesModule,
        AssayCandidatesModule,
        ModelVerdictsModule,
        RecordCoinagesModule,
        ExportCandidatesModule,
        ImportReviewModule,
        DefineCoinagesModule,
        RenderDictionaryModule,
      ],
      migrations: [...SEMPIENTOR_DATABASE_MIGRATIONS],
      project: "sempientor",
    });
    service = database.module.get(RenderDictionaryService);
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  beforeEach(async () => {
    surveyId = await seedReviewSurvey(database);
  });

  afterAll(async () => {
    await database.close();
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  it("says so when no coinage is recorded", async () => {
    expect.hasAssertions();

    const { count, text } = await service.renderDictionary();

    expect(count).toBe(0);
    expect(text).toContain(
      "- Entries: 0\n\nNo coinages have been recorded yet.",
    );
    expect(text).not.toContain("## ");
  });

  it("lists coinages alphabetically with their definitions and derivations", async () => {
    expect.hasAssertions();

    await approve({
      fairer: "Fairer than fair.",
      kinder: "More kind than needed.",
      unnew: "Not new in the way that matters.",
    });

    const { count, text } = await service.renderDictionary();

    expect(count).toBe(3);
    await expect(headwords()).resolves.toStrictEqual([
      "fairer",
      "kinder",
      "unnew",
    ]);
    expect(text).toMatchInlineSnapshot(`
      "# Sempientor dictionary

      Generated from the recorded coinages by the render-dictionary command. Do not edit it by hand; record or revise a coinage and render again.

      - Entries: 3

      ## fairer

      Fairer than fair.

      Derivation:

      - fair (root): Beautiful, of a pleasing appearance, with a pure and fresh quality; Unblemished (figuratively or literally); clean and pure; innocent; Light in color, pale, particularly with regard to skin tone but also referring to blond and red hair
      - er (suffix)

      ## kinder

      More kind than needed.

      Derivation:

      - kind (root): Having a benevolent, courteous, friendly, generous, gentle, liberal, sympathetic, or warm-hearted nature or disposition, marked by consideration for – and service to – others; Affectionate; Favorable
      - er (suffix)

      ## unnew

      Not new in the way that matters.

      Derivation:

      - un (prefix)
      - new (root): Recently made, or created; Recently made, or created.: Of recent origin; having taken place recently; Additional; recently discovered
      "
    `);
  });

  it("shows a coinage a model drafted for an approved candidate", async () => {
    expect.hasAssertions();

    await approve({ unnew: "Not new in the way that matters." });

    const { text } = await database.module
      .get(ExportCandidatesService)
      .exportCandidates({ includeDecided: true, surveyId });
    const approvedWithoutDefinition = mark(text, "kinder", "approved");

    await database.module
      .get(ImportReviewService)
      .importReview({ text: approvedWithoutDefinition });
    await new DefineCoinagesService(
      database.dataSource,
      database.module.get(RecordCoinagesService),
      new DraftingModel(),
    ).defineCoinages({ surveyId });

    await expect(headwords()).resolves.toStrictEqual(["kinder", "unnew"]);

    const { text: dictionary } = await service.renderDictionary();

    expect(dictionary).toContain("Describes what kinder would be.");
  });

  it("renders the same bytes every time, with no timestamp or id", async () => {
    expect.hasAssertions();

    await approve({ fairer: "Fairer than fair.", unnew: "Not new." });

    const first = await service.renderDictionary();
    const second = await service.renderDictionary();

    expect(second.text).toBe(first.text);
    expect(first.text).not.toMatch(/\d{4}-\d{2}-\d{2}/u);
    expect(first.text).not.toMatch(/[\da-f]{8}-[\da-f]{4}-/u);
  });

  it("keeps a model-drafted definition from breaking the page", async () => {
    expect.hasAssertions();

    const [row] = await database.dataSource.query<{ id: string }[]>(
      "select id from candidates where form = 'unnew'",
    );

    await database.module.get(RecordCoinagesService).recordCoinage({
      candidateId: row?.id ?? "",
      definition: "- <b>bold</b> *and*\n\n## Injected\n| a | b |",
    });

    const { text } = await service.renderDictionary();

    await expect(headwords()).resolves.toStrictEqual(["unnew"]);
    expect(text).toContain(
      String.raw`\- \<b\>bold\</b\> \*and\* ## Injected \| a \| b \|`,
    );
  });

  it("orders by word whatever order the coinages were recorded in", async () => {
    expect.hasAssertions();

    await approve({ kinder: "Kind.", unnew: "Not new.", wraper: "A wrapper." });
    await approve({ fairer: "Fair." });

    await expect(headwords()).resolves.toStrictEqual([
      "fairer",
      "kinder",
      "unnew",
      "wraper",
    ]);
  });
});
