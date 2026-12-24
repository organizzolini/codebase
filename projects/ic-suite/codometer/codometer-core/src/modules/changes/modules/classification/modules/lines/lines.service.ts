import { Injectable } from "@nestjs/common";

/**
 * Compares two pieces of code line by line, for alikeness and for edit counts alike.
 */
@Injectable()
export class LinesService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** How much two codes hold, and how much of it both do, by `weigh`. */
  private compare(
    before: string,
    after: string,
    weigh: (line: string) => number,
  ): { after: number; before: number; shared: number } {
    const unmatched = new Map<string, number>();
    const totals = { after: 0, before: 0, shared: 0 };

    for (const line of before === "" ? [] : before.split("\n")) {
      unmatched.set(line, (unmatched.get(line) ?? 0) + 1);
      totals.before += weigh(line);
    }

    for (const line of after === "" ? [] : after.split("\n")) {
      const left = unmatched.get(line) ?? 0;
      totals.after += weigh(line);

      if (left > 0) {
        unmatched.set(line, left - 1);
        totals.shared += weigh(line);
      }
    }

    return totals;
  }

  /** A code's lines without their indentation. */
  private trimLines(code: string): string {
    return code
      .split("\n")
      .map((line) => line.trim())
      .join("\n");
  }

  /** A line's length; one of punctuation alone says nothing of its file. */
  private weighContent(line: string): number {
    return /[\p{L}\p{N}]/u.test(line) ? line.length : 0;
  }

  // 🌎 Public Methods

  /**
   * Whether at least half of the larger code is lines both have, by length as git weighs a rename, indentation and punctuation-only lines aside.
   */
  areAlike(before: string, after: string): boolean {
    const totals = this.compare(
      this.trimLines(before),
      this.trimLines(after),
      (line) => this.weighContent(line),
    );

    return (
      totals.shared > 0 &&
      totals.shared * 2 >= Math.max(totals.before, totals.after)
    );
  }

  /** Lines removed plus lines added, as git counts a file's edits. */
  countDiffering(before: string, after: string): number {
    const totals = this.compare(before, after, () => 1);

    return totals.before + totals.after - 2 * totals.shared;
  }
}
