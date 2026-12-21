import { readFile } from "node:fs/promises";

import { Inject, Injectable } from "@nestjs/common";

import { EMBEDDING_COLUMN_WIDTH } from "../../../embed-senses/embed-senses.constants";
import { senseDocument } from "../../../embed-senses/embed-senses.utilities";
import { EMBED_BATCH_SIZE, MODEL } from "../../model.constants";

import { qualitySampleSchema } from "./retrieval-quality.constants";
import {
  buildQualitySample,
  judgeGate,
  rankExact,
  rankFunnel,
  scoreRankings,
} from "./retrieval-quality.utilities";

import type { Model } from "../../model.types";
import type {
  Candidate,
  QualityReport,
  QualitySample,
  RankedQuery,
} from "./retrieval-quality.types";

/**
 * Judges the model by retrieval: it embeds a sample's senses and the glosses
 * that describe them, searches exactly and through the funnel, and scores both
 * against the senses of each synonym, failing when MRR falls below the gate.
 */
@Injectable()
export class RetrievalQualityService {
  // 🏗 Dependency Injection

  constructor(@Inject(MODEL) private readonly model: Model) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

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
        senseDocument({ gloss, lemma: word, partOfSpeech }),
      ),
      ...sample.queries.map(({ senseId }) => glossOf.get(senseId) ?? ""),
    ]);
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
      rank: typeof rankExact;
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

  /** Builds a sample from lexicon lines, as the frozen sample was. */
  buildSample(lines: readonly string[], source: string): QualitySample {
    return buildQualitySample(lines, source);
  }

  /**
   * Embeds the sample and scores exact and funnel search over its queries.
   * Each query is a gloss alone, searched against every other sense.
   */
  async evaluate(sample: QualitySample): Promise<QualityReport> {
    const vectors = await this.embedSample(sample);
    const candidates = this.candidatesOf(sample, vectors);
    const exact = scoreRankings(
      this.search(sample, { candidates, rank: rankExact, vectors }),
    );
    const funnel = scoreRankings(
      this.search(sample, {
        candidates,
        rank: (query, rest) => rankFunnel(query, rest),
        vectors,
      }),
    );

    return {
      exact,
      funnel,
      gate: judgeGate(exact, funnel),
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
}
