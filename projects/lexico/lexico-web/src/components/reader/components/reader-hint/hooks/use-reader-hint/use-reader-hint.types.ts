// 🏷️ Types

/**
 * Reads and marks the reader's dismissed hint.
 */
export interface UseReaderHintResult {
  /** Whether this browser dismissed the hint; false without storage. */
  isHintSeen: () => boolean;
  /** Remembers in this browser that the hint was dismissed. */
  markHintSeen: () => void;
  // TODO: Declare what the hook returns.
}
