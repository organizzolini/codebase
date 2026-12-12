import type { BlockMeaningSummary } from "../block-meaning/block-meaning.types";
import type { MeaningSummary } from "./assay-survey.types";

// 🌎 Public Functions

/** The run so far with one more page added to it. */
export function addPage(
  total: MeaningSummary,
  page: BlockMeaningSummary,
): MeaningSummary {
  return {
    blocked: [...total.blocked, ...page.blocked],
    embedRequests: total.embedRequests + page.embedRequests,
    failed: total.failed + page.failed,
    judgeRequests: total.judgeRequests + page.judgeRequests,
    model: page.model,
    pages: total.pages + 1,
    passed: total.passed + page.passed,
    pending: total.pending + page.pending,
    unjudged: total.unjudged + page.unjudged,
    unsearched: total.unsearched + page.unsearched,
    version: page.version,
  };
}

// 🔏 Private Functions
