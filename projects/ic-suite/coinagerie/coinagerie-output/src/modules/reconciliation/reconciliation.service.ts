import { Injectable } from "@nestjs/common";

import type { Disagreement } from "./reconciliation.types";
import type { Glossary } from "@coinagerie/interface";

/**
 * Sets a glossary against the codebase's vocabulary: finds where they disagree,
 * and reconciles one to the other. Only words count: an empty definition is
 * never a disagreement.
 */
@Injectable()
export class ReconciliationService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** The words missing from the glossary and the words stale in it. */
  findDisagreement(words: string[], glossary: Glossary): Disagreement {
    const vocabulary = new Set(words);

    return {
      missing: words.filter((word) => !glossary.has(word)).toSorted(),
      stale: [...glossary.keys()]
        .filter((word) => !vocabulary.has(word))
        .toSorted(),
    };
  }

  /**
   * The glossary `--write` leaves: exactly the vocabulary, sorted, keeping each kept word's definition. Stale words go with theirs.
   */
  reconcile(words: string[], glossary: Glossary): Glossary {
    return new Map(
      words.toSorted().map((word) => [word, glossary.get(word) ?? ""]),
    );
  }
}
