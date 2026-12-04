import { describe, expect, it } from "vitest";

import {
  EMOJI_CHECK_EXPRESSION,
  RANK_NUMBER_TRANSFORMER,
  SLUG_CHECK_EXPRESSION,
  SYMBOL_CHECK_EXPRESSION,
} from "./shared-columns.constants";

// 🧪 Tests

describe("shared column constants", () => {
  it("states each check against its own column", () => {
    expect(SLUG_CHECK_EXPRESSION).toMatch(/^"slug" ~ /);
    expect(EMOJI_CHECK_EXPRESSION).toMatch(/^"emoji" ~ /);
    expect(SYMBOL_CHECK_EXPRESSION).toMatch(/^"symbol" ~ /);
  });

  it("reads a bigint rank as a number and passes a missing one through", () => {
    expect(RANK_NUMBER_TRANSFORMER.from("42")).toBe(42);
    expect(RANK_NUMBER_TRANSFORMER.from(null)).toBeNull();
    expect(RANK_NUMBER_TRANSFORMER.to(42)).toBe(42);
  });
});
