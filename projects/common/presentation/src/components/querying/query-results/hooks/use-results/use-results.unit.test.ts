import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, onTestFinished, vi } from "vitest";

import { createQueryClient } from "../../../query-client/query-client.utilities";
import { withClient } from "../../query-results.fixtures";

import { useResults } from "./use-results";

import type { QueryState } from "../../../query-bar/query-bar.types";

const VALUE: QueryState = { display: [], layout: "list" };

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
  it("returns its result, the same memory on every render", () => {
    const { rerender, result } = renderHook(() => useResults(VALUE), {
      wrapper: withClient(),
    });
    const { results } = result.current;

    expect(Object.keys(result.current)).toStrictEqual([
      "onTotal",
      "results",
      "total",
    ]);
    expect([results.drawn.size, results.kept.size]).toStrictEqual([0, 0]);

    rerender();

    expect(result.current.results).toBe(results);
  });

  it("keeps a total across a page turn, not across another query", () => {
    const { rerender, result } = renderHook(({ value }) => useResults(value), {
      initialProps: { value: VALUE },
      wrapper: withClient(),
    });

    act(() => {
      result.current.onTotal(60);
    });
    rerender({ value: { ...VALUE, pagination: { page: 2, size: 50 } } });

    expect(result.current.total).toBe(60);

    rerender({ value: { ...VALUE, viewing: { view: "other" } } });

    expect(result.current.total).toBeUndefined();
  });

  it("tells a changed query's total though it equals the last", () => {
    const { rerender, result } = renderHook(({ value }) => useResults(value), {
      initialProps: { value: VALUE },
      wrapper: withClient(),
    });
    act(() => {
      result.current.onTotal(60);
    });
    rerender({ value: { ...VALUE, selecting: { attributes: ["weight"] } } });

    expect(result.current.total).toBeUndefined();

    act(() => {
      result.current.onTotal(60);
    });

    expect(result.current.total).toBe(60);
  });

  it.each([
    ["a filter change", { filtering: { rules: [] } }, []],
    ["a second resize", { pagination: { page: 1, size: 100 } }, ["second"]],
  ])(
    "scrolls after %s only to what that asked for",
    async (_what, change, expected) => {
      vi.useFakeTimers();
      onTestFinished(() => {
        vi.useRealTimers();
      });
      // jsdom has none, so there is none to spy on, and removing it restores.
      const scrollIntoView = vi.fn<Element["scrollIntoView"]>();
      Element.prototype.scrollIntoView = scrollIntoView;
      onTestFinished(() => {
        Reflect.deleteProperty(Element.prototype, "scrollIntoView");
      });
      drawHeadings(["first", "second"]);
      const client = createQueryClient();
      const { rerender, result } = renderHook(
        ({ value }) => useResults(value),
        { initialProps: { value: VALUE }, wrapper: withClient(client) },
      );
      const { kept } = result.current.results;
      let answer = (): void => {};
      void client.query({
        queryFn: async () =>
          new Promise<number>((resolve) => {
            answer = () => resolve(0);
          }),
        queryKey: ["items", "levels"],
      });
      const resized = { ...VALUE, pagination: { page: 1, size: 25 } };

      kept.add("first");
      rerender({ value: resized });
      for (const path of expected) kept.add(path);
      rerender({ value: { ...resized, ...change } });
      answer();
      await vi.advanceTimersByTimeAsync(200);

      expect(
        scrollIntoView.mock.contexts.map((heading) =>
          heading instanceof HTMLElement
            ? heading.dataset["headingPath"]
            : undefined,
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
      ({ value }) => useResults(value),
      { initialProps: { value: VALUE }, wrapper: withClient() },
    );

    result.current.results.kept.add("first");
    rerender({ value: { ...VALUE, pagination: { page: 1, size: 25 } } });
    unmount();

    expect(vi.getTimerCount()).toBe(0);
  });
});
