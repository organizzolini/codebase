import { Injectable } from "@nestjs/common";

import { DataSource } from "@codebase/sempientor-db";

import {
  DESCRIPTION_PARTS_SQL,
  ROOT_GLOSS_LIMIT,
} from "../assay-candidates/modules/block-meaning/block-meaning.constants";

import { COINAGES_SQL } from "./render-dictionary.constants";
import {
  groupHeadwords,
  renderDictionary,
} from "./render-dictionary.utilities";

import type { PartRow } from "../assay-candidates/modules/block-meaning/block-meaning.types";
import type { CoinageRow, RenderedDictionary } from "./render-dictionary.types";

/**
 * Renders every recorded coinage as a Markdown dictionary, alphabetical by
 * word, each with its definitions and the parts that compose it. It only reads
 * and writes no time or id, so the same coinages render the same text.
 */
@Injectable()
export class RenderDictionaryService {
  // 🏗 Dependency Injection

  constructor(private readonly dataSource: DataSource) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** The dictionary text and its counts; an empty dictionary says so. */
  async renderDictionary(): Promise<RenderedDictionary> {
    const coinages = await this.dataSource.query<CoinageRow[]>(COINAGES_SQL);
    const rows = await this.dataSource.query<PartRow[]>(DESCRIPTION_PARTS_SQL, [
      coinages.map(({ candidateId }) => candidateId),
      ROOT_GLOSS_LIMIT,
    ]);
    const headwords = groupHeadwords(coinages, rows);

    return {
      count: coinages.length,
      headwords: headwords.length,
      text: renderDictionary(headwords, coinages.length),
    };
  }
}
