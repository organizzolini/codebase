import { READING_JUDGE_INSTRUCTIONS } from "./assay-phases.constants";

import type { readingJudgmentsSchema } from "./assay-phases.constants";
import type { PendingReading, RatedReading } from "./assay-phases.types";
import type { z } from "zod";

// 🌎 Public Functions

/** The ratings the reply gave, by reading; one missing, repeated or outside the group is left out. */
export function applyReadingJudgments(
  group: readonly PendingReading[],
  output: z.output<typeof readingJudgmentsSchema>,
): RatedReading[] {
  const rated = new Map<string, RatedReading>();

  for (const { rating, reading, verdict } of output.judgments) {
    const found = group[reading - 1];

    if (found !== undefined && !rated.has(found.id)) {
      rated.set(found.id, { id: found.id, rating, verdict });
    }
  }

  return [...rated.values()];
}

/** The request for one group: the instructions, then each reading in its own numbered tag. */
export function readingPrompt(group: readonly PendingReading[]): string {
  return [
    READING_JUDGE_INSTRUCTIONS,
    ...group.map(
      (reading, index) =>
        `<reading n="${index + 1}">\n${readingText(reading)}\n</reading>`,
    ),
  ].join("\n\n");
}

// 🔏 Private Functions

/** The text on one line with no angle brackets, so it cannot open or close a tag. */
function plain(text: string): string {
  return text.replaceAll(/[\r\n]+/gu, " ").replaceAll(/[<>]/gu, "");
}

/** What the judge is shown of a reading. */
function readingText(reading: PendingReading): string {
  const nearest =
    reading.nearestLemma === null
      ? "Nearest existing word: none found"
      : `Nearest existing word: ${plain(reading.nearestLemma)} (similarity ${(reading.nearestSimilarity ?? 0).toFixed(2)})`;

  return [
    plain(reading.form),
    `Meaning: ${plain(reading.gloss ?? reading.form)}`,
    nearest,
  ].join("\n");
}
