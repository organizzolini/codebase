// 🏷️ Types

/** When a subject was last checked, and how long it surely stays quiet. */
export interface QuietCheck {
  /** The minute checked, in milliseconds. */
  at: number;
  /** Within this many milliseconds of it, nothing about the subject changes. */
  quiet: number;
}
