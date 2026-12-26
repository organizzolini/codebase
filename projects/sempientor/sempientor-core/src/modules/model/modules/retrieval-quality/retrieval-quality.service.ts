import { readFile } from "node:fs/promises";

import { Inject, Injectable } from "@nestjs/common";

import { EMBEDDING_COLUMN_WIDTH } from "../../../embed-senses/embed-senses.constants";
import { VectorsService } from "../../../embed-senses/modules/vectors/vectors.service";
import { EMBED_BATCH_SIZE, MODEL } from "../../model.constants";

import {
  CORPUS_LANGUAGE,
  CORPUS_MINIMUM_GLOSS_LENGTH,
  CORPUS_SENSES_PER_ENTRY,
  corpusEntrySchema,
  FORM_OF_PATTERN,
  FUNNEL_CANDIDATES,
  FUNNEL_SLICE_DIMENSIONS,
  GATE_FUNNEL_TOLERANCE,
  GATE_MINIMUM_MRR,
  qualitySampleSchema,
} from "./retrieval-quality.constants";

import type { Model } from "../../model.types";
import type {
  Candidate,
  CorpusEntry,
  FunnelOptions,
  QualityGate,
  QualityReport,
  QualitySample,
  RankedQuery,
  RetrievalMetrics,
  SampleRecord,
} from "./retrieval-quality.types";

/**
 * Judges the model by retrieval: it embeds a sample's senses and the glosses
 * that describe them, searches exactly and through the funnel, and scores both
 * against the senses of each synonym, failing when MRR falls below the gate.
 */
@Injectable()
export class RetrievalQualityService {
  // 🏗 Dependency Injection

  constructor(
    @Inject(MODEL) private readonly model: Model,
    private readonly vectorsService: VectorsService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Candidates ordered by cosine similarity to `query`, best first. */
  private byDescendingSimilarity(
    query: readonly number[],
    candidates: readonly Candidate[],
  ): Candidate[] {
    return candidates
      .map((candidate) => ({
        candidate,
        similarity: this.cosineSimilarity(query, candidate.vector),
      }))
      .toSorted((left, right) => right.similarity - left.similarity)
      .map(({ candidate }) => candidate);
  }

  /** The sample's senses with the vectors that embed them. */
  private candidatesOf(
    sample: QualitySample,
    vectors: readonly number[][],
  ): Candidate[] {
    return sample.senses.map(({ id }, index) => ({
      id,
      vector: vectors[index] ?? [],
    }));
  }

  /** Embeds the texts in slices of at most 500, in order. */
  private async embedAll(texts: string[]): Promise<number[][]> {
    const vectors: number[][] = [];

    for (let start = 0; start < texts.length; start += EMBED_BATCH_SIZE) {
      const { output } = await this.model.embed(
        texts.slice(start, start + EMBED_BATCH_SIZE),
        { dimensions: EMBEDDING_COLUMN_WIDTH },
      );

      vectors.push(...output.vectors);
    }

    return vectors;
  }

  /** Embeds each sense's document, then each query's gloss, in that order. */
  private async embedSample(sample: QualitySample): Promise<number[][]> {
    const glossOf = new Map(sample.senses.map(({ gloss, id }) => [id, gloss]));

    return this.embedAll([
      ...sample.senses.map(({ gloss, partOfSpeech, word }) =>
        this.vectorsService.senseDocument({ gloss, lemma: word, partOfSpeech }),
      ),
      ...sample.queries.map(({ senseId }) => glossOf.get(senseId) ?? ""),
    ]);
  }

  /** The place of the first expected id in the ranking, counted from 1; 0 when absent. */
  private firstRank({ expected, ranking }: RankedQuery): number {
    return ranking.findIndex((id) => expected.includes(id)) + 1;
  }

  /** Whether a gloss describes a meaning: long enough and not a form of another word. */
  private isDescribing(
    sense: CorpusEntry["senses"][number],
    gloss: string,
  ): boolean {
    return (
      gloss.length >= CORPUS_MINIMUM_GLOSS_LENGTH &&
      sense.form_of === undefined &&
      sense.alt_of === undefined &&
      !FORM_OF_PATTERN.test(gloss)
    );
  }

  /** The English entry a line holds, or nothing for any other line. */
  private parseEntry(line: string): CorpusEntry[] {
    try {
      const parsed = corpusEntrySchema.safeParse(JSON.parse(line));

      return parsed.success && parsed.data.lang_code === CORPUS_LANGUAGE
        ? [parsed.data]
        : [];
    } catch {
      return [];
    }
  }

  /** A query for each sense that lists synonyms headed by other senses of the corpus. */
  private queriesOf(
    records: readonly SampleRecord[],
  ): QualitySample["queries"] {
    return records
      .flatMap(({ sense, synonyms }) => {
        const wanted = new Set(synonyms.map((word) => word.toLowerCase()));
        const expected = records
          .filter(
            ({ sense: other }) =>
              other.id !== sense.id && wanted.has(other.word.toLowerCase()),
          )
          .map(({ sense: other }) => other.id);

        return expected.length === 0 ? [] : [{ expected, senseId: sense.id }];
      })
      .map((query, index) => ({ ...query, id: `q${index}` }));
  }

  /** Ranks every other sense against each query's vector. */
  private search(
    sample: QualitySample,
    {
      candidates,
      rank,
      vectors,
    }: {
      candidates: readonly Candidate[];
      rank: RetrievalQualityService["rankExact"];
      vectors: readonly number[][];
    },
  ): RankedQuery[] {
    return sample.queries.map(({ expected, senseId }, index) => ({
      expected,
      ranking: rank(
        vectors[sample.senses.length + index] ?? [],
        candidates.filter(({ id }) => id !== senseId),
      ),
    }));
  }

  // 🌎 Public Methods

  /**
   * Builds the corpus and queries from lexicon lines: four senses per English
   * entry, minus short glosses, forms and repeats.
   */
  public buildSample(lines: readonly string[], source: string): QualitySample {
    const records: SampleRecord[] = [];
    const seen = new Set<string>();

    for (const entry of lines.flatMap((line) => this.parseEntry(line))) {
      for (const sense of entry.senses.slice(0, CORPUS_SENSES_PER_ENTRY)) {
        const gloss = (sense.glosses ?? []).join(": ");
        const key = JSON.stringify([entry.word, entry.pos, gloss]);

        if (this.isDescribing(sense, gloss) && !seen.has(key)) {
          seen.add(key);
          records.push({
            sense: {
              gloss,
              id: `s${records.length}`,
              partOfSpeech: entry.pos,
              word: entry.word,
            },
            synonyms: (sense.synonyms ?? []).map(({ word }) => word),
          });
        }
      }
    }

    return {
      queries: this.queriesOf(records),
      senses: records.map(({ sense }) => sense),
      source,
    };
  }

  /** Cosine similarity of two vectors, zero when either has no length. */
  public cosineSimilarity(
    left: readonly number[],
    right: readonly number[],
  ): number {
    let dot = 0;
    let leftSquares = 0;
    let rightSquares = 0;

    for (const [index, value] of left.entries()) {
      const other = right[index] ?? 0;

      dot += value * other;
      leftSquares += value * value;
      rightSquares += other * other;
    }

    const length = Math.sqrt(leftSquares) * Math.sqrt(rightSquares);

    return length === 0 ? 0 : dot / length;
  }

  /**
   * Embeds the sample and scores exact and funnel search over its queries.
   * Each query is a gloss alone, searched against every other sense.
   */
  async evaluate(sample: QualitySample): Promise<QualityReport> {
    const vectors = await this.embedSample(sample);
    const candidates = this.candidatesOf(sample, vectors);
    const exact = this.scoreRankings(
      this.search(sample, {
        candidates,
        rank: (query, rest) => this.rankExact(query, rest),
        vectors,
      }),
    );
    const funnel = this.scoreRankings(
      this.search(sample, {
        candidates,
        rank: (query, rest) => this.rankFunnel(query, rest),
        vectors,
      }),
    );

    return {
      exact,
      funnel,
      gate: this.judgeGate(exact, funnel),
      model: this.model.embeddingModel,
      queries: sample.queries.length,
      senses: sample.senses.length,
      version: this.model.embeddingVersion,
    };
  }

  /** Reads a frozen sample file and evaluates it. */
  async evaluateFile(file: string): Promise<QualityReport> {
    return this.evaluate(
      qualitySampleSchema.parse(JSON.parse(await readFile(file, "utf8"))),
    );
  }

  /** Reads a lexicon file and evaluates the sample it yields. */
  async evaluateLexicon(file: string): Promise<QualityReport> {
    const text = await readFile(file, "utf8");

    return this.evaluate(this.buildSample(text.split("\n"), file));
  }

  /** Whether the run passes: MRR above the floor, and the funnel close to exact search. */
  public judgeGate(
    exact: RetrievalMetrics,
    funnel: RetrievalMetrics,
  ): QualityGate {
    const failures = [
      ...(exact.mrr < GATE_MINIMUM_MRR
        ? [`Exact MRR ${exact.mrr.toFixed(3)} is below ${GATE_MINIMUM_MRR}.`]
        : []),
      ...(funnel.mrr < GATE_MINIMUM_MRR
        ? [`Funnel MRR ${funnel.mrr.toFixed(3)} is below ${GATE_MINIMUM_MRR}.`]
        : []),
      ...(exact.mrr - funnel.mrr > GATE_FUNNEL_TOLERANCE
        ? [
            `Funnel MRR ${funnel.mrr.toFixed(3)} trails exact ${exact.mrr.toFixed(3)} by more than ${GATE_FUNNEL_TOLERANCE}.`,
          ]
        : []),
    ];

    return { failures, passed: failures.length === 0 };
  }

  /** Candidate ids by cosine similarity to the query on the full vector, best first. */
  public rankExact(
    query: readonly number[],
    candidates: readonly Candidate[],
  ): string[] {
    return this.byDescendingSimilarity(query, candidates).map(({ id }) => id);
  }

  /**
   * Candidate ids as the production funnel returns them: the closest few by the
   * leading slice, then re-ranked by cosine on the full vector.
   */
  public rankFunnel(
    query: readonly number[],
    candidates: readonly Candidate[],
    {
      candidates: count = FUNNEL_CANDIDATES,
      sliceDimensions = FUNNEL_SLICE_DIMENSIONS,
    }: FunnelOptions = {},
  ): string[] {
    const slice = (vector: readonly number[]): number[] =>
      vector.slice(0, sliceDimensions);
    const sliced = this.byDescendingSimilarity(
      slice(query),
      candidates.map(({ id, vector }) => ({ id, vector: slice(vector) })),
    ).slice(0, count);
    const kept = new Set(sliced.map(({ id }) => id));

    return this.rankExact(
      query,
      candidates.filter(({ id }) => kept.has(id)),
    );
  }

  /** Recall at one, recall at ten and MRR over the queries' rankings. */
  public scoreRankings(queries: readonly RankedQuery[]): RetrievalMetrics {
    const ranks = queries.map((query) => this.firstRank(query));
    const mean = (value: (rank: number) => number): number =>
      queries.length === 0
        ? 0
        : ranks.reduce((total, rank) => total + value(rank), 0) /
          queries.length;

    return {
      mrr: mean((rank) => (rank === 0 ? 0 : 1 / rank)),
      recallAtOne: mean((rank) => (rank === 1 ? 1 : 0)),
      recallAtTen: mean((rank) => (rank >= 1 && rank <= 10 ? 1 : 0)),
    };
  }
}
