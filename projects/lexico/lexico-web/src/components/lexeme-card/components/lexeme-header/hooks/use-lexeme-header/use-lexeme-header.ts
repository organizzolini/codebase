import { useCallback } from "react";

import { useLexemeWords } from "../../../../hooks/use-lexeme-words/use-lexeme-words";
import {
  DECLINED_PARTS_OF_SPEECH,
  NOMINAL_PARTS_OF_SPEECH,
} from "../../lexeme-header.constants";

import type { LexemeInflection } from "../../../../lexeme-card.types";
import type {
  LexemeHeadingSource,
  LexemeHeadingWords,
  UseLexemeHeaderResult,
} from "./use-lexeme-header.types";

// 🧩 Hook

/**
 * Words a lexeme's heading, and its inflection by its part of speech.
 */
export function useLexemeHeader(): UseLexemeHeaderResult {
  // 🪝 Hooks
  const { describePartOfSpeech } = useLexemeWords();

  // 🏗 Setup

  // 💪 Handlers
  const describeHeading = useCallback(
    ({
      inflection,
      lemma,
      partOfSpeech,
      principalParts,
    }: Readonly<LexemeHeadingSource>): LexemeHeadingWords => {
      const details = [
        describePartOfSpeech(partOfSpeech),
        ...describeInflection(partOfSpeech, inflection),
      ];

      return {
        details: details.join(", "),
        title: principalParts.length === 0 ? lemma : principalParts.join(", "),
      };
    },
    [describePartOfSpeech],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    describeAdverb,
    describeDeclined,
    describeHeading,
    describeInflection,
    describeNoun,
    describePreposition,
    describeVerb,
  };
}

// 🔏 Private Functions

/**
 * An adverb's type and degree.
 */
function describeAdverb(
  inflection: LexemeInflection,
): (null | string | undefined)[] {
  return [inflection.adverbType, inflection.degree];
}

/**
 * An adjective's declension and degree.
 */
function describeDeclined(
  inflection: LexemeInflection,
): (null | string | undefined)[] {
  return [
    inflection.declension ? `${inflection.declension} declension` : "",
    inflection.degree,
  ];
}

/** What an inflection says about a lexeme, empty fields left out. */
function describeInflection(
  partOfSpeech: string,
  inflection: LexemeInflection | null | undefined,
): string[] {
  if (inflection === null || inflection === undefined) {
    return [];
  }

  const describe = findDescriber(partOfSpeech);

  return describe(inflection).filter(
    (detail): detail is string =>
      detail !== null && detail !== undefined && detail !== "",
  );
}

/**
 * A noun's declension and gender.
 */
function describeNoun(
  inflection: LexemeInflection,
): (null | string | undefined)[] {
  return [
    inflection.declension ? `${inflection.declension} declension` : "",
    inflection.gender,
  ];
}

/**
 * What the entry notes about a part of speech that has no inflection of its own.
 */
function describeOther(
  inflection: LexemeInflection,
): (null | string | undefined)[] {
  return [inflection.other];
}

/**
 * The case a preposition takes.
 */
function describePreposition(
  inflection: LexemeInflection,
): (null | string | undefined)[] {
  return [inflection.case ? `with ${inflection.case}` : ""];
}

/** A verb's conjugation and the entry's notes. */
function describeVerb(
  inflection: LexemeInflection,
): (null | string | undefined)[] {
  const [, ...notes] = (inflection.other ?? "").split(", ");

  return [
    inflection.conjugation ? `${inflection.conjugation} conjugation` : "",
    ...notes,
  ];
}

/**
 * How to describe the inflection of a part of speech, or its plain details when it has no inflection of its own.
 */
function findDescriber(
  partOfSpeech: string,
): (inflection: LexemeInflection) => (null | string | undefined)[] {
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
}
