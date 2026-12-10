import { Injectable } from "@nestjs/common";

import { DataSource } from "@codebase/sempientor-db";

import { DICTIONARY_ENTRIES_SQL } from "./render-dictionary.constants";
import { renderDictionary } from "./render-dictionary.utilities";

import type {
  DictionaryEntry,
  RenderedDictionary,
} from "./render-dictionary.types";

/**
 * Renders every recorded coinage as a Markdown dictionary, alphabetical by
 * word, each with its definition and the parts that compose it. It only reads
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

  /** The dictionary text and its entry count; an empty dictionary says so. */
  async renderDictionary(): Promise<RenderedDictionary> {
    const entries = await this.dataSource.query<DictionaryEntry[]>(
      DICTIONARY_ENTRIES_SQL,
    );

    return { count: entries.length, text: renderDictionary(entries) };
  }
}
