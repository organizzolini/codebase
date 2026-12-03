import { describe, expect, it } from "vitest";

import { formatStartedAt, formatThreadTable } from "./threads.utilities";

import type { ThreadRow } from "@codebase/affirmancy-core";

const THREAD: ThreadRow = {
  categorySlug: "rune",
  kind: "affirmations",
  startedAt: new Date("2026-12-02T14:03:11.482Z"),
  status: "completed",
  stepCount: 12,
  subjectSlug: "fehu",
  threadId: "4b1f6f0e-6a53-4c43-a1c1-0f3d2f5b7a11",
  totalTokens: 6860,
};

describe("run table formatting", () => {
  describe(formatStartedAt, () => {
    it("drops the milliseconds", () => {
      expect(formatStartedAt(THREAD.startedAt)).toBe("2026-12-02T14:03:11Z");
    });
  });

  describe(formatThreadTable, () => {
    it("lines up the headings and every thread, numbers to the right", () => {
      expect(
        formatThreadTable([
          THREAD,
          {
            ...THREAD,
            categorySlug: "astrology-planet",
            kind: "semantic",
            status: "failed",
            stepCount: 1,
            subjectSlug: "mercury",
            threadId: "9d3c2b1a-0000-4000-8000-000000000001",
            totalTokens: 15,
          },
        ]),
      ).toStrictEqual([
        "THREAD ID                             KIND          SUBJECT                   STATUS     STARTED               STEPS  TOKENS",
        "4b1f6f0e-6a53-4c43-a1c1-0f3d2f5b7a11  affirmations  rune/fehu                 completed  2026-12-02T14:03:11Z     12    6860",
        "9d3c2b1a-0000-4000-8000-000000000001  semantic      astrology-planet/mercury  failed     2026-12-02T14:03:11Z      1      15",
      ]);
    });

    it("prints only the headings when there are no threads", () => {
      expect(formatThreadTable([])).toHaveLength(1);
    });
  });
});
