import type { ReaderText } from "../../../../reader.types";
import type { ReaderFact } from "../../reader-header.types";

// 🏷️ Types

/**
 * Lists the facts a reader's header shows.
 */
export interface UseReaderHeaderResult {
  /** The facts the header shows, each left out when empty. */
  describeFacts: (text: Readonly<ReaderText>) => ReaderFact[];
  // TODO: Declare what the hook returns.
}
