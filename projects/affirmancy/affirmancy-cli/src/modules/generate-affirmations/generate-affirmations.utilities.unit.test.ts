import { describe, expect, it } from "vitest";

import { describeFailedSubject } from "./generate-affirmations.utilities";

import type { SelectedSubject } from "../input/input.types";

describe("generate-affirmations utilities", () => {
  describe(describeFailedSubject, () => {
    it("names the subject as type and slug", () => {
      const subject = {
        name: "Queen of Cups",
        slug: "queen-of-cups",
        subjectType: "tarot-card",
      } as unknown as SelectedSubject;

      expect(describeFailedSubject(subject, new Error("boom"))).toStrictEqual({
        subject: "tarot-card/queen-of-cups",
      });
    });
  });
});
