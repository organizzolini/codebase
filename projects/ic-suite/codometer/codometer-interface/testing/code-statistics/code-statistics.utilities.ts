import { EMPTY_CODE_STATISTICS_RESULT } from "../../src";

import type { CodeStatisticsResult } from "../../src";

// 🌎 Public Functions

/**
 * Builds a zeroed statistics report, so tests asserting on the whole report survive new statistics.
 */
export function buildCodeStatistics(
  overrides: Partial<CodeStatisticsResult> = {},
): CodeStatisticsResult {
  return { ...structuredClone(EMPTY_CODE_STATISTICS_RESULT), ...overrides };
}

// 🔏 Private Functions
