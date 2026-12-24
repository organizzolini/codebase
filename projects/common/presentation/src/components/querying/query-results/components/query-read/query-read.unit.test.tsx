import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { toQueryInput } from "../../../query-bar/query-bar.utilities";
import { serveReads } from "../../query-results.fixtures";
import { toRequest } from "../../query-results.utilities";

import { QueryRead } from "./query-read";

import type { QueryState } from "../../../query-bar/query-bar.types";
import type { QueryReadCache } from "../../query-results.types";
import type { ReactNode } from "react";

type Answer = Awaited<ReturnType<Reads["readRows"]>>;
interface ReadingProperties {
  cache?: QueryReadCache<Answer>;
  change?: Partial<QueryState>;
  onTotal?: (total: number) => void;
  path?: string;
  /** In place of the fake rows. */
  read?: () => Promise<Answer>;
  reads: Reads;
}

type Reads = ReturnType<typeof serveReads>;

/** One page of rows written out, over a new read function each render. */
function Reading(properties: Readonly<ReadingProperties>): ReactNode {
  const { cache, change, onTotal, path = "a/b", read, reads } = properties;
  const query = { display: [], layout: "list", ...change };

  return (
    <QueryRead
      asked={{
        page: query.pagination?.page ?? 1,
        path: [path],
        request: toRequest(toQueryInput(query)),
        size: query.pagination?.size ?? 50,
      }}
      cache={cache}
      onTotal={onTotal}
      read={read ?? (async () => reads.readRows(query, [path]))}
    >
      {({ data, error, isLoading, retry }) => (
        <button
          onClick={retry}
          type="button"
        >
          {data?.rows[0]?.id ?? "none"} {error?.message ?? "fine"}{" "}
          {isLoading ? "loading" : "idle"}
        </button>
      )}
    </QueryRead>
  );
}

const TURNED = { pagination: { page: 2, size: 50 } };

/** Lets every answered read be drawn. */
async function settle(): Promise<void> {
  await act(
    async () =>
      new Promise((resolve) => {
        setTimeout(resolve, 0);
      }),
  );
}

/** Waits until the reading shows some words. */
async function showing(words: string): Promise<void> {
  await waitFor(() => {
    expect(shown()).toBe(words);
  });
}

/** What the reading shows. */
function shown(): string {
  return screen.getByRole("button").textContent;
}

describe(QueryRead, () => {
  it("reads, then holds the answer and tells its total", async () => {
    const onTotal = vi.fn<(total: number) => void>();

    render(
      <Reading
        onTotal={onTotal}
        reads={serveReads()}
      />,
    );

    expect(shown()).toBe("none fine loading");
    await showing("item-1 fine idle");
    await waitFor(() => {
      expect(onTotal).toHaveBeenCalledExactlyOnceWith(3);
    });
  });

  it("reads again only for what an answer depends on", async () => {
    const reads = serveReads();
    const { rerender } = render(<Reading reads={reads} />);
    await showing("item-1 fine idle");

    for (const change of [
      {},
      { layout: "table" },
      { display: ["large"] },
      { folded: ["select" as const] },
      { open: { "c/d": 4 } },
      { pagination: { page: 1, size: 50 } },
    ]) {
      rerender(
        <Reading
          change={change}
          reads={reads}
        />,
      );
    }

    await settle();
    expect(reads.rowRequests).toHaveLength(1);

    rerender(
      <Reading
        change={TURNED}
        reads={reads}
      />,
    );

    await waitFor(() => {
      expect(reads.rowRequests).toHaveLength(2);
    });
  });

  it("holds what a read fails with, as an error", async () => {
    const read = vi.fn<() => Promise<Answer>>().mockRejectedValue("offline");

    render(
      <Reading
        read={read}
        reads={serveReads()}
      />,
    );
    await showing("none offline idle");

    expect(read).toHaveBeenCalledTimes(1);
  });

  it("draws a settled answer of its cache on the first render", async () => {
    const reads = serveReads();
    const cache: QueryReadCache<Answer> = new Map();
    const first = render(
      <Reading
        cache={cache}
        reads={reads}
      />,
    );
    await showing("item-1 fine idle");
    first.unmount();
    reads.hold();

    render(
      <Reading
        cache={cache}
        reads={reads}
      />,
    );

    expect(shown()).toBe("item-1 fine idle");
    expect(reads.rowRequests).toHaveLength(1);
  });

  it("keeps the last page's answer while another page is read", async () => {
    const reads = serveReads();
    reads.counts.rows = 60;
    const { rerender } = render(<Reading reads={reads} />);
    await showing("item-1 fine idle");
    const release = reads.hold();

    rerender(
      <Reading
        change={TURNED}
        reads={reads}
      />,
    );

    expect(shown()).toBe("item-1 fine loading");

    // Another query keeps nothing.
    rerender(
      <Reading
        path="a/c"
        reads={reads}
      />,
    );

    expect(shown()).toBe("none fine loading");

    release();
    await settle();
  });

  it("forgets a failed read, so that a retry asks again", async () => {
    const reads = serveReads();
    reads.fail("Down.");
    const cache: QueryReadCache<Answer> = new Map();

    render(
      <Reading
        cache={cache}
        reads={reads}
      />,
    );
    await showing("none Down. idle");

    expect(cache.size).toBe(0);

    reads.recover();
    fireEvent.click(screen.getByRole("button"));

    expect(shown()).toBe("none fine loading");
    await showing("item-1 fine idle");
  });

  it("forgets a failure as its read is asked again", async () => {
    const reads = serveReads();
    reads.fail("Down.");
    const { rerender } = render(<Reading reads={reads} />);
    await showing("none Down. idle");
    reads.recover();
    const release = reads.hold();

    rerender(
      <Reading
        change={TURNED}
        reads={reads}
      />,
    );
    rerender(<Reading reads={reads} />);

    expect(shown()).toBe("none fine loading");

    release();
    await settle();
  });

  it.each([undefined, "Down."])(
    "keeps in its cache only an answer that arrives after it goes: %s",
    async (failure) => {
      const reads = serveReads();
      if (failure !== undefined) reads.fail(failure);
      const cache: QueryReadCache<Answer> = new Map();
      const release = reads.hold();
      const { unmount } = render(
        <Reading
          cache={cache}
          reads={reads}
        />,
      );

      unmount();
      release();
      await settle();

      expect(cache.size).toBe(failure === undefined ? 1 : 0);
    },
  );
});
