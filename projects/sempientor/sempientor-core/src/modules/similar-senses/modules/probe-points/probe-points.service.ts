import { Inject, Injectable } from "@nestjs/common";

import { DataSource } from "@codebase/sempientor-db";

import { EMBEDDING_COLUMN_WIDTH } from "../../../embed-senses/embed-senses.constants";
import { MODEL } from "../../../model/model.constants";
import { SenseNotEmbeddedError } from "../../similar-senses.constants";
import { SimilarSensesService } from "../../similar-senses.service";

import {
  MATCH_DETAILS_SQL,
  OPERAND_VECTORS_SQL,
  probePointsInputSchema,
  ZeroPointError,
} from "./probe-points.constants";
import { combineOperands } from "./probe-points.utilities";

import type { Model } from "../../../model/model.types";
import type {
  CheckedProbePointsInput as ParsedInput,
  ProbeMatch,
  ProbePointsInput,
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
  private async pointOf(operands: ParsedInput["operands"]): Promise<number[]> {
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

  // 🌎 Public Methods

  /** The `count` senses nearest the point, closest first, leaving out its operands unless asked. */
  async probe(input: ProbePointsInput): Promise<ProbeMatch[]> {
    const { count, includeOperands, operands } =
      probePointsInputSchema.parse(input);
    const point = await this.pointOf(operands);
    const operandIds = new Set(operands.map(({ senseId }) => senseId));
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
