import { useMemo } from "react";

import {
  DECLINED_PARTS_OF_SPEECH,
  NOMINAL_PARTS_OF_SPEECH,
} from "../../../components/lexeme/lexeme-header/lexeme-header.constants";

import type { LexemeInflection } from "../../../components/lexeme/lexeme-header/lexeme-header.types";
import type { UseLexemeHeaderResult } from "./use-lexeme-header.types";

// 🧩 Hook

/**
 * Describes a lexeme's inflection by its part of speech.
 */
export function useLexemeHeader(): UseLexemeHeaderResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /** A verb's conjugation and the entry's notes. */
    const describeVerb = (
      inflection: LexemeInflection,
    ): (null | string | undefined)[] => {
      const [, ...notes] = (inflection.other ?? "").split(", ");

      return [
        inflection.conjugation ? `${inflection.conjugation} conjugation` : "",
        ...notes,
      ];
    };
    /**
     * The case a preposition takes.
     */
    const describePreposition = (
      inflection: LexemeInflection,
    ): (null | string | undefined)[] => {
      return [inflection.case ? `with ${inflection.case}` : ""];
    };
    /**
     * A noun's declension and gender.
     */
    const describeNoun = (
      inflection: LexemeInflection,
    ): (null | string | undefined)[] => {
      return [
        inflection.declension ? `${inflection.declension} declension` : "",
        inflection.gender,
      ];
    };
    /**
     * An adjective's declension and degree.
     */
    const describeDeclined = (
      inflection: LexemeInflection,
    ): (null | string | undefined)[] => {
      return [
        inflection.declension ? `${inflection.declension} declension` : "",
        inflection.degree,
      ];
    };
    /**
     * An adverb's type and degree.
     */
    const describeAdverb = (
      inflection: LexemeInflection,
    ): (null | string | undefined)[] => {
      return [inflection.adverbType, inflection.degree];
    };
    /**
     * What the entry notes about a part of speech that has no inflection of its own.
     */
    const describeOther = (
      inflection: LexemeInflection,
    ): (null | string | undefined)[] => {
      return [inflection.other];
    };
    /**
     * How to describe the inflection of a part of speech, or its plain details when it has no inflection of its own.
     */
    const findDescriber = (
      partOfSpeech: string,
    ): ((inflection: LexemeInflection) => (null | string | undefined)[]) => {
      if (DECLINED_PARTS_OF_SPEECH.has(partOfSpeech)) {
        return describeDeclined;
      }

      if (NOMINAL_PARTS_OF_SPEECH.has(partOfSpeech)) {
        return describeNoun;
      }

      switch (partOfSpeech) {
        case "adverb": {
          return describeAdverb;
        }
        case "preposition": {
          return describePreposition;
        }
        case "verb": {
          return describeVerb;
        }
        default: {
          return describeOther;
        }
      }
    };
    /** What an inflection says about a lexeme, empty fields left out. */
    const describeInflection = (
      partOfSpeech: string,
      inflection: LexemeInflection | null | undefined,
    ): string[] => {
      if (inflection === null || inflection === undefined) {
        return [];
      }

      const describe = findDescriber(partOfSpeech);

      return describe(inflection).filter(
        (detail): detail is string =>
          detail !== null && detail !== undefined && detail !== "",
      );
    };

    return {
      describeAdverb,
      describeDeclined,
      describeInflection,
      describeNoun,
      describePreposition,
      describeVerb,
    };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
