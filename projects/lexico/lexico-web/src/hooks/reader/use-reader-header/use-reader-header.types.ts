import type { ReaderFact } from "../../../components/reader/reader-header/reader-header.types";
import type { ReaderText } from "../../../components/reader/reader-lines/reader-lines.types";

// 🏷️ Types

/**
 * Lists the facts a reader's header shows.
 */
export interface UseReaderHeaderResult {
  /** The facts the header shows, each left out when empty. */
  describeFacts: (text: Readonly<ReaderText>) => ReaderFact[];
  // TODO: Declare what the hook returns.
}
