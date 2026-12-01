import { DEFAULT_FILTER_LABELS } from "@codebase/presentation";

import type { CascaderLabels } from "@codebase/presentation";

// ♟️ Constants

/**
 * The filter's words, under the cascader's key names.
 */
export const LABELS: Partial<CascaderLabels> = {
  back: DEFAULT_FILTER_LABELS.back,
  empty: DEFAULT_FILTER_LABELS.empty,
};

export const NOTHING = (): void => {};

/**
 * What a row's box is, so a press elsewhere on the row is its name's.
 */
export const BOX_SELECTOR =
  '[data-slot="cascader-item-checkbox"], [data-slot="cascader-item-radio"]';
