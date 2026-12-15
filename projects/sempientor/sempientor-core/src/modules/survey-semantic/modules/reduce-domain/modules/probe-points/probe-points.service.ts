import { Inject, Injectable } from "@nestjs/common";

import { DataSource } from "@codebase/sempientor-db";

import { SenseNotEmbeddedError } from "../../../../../compose-candidates/modules/similar-senses/similar-senses.constants";
import { SimilarSensesService } from "../../../../../compose-candidates/modules/similar-senses/similar-senses.service";
import { EMBEDDING_COLUMN_WIDTH } from "../../../../../embed-senses/embed-senses.constants";
import { MODEL } from "../../../../../model/model.constants";

import {
  AmbiguousSenseError,
  MATCH_DETAILS_SQL,
  OPERAND_VECTORS_SQL,
  operandsSchema,
  probePointsInputSchema,
  REFERENCE_SENSES_SQL,
  UnknownSenseError,
  ZeroPointError,
} from "./probe-points.constants";
import {
  combineOperands,
  describeCandidate,
  parseSenseReference,
} from "./probe-points.utilities";

import type { Model } from "../../../../../model/model.types";
import type {
  ProbeMatch,
  ProbeOperand,
  ProbePointsInput,
  ReferenceCandidate,
} from "./probe-points.types";

/**
 * Probes a named point: the weighted sum of attested senses' unit vectors,
 * whose nearest senses and cosine distances it returns. Reads only; nothing is recorded.
 */
@Injectable()
export class ProbePointsService {
  // 🏗 Dependency Injection

  constructor(
    private readonly dataSource: DataSource,
    @Inject(MODEL) private readonly model: Model,
    private readonly similarSenses: SimilarSensesService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The point the operands name; throws when a sense has no embedding or they cancel. */
  private async pointOf(
    operands: readonly { senseId: string; weight: number }[],
  ): Promise<number[]> {
    const ids = [...new Set(operands.map(({ senseId }) => senseId))];
    const rows = await this.dataSource.query<{ id: string; vector: string }[]>(
      OPERAND_VECTORS_SQL,
      [ids, this.model.embeddingModel, EMBEDDING_COLUMN_WIDTH],
    );
    const vectors = new Map(
      rows.map(({ id, vector }) => [id, JSON.parse(vector) as number[]]),
    );
    const point = combineOperands(
      operands.map(({ senseId, weight }) => {
        const vector = vectors.get(senseId);

        if (vector === undefined) {
          throw new SenseNotEmbeddedError(senseId);
        }

        return { vector, weight };
      }),
    );

    if (point === null) {
      throw new ZeroPointError();
    }

    return point;
  }

  /** The id of the sense a reference names; ambiguity and absence are errors. */
  private async resolve(reference: string): Promise<string> {
    const parsed = parseSenseReference(reference);

    if ("id" in parsed) {
      return parsed.id;
    }

    const rows = await this.dataSource.query<ReferenceCandidate[]>(
      REFERENCE_SENSES_SQL,
      [parsed.lemma, parsed.partOfSpeech, parsed.position],
    );
    const [only] = rows;

    if (only === undefined) {
      throw new UnknownSenseError(reference);
    }

    if (rows.length > 1) {
      throw new AmbiguousSenseError(
        reference,
        rows.map((row) => describeCandidate(row)),
      );
    }

    return only.id;
  }

  /** The operands with each sense reference resolved to an id. */
  private async resolveOperands(
    operands: readonly { sense: string; weight: number }[],
  ): Promise<{ senseId: string; weight: number }[]> {
    return Promise.all(
      operands.map(async ({ sense, weight }) => ({
        senseId: await this.resolve(sense),
        weight,
      })),
    );
  }

  // 🌎 Public Methods

  /** The unit point the operands name, with the checks `probe` makes of them. */
  async pointOfOperands(operands: readonly ProbeOperand[]): Promise<number[]> {
    const checked = operandsSchema.parse(operands);

    return this.pointOf(await this.resolveOperands(checked));
  }

  /** The `count` senses nearest the point, closest first, leaving out its operands unless asked. */
  async probe(input: ProbePointsInput): Promise<ProbeMatch[]> {
    const { count, includeOperands, operands } =
      probePointsInputSchema.parse(input);
    const resolved = await this.resolveOperands(operands);
    const point = await this.pointOf(resolved);
    const operandIds = new Set(resolved.map(({ senseId }) => senseId));
    const skipped = includeOperands ? 0 : operandIds.size;
    const found = await this.similarSenses.findSimilar({
      count: count + skipped,
      point,
    });
    const kept = found
      .filter(({ senseId }) => includeOperands || !operandIds.has(senseId))
      .slice(0, count);

    return this.dataSource.query<ProbeMatch[]>(MATCH_DETAILS_SQL, [
      kept.map(({ senseId }) => senseId),
      kept.map(({ similarity }) => Math.max(0, 1 - similarity)),
    ]);
  }
}
