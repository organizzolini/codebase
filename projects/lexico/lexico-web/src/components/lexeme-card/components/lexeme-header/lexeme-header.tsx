import { CardDescription, CardHeader, CardTitle } from "@codebase/presentation";

import { LexemeMatch } from "./components/lexeme-match/lexeme-match";
import { useLexemeHeader } from "./hooks/use-lexeme-header/use-lexeme-header";

import type {
  LexemeInflection,
  LexemeMatchInfo,
} from "../../lexeme-card.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The properties LexemeHeader accepts.
 */
export interface LexemeHeaderProperties {
  className?: string;
  inflection?: LexemeInflection | null | undefined;
  lemma: string;
  match?: LexemeMatchInfo | undefined;
  partOfSpeech: string;
  principalParts: string[];
}

// 🧩 Component

/**
 * A lexeme card's top: its principal parts or lemma over its part of speech and inflection, beside how a search matched, if one did.
 */
export function LexemeHeader(
  properties: Readonly<LexemeHeaderProperties>,
): ReactNode {
  const { className, inflection, lemma, match, partOfSpeech, principalParts } =
    properties;

  // 🪝 Hooks
  const { describeInflection } = useLexemeHeader();

  // 🏗 Setup
  const title = principalParts.length === 0 ? lemma : principalParts.join(", ");
  // The API names parts of speech in camel case, such as `properNoun`.
  const partOfSpeechWords = partOfSpeech
    .replaceAll(/([A-Z])/gu, " $1")
    .toLowerCase();
  const details = [
    partOfSpeechWords,
    ...describeInflection(partOfSpeech, inflection),
  ];

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="lexeme-header"
    >
      {match !== undefined && (
        <LexemeMatch
          className="absolute top-3 right-3"
          match={match}
        />
      )}
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{details.join(", ")}</CardDescription>
      </CardHeader>
    </div>
  );
}
