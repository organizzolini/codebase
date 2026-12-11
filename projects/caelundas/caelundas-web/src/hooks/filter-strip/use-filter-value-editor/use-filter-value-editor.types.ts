// 🏷️ Types

import type { EventFilterValue } from "../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type { KeyboardEvent } from "react";

/**
 * The value being edited and how it is written.
 */
export interface UseFilterValueEditorOptions {
  /**
   * How many values the rule holds: one, or the two ends of a range.
   */
  count: 1 | 2;
  /**
   * Days, numbers or text.
   */
  kind: "date" | "number" | "text";
  /**
   * The most a number input takes; a larger number is written as this.
   */
  maximum?: number | undefined;
  /**
   * The least a number input takes; a smaller number is written as this.
   */
  minimum?: number | undefined;
  onApply: (value: EventFilterValue) => void;
  value: EventFilterValue | undefined;
}

/**
 * The text of each input and what editing and applying do.
 */
export interface UseFilterValueEditorResult {
  /**
   * Writes the texts as the rule's value.
   */
  handleApply: () => void;
  /**
   * Sets the text of one input.
   */
  handleChange: (index: number, text: string) => void;
  /**
   * Applies on Enter.
   */
  handleKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void;
  /**
   * The text of each input.
   */
  texts: readonly string[];
}
