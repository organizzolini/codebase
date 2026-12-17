// 🏷️ Types

/**
 * The handler that moves the day shown.
 */
export interface UseDateFilteringResult {
  /** Moves the day shown. */
  handleDateChange: (date: Date) => void;
}
