import { Inject, Injectable } from "@nestjs/common";

import { DataSource } from "@codebase/sempientor-db";

import {
  EMBEDDING_COLUMN_WIDTH,
  EmbeddingWidthError,
} from "../../../../../embed-senses/embed-senses.constants";
import { EmbedSensesService } from "../../../../../embed-senses/embed-senses.service";
import { MODEL } from "../../../../../model/model.constants";
import { AFFIX_PARTS_OF_SPEECH } from "../../../../compose-candidates.constants";
import {
  CANDIDATE_COUNT,
  MAXIMUM_POOL,
  SEARCH_SETTINGS_SQL,
} from "../../../similar-senses/similar-senses.constants";
import { SimilarSensesService } from "../../../similar-senses/similar-senses.service";

import {
  AFFIX_MATCHES_SQL,
  AFFIX_SCAN_WIDTH,
  ANY_EMBEDDING_SQL,
  matchMorphemesInputSchema,
  ROOT_MATCHES_SQL,
  ROOT_SCAN_FACTOR,
} from "./match-morphemes.constants";

import type { Model } from "../../../../../model/model.types";
import type {
  MatchedAffix,
  MatchedRoot,
  MatchMorphemesInput,
  MorphemeMatches,
} from "./match-morphemes.types";

/**
 * Embeds a description once and finds the root morphemes and discovered affixes
 * whose senses lie nearest it, both from the similarity funnel and so
 * approximate: an affix by the word senses that place its induced senses.
 * Reads only.
 */
@Injectable()
export class MatchMorphemesService {
  // 🏗 Dependency Injection

  constructor(
    private readonly dataSource: DataSource,
    @Inject(MODEL) private readonly model: Model,
    private readonly similarSenses: SimilarSensesService,
    private readonly embedSenses: EmbedSensesService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The description as a point, through one embedding call. */
  private async embedDescription(description: string): Promise<number[]> {
    const { output } = await this.model.embed([description], {
      dimensions: EMBEDDING_COLUMN_WIDTH,
    });

    const [vector] = output.vectors;

    if (vector?.length !== EMBEDDING_COLUMN_WIDTH) {
      throw new EmbeddingWidthError(vector?.length ?? 0);
    }

    return vector;
  }

  /** Why nothing matched: no sense is embedded by the model, or no morpheme is near. */
  private async emptyReason(): Promise<"no-embeddings" | "no-matches"> {
    const [row] = await this.dataSource.query<{ present: boolean }[]>(
      ANY_EMBEDDING_SQL,
      [this.model.embeddingModel, EMBEDDING_COLUMN_WIDTH],
    );

    return row?.present === true ? "no-matches" : "no-embeddings";
  }

  /** The best affixes by induced centroid and by dictionary entry, one best sense each. */
  private async matchAffixes(
    point: number[],
    language: string,
    count: number,
  ): Promise<MatchedAffix[]> {
    return this.dataSource.transaction(async (manager) => {
      await manager.query(SEARCH_SETTINGS_SQL, [String(AFFIX_SCAN_WIDTH)]);

      return manager.query<MatchedAffix[]>(AFFIX_MATCHES_SQL, [
        this.embedSenses.vectorLiteral(point),
        this.model.embeddingModel,
        language,
        count,
      ]);
    });
  }

  /** The best root morphemes among the senses nearest the point. */
  private async matchRoots(
    point: number[],
    input: {
      count: number;
      language: string;
      partOfSpeech: string | undefined;
    },
  ): Promise<MatchedRoot[]> {
    const scan = Math.min(
      MAXIMUM_POOL,
      Math.max(CANDIDATE_COUNT, input.count * ROOT_SCAN_FACTOR),
    );
    const found = await this.similarSenses.findSimilar({
      count: scan,
      partOfSpeech: input.partOfSpeech,
      point,
      pool: scan,
    });

    if (found.length === 0) {
      return [];
    }

    return this.dataSource.query<MatchedRoot[]>(ROOT_MATCHES_SQL, [
      found.map(({ senseId }) => senseId),
      found.map(({ similarity }) => similarity),
      AFFIX_PARTS_OF_SPEECH,
      input.language,
      input.count,
    ]);
  }

  // 🌎 Public Methods

  /**
   * The root and affix morphemes nearest the description, best first, one best
   * sense each. A `ZodError` refuses bad input or an unset embedding model.
   */
  async matchMorphemes(input: MatchMorphemesInput): Promise<MorphemeMatches> {
    const { affixCount, description, language, partOfSpeech, rootCount } =
      matchMorphemesInputSchema.parse(input);
    const point = await this.embedDescription(description);
    const roots = await this.matchRoots(point, {
      count: rootCount,
      language,
      partOfSpeech,
    });
    const affixes = await this.matchAffixes(point, language, affixCount);
    const empty = roots.length === 0 && affixes.length === 0;

    return {
      affixes,
      reason: empty ? await this.emptyReason() : null,
      roots,
    };
  }
}
