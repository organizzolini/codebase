// 🏷️ Types

import type { composeCoinagesInputSchema } from "./compose-coinages.constants";
import type { MorphemeKind } from "@codebase/sempientor-db";
import type { z } from "zod";

/** An affix sense and the parts of speech it takes and gives. */
export interface AffixSenseProfile {
  /** The affix the sense belongs to. */
  readonly affixId: string;

  /** The spelling of the affix, without hyphens. */
  readonly form: string;

  /** The affix's kind of position, prefix or suffix. */
  readonly kind: string;

  /** The sense's place among its affix's senses. */
  readonly position: number;

  /** Parts of speech of the words the sense forms. */
  readonly produces: string[];

  /** Parts of speech of the bases the sense attaches to. */
  readonly selects: string[];

  /** The sense. */
  readonly senseId: string;

  /** How many attested occurrences realize the sense. */
  readonly weight: number;
}

/** A root a sense may be applied to. */
export interface Base {
  readonly form: string;
  readonly morphemeId: string;
}

/** A coinage's text: its form and the description built from its parts. */
export interface CoinageDescription {
  readonly coinageId: string;
  readonly description: string;
  readonly form: string;

  /** The forms of the coinage's roots, whose own senses are no blocker. */
  readonly rootForms: readonly string[];
}

/** What a composition run may be told. */
export type ComposeCoinagesInput = z.input<typeof composeCoinagesInputSchema>;

/** What one composition run did. */
export interface ComposeCoinagesSummary {
  /** Readings the run added to the survey. */
  readonly coinagesCreated: number;

  /** Readings the survey holds after the run. */
  readonly coinagesTotal: number;

  /** The survey the readings belong to. */
  readonly surveyId: string;
}

/** A candidate form and its parts, in word order. */
export interface Derivation {
  readonly form: string;

  readonly parts: DerivationPart[];
  /** Parts of speech the form offers the next affix. */
  readonly produces: readonly string[];
}

/** A root or affix of a derivation, with its sense. */
export interface DerivationPart {
  /** The affix, null for a root. */
  readonly affixId: null | string;
  readonly position: number;

  /** The root morpheme, null for an affix. */
  readonly rootId: null | string;
  readonly senseId: null | string;
}

/** What describes a part: its definition or root glosses. */
export interface PartDescription {
  /** The definition of the affix sense applied, null for a root. */
  readonly definition: null | string;
  readonly form: string;

  /** Glosses of the words spelled as the root, empty for an affix. */
  readonly glosses: readonly string[];
  readonly kind: MorphemeKind;
}

/** One part of a coinage with what describes it. */
export interface PartRow extends PartDescription {
  readonly coinageId: string;
}

/** One reading: a base and the sense applied to it. */
export interface Reading {
  readonly base: ReadingBase;
  readonly breaksSpelling: boolean;
  readonly form: string;
  readonly matches: boolean;
  readonly partsKey: string;
  readonly sense: ReadingSense;
}

/** A whole-word root, with its parts of speech. */
export interface ReadingBase {
  readonly form: string;
  readonly morphemeId: string;
  readonly partsOfSpeech: string[];
}

/** A sense of a prefix or suffix morpheme, as readings apply it. */
export interface ReadingSense {
  readonly form: string;
  readonly kind: string;
  readonly morphemeId: string;
  readonly position: number;
  readonly selects: string[];
  readonly senseId: string;
}
