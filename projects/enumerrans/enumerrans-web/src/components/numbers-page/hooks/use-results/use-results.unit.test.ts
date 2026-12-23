import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, onTestFinished, vi } from "vitest";

import { CATALOG } from "../../../../../testing/numbers-catalog";
import { DEFAULT_SELECTING } from "../../numbers-page.constants";

import { useResults } from "./use-results";

import type { LevelQuery } from "../../../../graphql/generated/operations";
import type { NumbersState } from "../../numbers-page.types";

const VALUE: NumbersState = { display: [], layout: "list" };
const ANSWER: LevelQuery = {
  level: { headings: [], pageInfo: { page: 1, size: 50, total: 0 } },
};

/** Puts a heading of each path key on the page. */
function drawHeadings(paths: readonly string[]): void {
  document.body.replaceChildren(
    ...paths.map((path) => {
      const heading = document.createElement("button");
      heading.dataset["headingPath"] = path;

      return heading;
    }),
  );
}

describe(useResults, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useResults(CATALOG, VALUE));

    expect(result.current).toStrictEqual({
      defaults: { depth: 0, selecting: DEFAULT_SELECTING, sorting: undefined },
      handleTotal: expect.any(Function),
      results: {
        drawn: new Map(),
        kept: new Set(),
        levels: new Map(),
        numbers: new Map(),
      },
      shown: {
        ...VALUE,
        selecting: DEFAULT_SELECTING,
        sorting: undefined,
      },
      total: undefined,
    });
  });

  it("keeps a total across a page turn, not across another query", () => {
    const { rerender, result } = renderHook(
      ({ value }) => useResults(CATALOG, value),
      { initialProps: { value: VALUE } },
    );

    act(() => {
      result.current.handleTotal(60);
    });
    rerender({ value: { ...VALUE, pagination: { page: 2, size: 50 } } });

    expect(result.current.total).toBe(60);

    rerender({ value: { ...VALUE, viewing: { view: "by-parity" } } });

    expect(result.current.total).toBeUndefined();
  });

  it.each([
    ["a filter change", { filtering: { rules: [] } }, []],
    ["a second resize", { pagination: { page: 1, size: 100 } }, ["second"]],
  ])(
    "scrolls after %s only to what that asked for",
    (_what, change, expected) => {
      vi.useFakeTimers();
      onTestFinished(() => {
        vi.useRealTimers();
      });
      const scrollIntoView = vi.fn<Element["scrollIntoView"]>();
      Element.prototype.scrollIntoView = scrollIntoView;
      drawHeadings(["first", "second"]);
      const { rerender, result } = renderHook(
        ({ value }) => useResults(CATALOG, value),
        { initialProps: { value: VALUE } },
      );
      const { kept, levels } = result.current.results;
      const read: NonNullable<ReturnType<typeof levels.get>> = {
        promise: Promise.resolve(ANSWER),
      };
      levels.set("level", read);
      const resized = { ...VALUE, pagination: { page: 1, size: 25 } };

      kept.add("first");
      rerender({ value: resized });
      for (const path of expected) kept.add(path);
      rerender({ value: { ...resized, ...change } });
      read.data = ANSWER;
      vi.advanceTimersByTime(200);

      expect(
        scrollIntoView.mock.contexts.map(
          (heading) => (heading as HTMLElement).dataset["headingPath"],
        ),
      ).toStrictEqual(expected);
    },
  );

  it("forgets the scroll once unmounted", () => {
    vi.useFakeTimers();
    onTestFinished(() => {
      vi.useRealTimers();
    });
    drawHeadings(["first"]);
    const { rerender, result, unmount } = renderHook(
      ({ value }) => useResults(CATALOG, value),
      { initialProps: { value: VALUE } },
    );

    result.current.results.kept.add("first");
    rerender({ value: { ...VALUE, pagination: { page: 1, size: 25 } } });
    unmount();

    expect(vi.getTimerCount()).toBe(0);
  });
});
