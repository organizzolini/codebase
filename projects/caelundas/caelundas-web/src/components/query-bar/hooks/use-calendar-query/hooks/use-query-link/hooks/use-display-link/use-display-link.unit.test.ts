import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useStatedQuery } from "@codebase/presentation";

import { useDisplayLink } from "./use-display-link";

const { toDisplaySearch, toShownDisplay } = renderHook(() => useDisplayLink())
  .result.current;

const { toTickedDisplay } = renderHook(() => useStatedQuery()).result.current;

describe(useDisplayLink, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useDisplayLink());

    expect(result.current).toStrictEqual({
      toDisplaySearch: expect.any(Function),
      toShownDisplay: expect.any(Function),
    });
  });

  it("ticks only what the layout offers", () => {
    expect(
      toShownDisplay({ display: ["colors", "compare"] }, "table", undefined),
    ).toStrictEqual(["colors"]);
  });

  it("keeps the link's display when the strip hands over what is shown", () => {
    const previous = { display: ["colors", "compare"] } as const;

    expect(
      toDisplaySearch({ display: [...previous.display] }, ["colors"], {
        attributes: [],
        layout: "table",
        toTickedDisplay,
      }),
    ).toStrictEqual(["colors", "compare"]);
  });
});
