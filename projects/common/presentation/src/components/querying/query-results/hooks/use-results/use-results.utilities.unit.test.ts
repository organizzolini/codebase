import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { createQueryClient } from "../../../query-client/query-client.utilities";
import { QueryResults } from "../../query-results";
import {
  CATALOG,
  COLUMNS,
  renderCard,
  renderCells,
  serveReads,
  withClient,
} from "../../query-results.fixtures";

import { useResults } from "./use-results";
import { readResults, scrollBackWhenRead } from "./use-results.utilities";

import type { QueryState } from "../../../query-bar/query-bar.types";
import type { Item } from "../../query-results.fixtures";
import type { QueryResultsAhead } from "../../query-results.types";
import type { ReactNode } from "react";

/** Two open groups, each on its second page of one row. */
const OPENED: QueryState = {
  display: [],
  grouping: { levels: ["color"] },
  layout: "list",
  open: { "color/blue": 2, "color/red": 2 },
  pagination: { page: 1, size: 2 },
};

/** A promise, and what settles it. */
function deferred(): {
  promise: Promise<void>;
  reject: (error: Error) => void;
  resolve: () => void;
} {
  let resolve = (): void => {};
  let reject = (_error: Error): void => {};
  const promise = new Promise<void>((settle, refuse) => {
    resolve = settle;
    reject = refuse;
  });

  return { promise, reject, resolve };
}

/** The server's HTML of results drawn from what was read ahead of them. */
function draw(
  value: QueryState,
  ahead: QueryResultsAhead<Item>,
  reads: ReturnType<typeof serveReads>,
): string {
  /** The results over caches started from `ahead`. */
  function Page(): ReactNode {
    const { onTotal, results } = useResults<Item>(value, ahead);

    return createElement(QueryResults<Item>, {
      catalog: CATALOG,
      columns: COLUMNS,
      depth: value.grouping?.levels?.length ?? 0,
      noun: "items",
      onChange: () => {},
      onTotal,
      readLevel: reads.readLevel,
      readRows: reads.readRows,
      renderCard,
      renderCells,
      results,
      rowKey: (item) => item.id,
      value,
    });
  }

  return renderToString(createElement(withClient(), null, createElement(Page)));
}

describe("use-results utilities", () => {
  describe(readResults, () => {
    /** Reads ahead what a query shows. */
    async function read(
      value: QueryState,
      reads: ReturnType<typeof serveReads>,
    ): Promise<QueryResultsAhead<Item>> {
      return readResults({
        depth: value.grouping?.levels?.length ?? 0,
        noun: "items",
        readLevel: reads.readLevel,
        readRows: reads.readRows,
        value,
      });
    }

    it.each<[string, QueryState]>([
      ["rows alone", { display: [], layout: "list" }],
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
    ])(
      "keys %s as they are asked, so a server draws them unread",
      async (_, value) => {
        const ahead = await read(value, serveReads());
        const unread = serveReads();

        const html = draw(value, ahead, unread);

        expect(html).toContain("item-1");
        expect([...unread.levelRequests, ...unread.rowRequests]).toStrictEqual(
          [],
        );
      },
    );

    it("reads pages of the catalog's own size", async () => {
      const readRows = vi
        .fn<(query: QueryState) => Promise<{ rows: Item[]; total: number }>>()
        .mockResolvedValue({ rows: [], total: 0 });

      await readResults({
        depth: 0,
        noun: "items",
        pageSizes: [10, 20],
        readLevel: serveReads().readLevel,
        readRows,
        value: { display: [], layout: "list" },
      });

      expect(readRows.mock.calls[0]?.[0].pagination).toStrictEqual({
        page: 1,
        size: 10,
      });
    });

    it.each<[string, QueryState, string]>([
      ["rows", { display: [], layout: "list" }, "3"],
      ["headings", OPENED, "2"],
    ])(
      "counts the %s read ahead before any effect runs",
      async (_, value, total) => {
        const ahead = await read(value, serveReads());

        /** The total the query bar is first drawn with. */
        function Total(): ReactNode {
          return useResults<Item>(value, ahead).total;
        }

        /** The total of another query, which what was read does not count. */
        function Other(): ReactNode {
          return (
            useResults<Item>(
              {
                ...value,
                filtering: { rules: [] },
                grouping: { levels: ["shape"] },
              },
              ahead,
            ).total ?? "unknown"
          );
        }

        const drawTotal = (Drawn: () => ReactNode): string =>
          renderToString(
            createElement(withClient(), null, createElement(Drawn)),
          );

        expect(drawTotal(Total)).toBe(total);
        expect(drawTotal(Other)).toBe("unknown");
      },
    );

    it("reads each open heading on its own page", async () => {
      const reads = serveReads();

      const ahead = await read(OPENED, reads);

      expect(
        reads.rowRequests.map(({ path, query }) => [path, query.pagination]),
      ).toStrictEqual([
        [["color/red"], { page: 2, size: 2 }],
        [["color/blue"], { page: 2, size: 2 }],
      ]);
      expect(draw(OPENED, ahead, serveReads())).toContain("item-3");
    });

    it("leaves out an open path whose heading is not on the page read", async () => {
      const reads = serveReads();

      await read(
        {
          ...OPENED,
          open: { "color/blue": 1 },
          pagination: { page: 1, size: 1 },
        },
        reads,
      );

      expect(reads.levelRequests).toHaveLength(1);
      expect(reads.rowRequests).toStrictEqual([]);
    });

    it("leaves out a failed read, keeping the rest", async () => {
      const reads = serveReads();

      const ahead = await readResults({
        depth: 1,
        noun: "items",
        readLevel: reads.readLevel,
        readRows: async (query, path, asked) => {
          if (path[0] === "color/red") throw new Error("The API is down.");

          return reads.readRows(query, path, asked);
        },
        value: OPENED,
      });

      expect(ahead.levels).toHaveLength(1);
      expect(ahead.rows).toHaveLength(1);
    });
  });

  describe("bounds on reading ahead", () => {
    afterEach(() => {
      vi.useRealTimers();
    });

    it("makes no more reads than allowed", async () => {
      const reads = serveReads();

      const ahead = await readResults({
        depth: 1,
        maximumReads: 2,
        noun: "items",
        readLevel: reads.readLevel,
        readRows: reads.readRows,
        value: OPENED,
      });

      expect(reads.levelRequests).toHaveLength(1);
      expect(reads.rowRequests.map(({ path }) => path)).toStrictEqual([
        ["color/red"],
      ]);
      expect(ahead.rows).toHaveLength(1);
    });

    it.each<[string, (answer: () => void, fail: () => void) => void]>([
      ["answers", (answer) => answer()],
      ["fails", (_, fail) => fail()],
    ])(
      "leaves out a read that %s once the time is up",
      async (_, settleLate) => {
        vi.useFakeTimers();
        const reads = serveReads();
        const late = deferred();
        const reading = readResults({
          depth: 1,
          noun: "items",
          readLevel: reads.readLevel,
          readRows: async (query, path, asked) => {
            if (path[0] === "color/red") await late.promise;

            return reads.readRows(query, path, asked);
          },
          timeLimit: 1000,
          value: OPENED,
        });

        await vi.advanceTimersByTimeAsync(1000);
        const ahead = await reading;

        settleLate(
          () => late.resolve(),
          () => late.reject(new Error("The API is down.")),
        );
        await vi.advanceTimersByTimeAsync(1);

        expect(ahead.levels).toHaveLength(1);
        expect(ahead.rows).toHaveLength(1);
        expect(vi.getTimerCount()).toBe(0);
      },
    );

    it("reads no deeper once the time is up", async () => {
      vi.useFakeTimers();
      const reads = serveReads();
      const late = deferred();
      const reading = readResults({
        depth: 1,
        noun: "items",
        readLevel: async (query, path, asked) => {
          await late.promise;

          return reads.readLevel(query, path, asked);
        },
        readRows: reads.readRows,
        timeLimit: 1000,
        value: OPENED,
      });

      await vi.advanceTimersByTimeAsync(1000);
      const ahead = await reading;
      late.resolve();
      await vi.advanceTimersByTimeAsync(1);

      expect(ahead.levels).toStrictEqual([]);
      expect(reads.rowRequests).toStrictEqual([]);
    });

    it("leaves no timer behind reads that finish in time", async () => {
      vi.useFakeTimers();
      const reads = serveReads();

      const ahead = await readResults({
        depth: 1,
        noun: "items",
        readLevel: reads.readLevel,
        readRows: reads.readRows,
        timeLimit: 1000,
        value: OPENED,
      });

      expect(ahead.rows).toHaveLength(2);
      expect(vi.getTimerCount()).toBe(0);
    });
  });

  describe(scrollBackWhenRead, () => {
    const scrollIntoView = vi.fn<Element["scrollIntoView"]>();
    let client: ReturnType<typeof createQueryClient>;

    /** Asks a read of rows, answered only when the returned function is called. */
    function ask(key: string): () => Promise<void> {
      let answer = (): void => {};
      void client.query({
        queryFn: async () =>
          new Promise<number>((resolve) => {
            answer = () => resolve(0);
          }),
        queryKey: ["items", "rows", key],
      });

      return async () => {
        answer();
        await vi.advanceTimersByTimeAsync(0);
      };
    }

    beforeEach(() => {
      vi.useFakeTimers();
      Element.prototype.scrollIntoView = scrollIntoView;
      client = createQueryClient();
      // No timer of the client's own, so that those counted are the scroll's.
      client.setDefaultOptions({
        queries: { gcTime: Number.POSITIVE_INFINITY },
      });
      const heading = document.createElement("button");
      heading.dataset["headingPath"] = "color/red";
      document.body.replaceChildren(heading);
    });

    afterEach(() => {
      vi.useRealTimers();
      scrollIntoView.mockReset();
    });

    it("scrolls once the reads are in", async () => {
      const answer = ask("first");
      scrollBackWhenRead("color/red", client);
      vi.advanceTimersByTime(200);

      expect(scrollIntoView).not.toHaveBeenCalled();

      await answer();
      vi.advanceTimersByTime(200);

      expect(scrollIntoView).toHaveBeenCalledExactlyOnceWith({
        block: "nearest",
      });
    });

    it.each(["wheel", "touchmove", "pointerdown", "keydown"])(
      "leaves the page to a reader whose %s comes first",
      async (type) => {
        const answer = ask("first");
        scrollBackWhenRead("color/red", client);

        document.body.dispatchEvent(new Event(type, { bubbles: true }));
        await answer();
        vi.advanceTimersByTime(200);

        expect(scrollIntoView).not.toHaveBeenCalled();
        expect(vi.getTimerCount()).toBe(0);
      },
    );

    it("waits for a read asked after the first is in", async () => {
      const answer = ask("first");
      scrollBackWhenRead("color/red", client);

      await answer();
      const answerLate = ask("late");
      vi.advanceTimersByTime(200);

      expect(scrollIntoView).not.toHaveBeenCalled();

      await answerLate();
      vi.advanceTimersByTime(200);

      expect(scrollIntoView).toHaveBeenCalledExactlyOnceWith({
        block: "nearest",
      });
    });

    it("does not wait forever", () => {
      ask("never");
      scrollBackWhenRead("color/red", client);

      vi.advanceTimersByTime(11_000);

      expect(scrollIntoView).toHaveBeenCalledExactlyOnceWith({
        block: "nearest",
      });
      expect(vi.getTimerCount()).toBe(0);
    });
  });
});
