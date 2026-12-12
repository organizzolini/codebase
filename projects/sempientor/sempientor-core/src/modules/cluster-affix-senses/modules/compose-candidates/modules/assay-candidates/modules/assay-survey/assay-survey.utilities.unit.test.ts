import { describe, expect, it } from "vitest";

import { EMPTY_MEANING } from "./assay-survey.constants";
import { addPage } from "./assay-survey.utilities";

import type { BlockMeaningSummary } from "../block-meaning/block-meaning.types";

/** A page that judged two candidates and failed one, naming a blocker. */
const PAGE: BlockMeaningSummary = {
  blocked: [{ candidateId: "a", form: "unnew", senseIds: ["s"] }],
  embedRequests: 1,
  failed: 1,
  judgeRequests: 2,
  lastForm: "unnew",
  model: "model",
  passed: 1,
  pending: 3,
  quotaExhausted: false,
  unjudged: 1,
  unsearched: 0,
  version: "version",
};

describe(addPage, () => {
  it("adds a page to a run that has taken none", () => {
    expect(addPage(EMPTY_MEANING, PAGE)).toStrictEqual({
      blocked: PAGE.blocked,
      embedRequests: 1,
      failed: 1,
      judgeRequests: 2,
      model: "model",
      pages: 1,
      passed: 1,
      pending: 3,
      unjudged: 1,
      unsearched: 0,
      version: "version",
    });
  });

  it("adds every count and keeps every blocker over two pages", () => {
    const second = {
      ...PAGE,
      blocked: [{ candidateId: "b", form: "unsinge", senseIds: ["t"] }],
      unsearched: 2,
    };
    const total = addPage(addPage(EMPTY_MEANING, PAGE), second);

    expect(total).toMatchObject({
      embedRequests: 2,
      failed: 2,
      judgeRequests: 4,
      pages: 2,
      pending: 6,
      unsearched: 2,
    });
    expect(total.blocked.map(({ form }) => form)).toStrictEqual([
      "unnew",
      "unsinge",
    ]);
  });
});
