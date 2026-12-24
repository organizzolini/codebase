import { Link } from "@tanstack/react-router";

import { toSearchQuery } from "../../../../../../../../../dictionary-page/dictionary-page.utilities";

import type { WordCandidate } from "../../word-card.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The properties WordDetail accepts.
 */
export interface WordDetailProperties {
  candidate: WordCandidate;
  className?: string;
}

// 🧩 Component

/**
 * The lemma, form, translations, and entry link of one candidate reading.
 */
export function WordDetail(
  properties: Readonly<WordDetailProperties>,
): ReactNode {
  const { candidate, className } = properties;

  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="word-detail"
    >
      <p className="font-medium">
        {candidate.lemma}{" "}
        <span className="font-normal text-muted-foreground">
          {candidate.partOfSpeech}
        </span>
      </p>
      <p className="text-muted-foreground">{candidate.description}</p>
      {candidate.translations.length === 0 ? null : (
        <ol
          aria-label="Translations"
          className="max-h-48 list-decimal space-y-0.5 overflow-y-auto pl-5"
        >
          {candidate.translations.map((translation, position) => (
            <li key={`${String(position)}-${translation}`}>{translation}</li>
          ))}
        </ol>
      )}
      <Link
        className="underline"
        search={toSearchQuery(candidate.lemma)}
        to="/dictionary"
      >
        Full entry
      </Link>
    </div>
  );
}
