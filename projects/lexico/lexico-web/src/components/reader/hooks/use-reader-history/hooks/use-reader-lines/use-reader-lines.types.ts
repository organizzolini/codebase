import type { TextDraft } from "../../../../../../hooks/use-lookup-history/use-lookup-history.types";
import type { ReaderText } from "../../../../reader.types";

// 🏷️ Types

/**
 * Names a text and drafts its history entry.
 */
export interface UseReaderLinesResult {
  /** Names a text for a history entry: parent work, then title. */
  describeOrigin: (text: Readonly<ReaderText>) => string;
  /** What the history keeps of a text the reader opened. */
  textDraft: (text: Readonly<ReaderText>) => TextDraft;
  // TODO: Declare what the hook returns.
}
