// 🏷️ Types

import type { CallidescopeComparison } from "@callidescope/interface";

/** What rendering a comparison reads. */
export interface RenderComparisonArguments {
  readonly comparison: CallidescopeComparison;
  /** The longest the markdown may be, reached by leaving whole rows out. */
  readonly maximumCharacters?: number | undefined;
}
