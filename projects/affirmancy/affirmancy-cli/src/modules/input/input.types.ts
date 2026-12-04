// 🏷️ Types

import type { COMMAND_FLAGS } from "../../affirmancy-cli.constants";
import type { ThreadKind, ThreadViewFormat } from "@codebase/affirmancy-core";
import type { SubjectReference } from "@codebase/affirmancy-db";

/** The flags `generate-affirmations` was given on the command line. */
export interface GenerateAffirmationsFlags {
  /** Grammar ids to write for. */
  readonly grammar?: readonly string[];

  /** Subject slugs, optionally `<type>/<subject>`. */
  readonly subject?: readonly string[];

  /** Subject types. */
  readonly type?: readonly string[];
}

/** What `generate-affirmations` works from once every input is resolved. */
export interface GenerateAffirmationsInput {
  /** Grammar ids to write for; every grammar when absent. */
  readonly grammarIds?: readonly string[];

  /** The chosen subjects, without repeats. */
  readonly subjects: readonly SelectedSubject[];
}

/** The long name of any flag a command takes, such as `limit`. */
export type InputFlag =
  (typeof COMMAND_FLAGS)[keyof typeof COMMAND_FLAGS][number];

/** A subject a command chose: its reference, name and slug. */
export interface SelectedSubject extends SubjectReference {
  readonly name: string;
  readonly slug: string;
}

/**
 * A command's subject flags; a subject slug may be qualified as
 * `<type>/<subject>`.
 */
export interface SubjectSelectors {
  /** Subject slugs, each optionally qualified as `<type>/<subject>`. */
  readonly subjectSlugs: readonly string[];

  /** Subject types: every subject of each, in `rank`. */
  readonly typeNames: readonly string[];
}

/** The flags `thread` was given on the command line. */
export interface ThreadFlags {
  /** The text to print, as given. */
  readonly format?: string;

  /** Also print the model messages of every step. */
  readonly messages?: boolean;
}

/** What `thread` works from once every input is resolved. */
export interface ThreadInput {
  /** The text to print. */
  readonly format: ThreadViewFormat;

  /** Whether to print the model messages of every step. */
  readonly includeMessages: boolean;
}

/** The flags `threads` was given on the command line. */
export interface ThreadsFlags {
  /** Only threads of this kind, as given. */
  readonly kind?: string;

  /** How many threads at most, as given. */
  readonly limit?: string;

  /** Only threads of the subject with this slug. */
  readonly subject?: string;
}

/** What `threads` works from once every input is resolved. */
export interface ThreadsInput {
  /** Only threads of this kind. */
  readonly kind?: ThreadKind;

  /** How many threads at most. */
  readonly limit: number;

  /** Only threads of the subject with this slug. */
  readonly subjectSlug?: string;
}
