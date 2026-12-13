import { readFile } from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";

import { ClusterAffixSensesService } from "../src/modules/cluster-affix-senses/cluster-affix-senses.service";
import { ComposeCandidatesService } from "../src/modules/cluster-affix-senses/modules/compose-candidates/compose-candidates.service";
import { AssayCandidatesService } from "../src/modules/cluster-affix-senses/modules/compose-candidates/modules/assay-candidates/assay-candidates.service";
import { ModelVerdictsService } from "../src/modules/cluster-affix-senses/modules/compose-candidates/modules/assay-candidates/modules/model-verdicts/model-verdicts.service";
import { vectorLiteral } from "../src/modules/embed-senses/embed-senses.utilities";
import { IngestionService } from "../src/modules/ingestion/ingestion.service";
import { DiscoverAffixesService } from "../src/modules/morphemize/modules/discover-affixes/discover-affixes.service";
import { MorphemizeService } from "../src/modules/morphemize/morphemize.service";

import { writeStreamFile } from "./line-files";
import { splitsFromWordAffixes } from "./splits";

import type { DataSource } from "@codebase/sempientor-db";
import type { Type } from "@nestjs/common";

/** The connection and services of a testing module. */
export interface ReviewDatabase {
  /** The connection to the throwaway database. */
  readonly dataSource: DataSource;

  /** The booted module, which hands out its services. */
  readonly module: { get<T>(service: Type<T>): T };
}

/** The model the controlled vectors claim to come from. */
const MODEL = "test/controlled-directions";

/** The width of the stored vectors. */
const WIDTH = 4096;

/** The genuine entries of nine words that bear `un-` or `-er`. */
const WORDS_FIXTURE = path.join(
  import.meta.dirname,
  "fixtures/affix-sense-lexicon.jsonl",
);

/** The genuine entries of five bases: fair, kind, new, wrap and singe. */
const BASES_FIXTURE = path.join(
  import.meta.dirname,
  "fixtures/composition-lexicon.jsonl",
);

/** Adds the verb `sing`, the real stem discovery strips `singer` to, so `-er` selects verbs. */
export async function addSingWord(dataSource: DataSource): Promise<void> {
  await dataSource.query(
    `insert into words (language, lemma, part_of_speech, etymology_number)
     values ('en', 'sing', 'verb', 0) on conflict do nothing`,
  );
}

/** Records a passing meaning verdict from a model for the candidate spelled `form`. */
export async function judgePassed(
  database: ReviewDatabase,
  form: string,
): Promise<void> {
  const [row] = await database.dataSource.query<{ id: string }[]>(
    "select id from candidates where form = $1",
    [form],
  );

  await database.module.get(ModelVerdictsService).recordVerdicts({
    assay: "meaning",
    judgments: [
      {
        candidateId: row?.id ?? "",
        input: `Does ${form} carry its meaning?`,
        verdict: "passed",
      },
    ],
    model: "judge",
    modelVersion: "1",
  });
}

/** The review text with `form`'s decision and definition set, as a person marks it up. */
export function markReview(
  text: string,
  form: string,
  decision: string,
  definition = "",
): string {
  const lines = text.split("\n");
  const start = lines.findIndex(
    (line) => line.startsWith("## ") && line.endsWith(` ${form}`),
  );
  const decided = lines.findIndex(
    (line, index) => index > start && line.startsWith("- Decision:"),
  );
  const defined = lines.findIndex(
    (line, index) => index > decided && line.startsWith("- Definition:"),
  );

  lines[decided] = `- Decision: ${decision}`;
  lines[defined] = `- Definition: ${definition}`;

  return lines.join("\n");
}

/**
 * Rebuilds the fixture survey through the real services, leaving five
 * candidates that pass both deterministic assays. Returns the survey's id.
 */
export async function seedReviewSurvey(
  database: ReviewDatabase,
): Promise<string> {
  await database.dataSource.query(
    "truncate table review_decisions, coinages, surveys, ingestion_checkpoints, affixes, morphemes, senses, pronunciations, words cascade",
  );

  const bases = await readFile(BASES_FIXTURE, "utf8");
  const everything = await streamOf(
    WORDS_FIXTURE,
    bases.split("\n").filter(Boolean),
  );
  const words = await streamOf(WORDS_FIXTURE);

  await database.module
    .get(IngestionService)
    .ingestFile(await writeStreamFile(everything, "jsonl"));
  await database.module
    .get(MorphemizeService)
    .morphemizeFile(await writeStreamFile(words, "jsonl"));
  await addSingWord(database.dataSource);
  await database.module.get(DiscoverAffixesService).discoverAffixes();
  await splitsFromWordAffixes(database.dataSource);

  const senses = await database.dataSource.query<
    { id: string; position: number }[]
  >(`select id, position from senses order by id`);

  // Hand-built vectors are the disclosed test input that makes the clusters.
  await database.dataSource.query(
    `update senses set embedding = v.vector::halfvec(${WIDTH}),
            embedding_model = $3, embedding_dimensions = ${WIDTH}, embedding_version = 'test'
       from unnest($1::uuid[], $2::text[]) as v(id, vector) where senses.id = v.id`,
    [
      senses.map(({ id }) => id),
      senses.map(({ position }) => vectorLiteral(vectorOf(position))),
      MODEL,
    ],
  );
  await database.module
    .get(ClusterAffixSensesService)
    .clusterAffixSenses({ embeddingModel: MODEL, minimumWords: 1 });

  const composed = await database.module
    .get(ComposeCandidatesService)
    .composeCandidates();
  const assays = database.module.get(AssayCandidatesService);

  await assays.assayFormBlocking(composed.surveyId);

  const passed = await database.dataSource.query<{ id: string }[]>(
    "select id from candidates where form_verdict = 'passed' order by form",
  );

  await assays.recordVerdicts({
    assay: "attestation",
    verdicts: passed.map(({ id }) => ({
      candidateId: id,
      verdict: "passed" as const,
    })),
  });

  return composed.surveyId;
}

/** How many rows `table` holds. */
export async function tableCount(
  database: ReviewDatabase,
  table: string,
): Promise<number> {
  const [row] = await database.dataSource.query<{ count: string }[]>(
    `select count(*) from ${table}`,
  );

  return Number(row?.count);
}

/** Every row of `table` as JSON, so two moments can be compared. */
export async function tableSnapshot(
  database: ReviewDatabase,
  table: string,
): Promise<string> {
  return JSON.stringify(
    await database.dataSource.query(`select * from ${table} order by id`),
  );
}

/** The lines of a fixture, and any extra lines, as a stream the ingestion reads. */
async function streamOf(file: string, extra: string[] = []): Promise<Readable> {
  const text = await readFile(file, "utf8");
  const lines = text.split("\n").filter(Boolean);

  return Readable.from([...lines, ...extra].map((line) => `${line}\n`));
}

/** The vector every sense gets: one direction, varied a little by position. */
function vectorOf(variation: number): number[] {
  const vector = Array.from({ length: WIDTH }, () => 0);

  vector[0] = 1;
  vector[10] = 0.05 * variation;

  return vector;
}
