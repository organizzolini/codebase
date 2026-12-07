import { useMemo } from "react";

import type {
  WordCandidate,
  WordCardLookup,
  WordCardReading,
  WordCardStatus,
} from "../../../components/reader/word-card/word-card.types";
import type { UseWordCardResult } from "./use-word-card.types";

// 🧩 Hook

/**
 * Chooses, words and lists the readings of a word card.
 */
export function useWordCard(): UseWordCardResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /** The reading the card shows: the only one, or the chosen. */
    const chooseCandidate = (
      candidates: null | WordCandidate[],
      chosen: null | number,
    ): undefined | WordCandidate => {
      if (candidates === null) {
        return undefined;
      }
      if (candidates.length === 1) {
        return candidates[0];
      }
      return chosen === null ? undefined : candidates[chosen];
    };
    /** What the history keeps of a finished lookup: reading or note. */
    const summarizeLookup = (
      candidates: null | WordCandidate[],
      hasFailed: boolean,
      chosen: null | number,
    ): WordCardLookup => {
      const reading = chooseCandidate(candidates, chosen);

      if (reading !== undefined) {
        return {
          definition: reading.definition,
          form: reading.description,
          lexemeId: reading.lexemeId,
        };
      }
      if (hasFailed || candidates === null) {
        return { definition: null, form: "Lookup failed", lexemeId: null };
      }
      return {
        definition: null,
        form:
          candidates.length === 0
            ? "Not in the dictionary"
            : `${String(candidates.length)} possible readings`,
        lexemeId: null,
      };
    };
    /** Numbers each reading with its position and a unique key. */
    const listReadings = (candidates: WordCandidate[]): WordCardReading[] => {
      const seen = new Map<string, number>();

      return candidates.map((candidate, position) => {
        const base = `${candidate.lexemeId}-${candidate.description}`;
        const count = (seen.get(base) ?? 0) + 1;
        seen.set(base, count);

        return {
          candidate,
          key: count === 1 ? base : `${base}-${String(count)}`,
          position,
        };
      });
    };
    /**
     * The attributes that light up a word, or none when it is not highlighted.
     */
    const highlightProperties = (
      isHighlighted: boolean,
    ): {
      className?: string;
      "data-highlighted"?: "true";
    } => {
      return isHighlighted
        ? { className: "rounded-sm bg-accent", "data-highlighted": "true" }
        : {};
    };
    /** The status line to show instead of readings, or null. */
    const describeStatus = (
      candidates: null | WordCandidate[],
      hasFailed: boolean,
    ): null | WordCardStatus => {
      if (hasFailed) {
        return {
          isError: true,
          text: "Could not look up this word. Try again.",
        };
      }
      if (candidates === null) {
        return { isError: false, text: "Looking up the word…" };
      }
      if (candidates.length === 0) {
        return { isError: false, text: "This word is not in the dictionary." };
      }
      return null;
    };

    return {
      chooseCandidate,
      describeStatus,
      highlightProperties,
      listReadings,
      summarizeLookup,
    };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
