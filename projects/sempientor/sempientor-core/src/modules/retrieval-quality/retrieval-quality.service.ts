import { readFile } from "node:fs/promises";

import { Inject, Injectable } from "@nestjs/common";

import { EMBEDDING_COLUMN_WIDTH } from "../embed-senses/embed-senses.constants";
import { senseDocument } from "../embed-senses/embed-senses.utilities";
import { EMBED_BATCH_SIZE, MODEL } from "../model/model.constants";

import { qualitySampleSchema } from "./retrieval-quality.constants";
import {
  buildQualitySample,
  judgeGate,
  rankExact,
  rankFunnel,
  scoreRankings,
} from "./retrieval-quality.utilities";

import type { Model } from "../model/model.types";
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
    const glossOf = new Map(sample.senses.map(({ gloss, id }) => [id, gloss]));
    const vectors = await this.embedAll([
      ...sample.senses.map(({ gloss, partOfSpeech, word }) =>
        senseDocument({ gloss, lemma: word, partOfSpeech }),
      ),
      ...sample.queries.map(({ senseId }) => glossOf.get(senseId) ?? ""),
    ]);
    const candidates: Candidate[] = sample.senses.map(({ id }, index) => ({
      id,
      vector: vectors[index] ?? [],
    }));
    const search = (rank: typeof rankExact): RankedQuery[] =>
      sample.queries.map(({ expected, senseId }, index) => ({
        expected,
        ranking: rank(
          vectors[sample.senses.length + index] ?? [],
          candidates.filter(({ id }) => id !== senseId),
        ),
      }));
    const exact = scoreRankings(search(rankExact));
    const funnel = scoreRankings(
      search((query, rest) => rankFunnel(query, rest)),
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
