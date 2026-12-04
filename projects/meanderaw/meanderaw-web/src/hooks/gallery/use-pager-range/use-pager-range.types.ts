// 🏷️ Types

/**
 * Words the range the pages showing cover.
 */
export interface UsePagerRangeResult {
  /**
   * Words the range the pages showing cover: "1 to 48 of 182,397".
   */
  describeRange: (
    range: Readonly<{
      first: number;
      last: number;
      size: number;
      total: number;
    }>,
  ) => string;
  // TODO: Declare what the hook returns.
}
