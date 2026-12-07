import type {
  WordCandidate,
  WordCardLookup,
  WordCardReading,
  WordCardStatus,
} from "../../../components/reader/word-card/word-card.types";

// 🏷️ Types

/**
 * Chooses, words and lists the readings of a word card.
 */
export interface UseWordCardResult {
  /** The reading the card shows: the only one, or the chosen. */
  chooseCandidate: (
    candidates: null | WordCandidate[],
    chosen: null | number,
  ) => undefined | WordCandidate;
  /** The status line to show instead of readings, or null. */
  describeStatus: (
    candidates: null | WordCandidate[],
    hasFailed: boolean,
  ) => null | WordCardStatus;
  /**
   * The attributes that light up a word.
   */
  highlightProperties: (isHighlighted: boolean) => {
    className?: string;
    "data-highlighted"?: "true";
  };
  /** Numbers each reading with its position and a unique key. */
  listReadings: (candidates: WordCandidate[]) => WordCardReading[];
  /** What the history keeps of a finished lookup: reading or note. */
  summarizeLookup: (
    candidates: null | WordCandidate[],
    hasFailed: boolean,
    chosen: null | number,
  ) => WordCardLookup;
  // TODO: Declare what the hook returns.
}
