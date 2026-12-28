// 🏷️ Types

/**
 * What a failed load says of its link.
 */
export interface UseLinkErrorResult {
  /** Where the link is wrong and why; nothing for another failure. */
  fault: string | undefined;
}
