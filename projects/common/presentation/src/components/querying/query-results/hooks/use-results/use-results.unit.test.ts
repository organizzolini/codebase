import { act, renderHook } from "@testing-library/react";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, onTestFinished, vi } from "vitest";

import { createQueryClient } from "../../../query-client/query-client.utilities";
import { toPathKey } from "../../../query-link/query-link.utilities";
import { QueryResults } from "../../query-results";
import {
  CATALOG,
  COLUMNS,
  renderCard,
  renderCells,
  serveReads,
  withClient,
} from "../../query-results.fixtures";
import {
  toLevelOptions,
  toRowsOptions,
} from "../use-query-read/use-query-read.utilities";

import { useResults } from "./use-results";

import type { QueryState } from "../../../query-bar/query-bar.types";
import type { Item } from "../../query-results.fixtures";
import type { QueryClient } from "@tanstack/react-query";
import type { ReactNode } from "react";

const VALUE: QueryState = { display: [], layout: "list" };

/** Open headings, each on its second page of one row. */
const OPENED: QueryState = {
  display: [],
  grouping: { levels: ["color"] },
  layout: "list",
  open: { "color/blue": 2, "color/red": 2 },
  pagination: { page: 1, size: 2 },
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

/** Reads into a client what a query shows, by the options a loader uses. */
async function fill(client: QueryClient, value: QueryState): Promise<void> {
  const { readLevel, readRows } = serveReads();
  const settings = { noun: "items", readLevel, readRows, value };

  const depth = value.grouping?.levels?.length ?? 0;
  let paths: (readonly string[])[] = [[]];

  for (let reached = 0; reached < depth; reached += 1) {
    const opened: (readonly string[])[] = [];

    for (const path of paths) {
      const { headings } = await client.query(toLevelOptions(settings, path));

      for (const { filter } of headings) {
        const child = [...path, filter];

        if (value.open?.[toPathKey(child)] !== undefined) opened.push(child);
      }
    }
    paths = opened;
  }
  for (const path of paths) await client.query(toRowsOptions(settings, path));
}

describe(useResults, () => {
  it("returns its result, the same memory on every render", () => {
    const { rerender, result } = renderHook(() => useResults("items", VALUE), {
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
    const { rerender, result } = renderHook(
      ({ value }) => useResults("items", value),
      {
        initialProps: { value: VALUE },
        wrapper: withClient(),
      },
    );

    act(() => {
      result.current.onTotal(60);
    });
    rerender({ value: { ...VALUE, pagination: { page: 2, size: 50 } } });

    expect(result.current.total).toBe(60);

    rerender({ value: { ...VALUE, viewing: { view: "other" } } });

    expect(result.current.total).toBeUndefined();
  });

  it("tells a changed query's total though it equals the last", () => {
    const { rerender, result } = renderHook(
      ({ value }) => useResults("items", value),
      {
        initialProps: { value: VALUE },
        wrapper: withClient(),
      },
    );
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
        ({ value }) => useResults("items", value),
        {
          initialProps: { value: VALUE },
          wrapper: withClient(client),
        },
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
      ({ value }) => useResults("items", value),
      {
        initialProps: { value: VALUE },
        wrapper: withClient(),
      },
    );

    result.current.results.kept.add("first");
    rerender({ value: { ...VALUE, pagination: { page: 1, size: 25 } } });
    unmount();

    expect(vi.getTimerCount()).toBe(0);
  });

  it.each<[string, QueryState, string]>([
    ["rows", VALUE, "3"],
    ["headings", OPENED, "2"],
  ])(
    "counts the %s the client holds before any effect runs",
    async (_, value, total) => {
      const client = createQueryClient();
      await fill(client, value);
      const other: QueryState = { ...value, grouping: { levels: ["shape"] } };

      /** The total the query bar is first drawn with, of one query. */
      function Total(properties: { shown: QueryState }): ReactNode {
        return useResults("items", properties.shown).total ?? "unknown";
      }

      const drawTotal = (shown: QueryState): string =>
        renderToString(
          createElement(
            withClient(client),
            null,
            createElement(Total, { shown }),
          ),
        );

      expect(drawTotal(value)).toBe(total);
      expect(drawTotal(other)).toBe("unknown");
    },
  );

  it("counts the headings the client holds of a query its view groups", () => {
    const client = createQueryClient();
    const { readLevel } = serveReads();
    const value = { ...VALUE, viewing: { view: "by-color" } };
    const { queryKey } = toLevelOptions(
      { noun: "items", readLevel, value },
      [],
    );
    client.setQueryData(queryKey, { headings: [], total: 7 });

    const { result } = renderHook(() => useResults("items", value), {
      wrapper: withClient(client),
    });

    expect(result.current.total).toBe(7);
  });

  it("counts from whichever page the client holds, past one in flight", () => {
    const client = createQueryClient();
    const { readRows } = serveReads();
    const settings = { noun: "items", readRows };
    const second = { ...VALUE, pagination: { page: 2, size: 50 } };
    void client.query({
      ...toRowsOptions({ ...settings, value: VALUE }, []),
      queryFn: async () => new Promise<never>(() => {}),
    });
    const { queryKey } = toRowsOptions({ ...settings, value: second }, []);
    client.setQueryData(queryKey, { rows: [], total: 7 });

    const { result } = renderHook(() => useResults("items", VALUE), {
      wrapper: withClient(client),
    });

    expect(result.current.total).toBe(7);
  });

  it.each<[string, QueryState]>([
    ["rows alone", VALUE],
    [
      "nested headings with metrics, in a table",
      {
        display: [],
        grouping: { levels: ["color", "shape"] },
        layout: "table",
        open: { "color/red": 1, "color/red>shape/round": 1 },
        selecting: { attributes: [], metrics: ["mean-weight"] },
      },
    ],
    ["open headings, each on its own page", OPENED],
  ])(
    "draws %s on a server from the client's answers, unread",
    async (_, value) => {
      const client = createQueryClient();
      await fill(client, value);
      const unread = serveReads();

      /** The results over a client already filled. */
      function Page(): ReactNode {
        const { onTotal, results } = useResults("items", value);

        return createElement(QueryResults<Item>, {
          catalog: CATALOG,
          columns: COLUMNS,
          depth: value.grouping?.levels?.length ?? 0,
          noun: "items",
          onChange: () => {},
          onTotal,
          readLevel: unread.readLevel,
          readRows: unread.readRows,
          renderCard,
          renderCells,
          results,
          rowKey: (item) => item.id,
          value,
        });
      }

      const html = renderToString(
        createElement(withClient(client), null, createElement(Page)),
      );

      expect(html).toContain(value === OPENED ? "item-3" : "item-1");
      expect(unread.rowRequests).toStrictEqual([]);
      expect(unread.levelRequests).toStrictEqual([]);
    },
  );
});
