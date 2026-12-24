import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { serveReads, withClient } from "../../query-results.fixtures";

import { QueryRead } from "./query-read";
import { toRowsOptions } from "./query-read.utilities";

import type { QueryState } from "../../../query-bar/query-bar.types";
import type { ReactNode } from "react";

interface ReadingProperties {
  change?: Partial<QueryState>;
  onTotal?: (total: number) => void;
  path?: string;
  reads: Reads;
}

type Reads = ReturnType<typeof serveReads>;

// A heading's page is what `open` holds for it.
const TURNED = { open: { "a/b": 2 } };

/** One page of rows written out. */
function Reading(properties: Readonly<ReadingProperties>): ReactNode {
  const { change, onTotal, path = "a/b", reads } = properties;
  const value: QueryState = { display: [], layout: "list", ...change };

  return (
    <QueryRead
      onTotal={onTotal}
      options={toRowsOptions(
        { noun: "items", readRows: reads.readRows, value },
        [path],
      )}
    >
      {({ data, error, isLoading, retry, total }) => (
        <button
          onClick={retry}
          type="button"
        >
          {data?.rows[0]?.id ?? "none"} {error?.message ?? "fine"}{" "}
          {isLoading ? "loading" : "idle"} {total ?? "uncounted"}
        </button>
      )}
    </QueryRead>
  );
}

/** Draws a reading under a query client. */
function renderReading(
  properties: Readonly<ReadingProperties>,
): ReturnType<typeof render> {
  return render(<Reading {...properties} />, { wrapper: withClient() });
}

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

    renderReading({ onTotal, reads: serveReads() });

    expect(shown()).toBe("none fine loading uncounted");
    await showing("item-1 fine idle 3");
    await waitFor(() => {
      expect(onTotal).toHaveBeenCalledExactlyOnceWith(3);
    });
  });

  it("holds what a read fails with, as an error", async () => {
    const reads = serveReads();
    const readRows = vi.fn<Reads["readRows"]>().mockRejectedValue("offline");

    renderReading({ reads: { ...reads, readRows } });
    await showing("none offline idle uncounted");

    expect(readRows).toHaveBeenCalledTimes(1);
  });

  it("holds no other page's answer, only the total, while a page is read", async () => {
    const reads = serveReads();
    reads.counts.rows = 60;
    const { rerender } = renderReading({ reads });
    await showing("item-1 fine idle 60");
    const release = reads.hold();

    rerender(
      <Reading
        change={TURNED}
        reads={reads}
      />,
    );

    expect(shown()).toBe("none fine loading 60");

    // Another query has its own total.
    rerender(
      <Reading
        path="a/c"
        reads={reads}
      />,
    );

    expect(shown()).toBe("none fine loading uncounted");

    release();
    await settle();
  });

  it("keeps the total beside the failure of the next page", async () => {
    const reads = serveReads();
    const { rerender } = renderReading({ reads });
    await showing("item-1 fine idle 3");
    reads.fail("Down.");

    rerender(
      <Reading
        change={TURNED}
        reads={reads}
      />,
    );

    await showing("none Down. idle 3");

    expect(reads.rowRequests).toHaveLength(2);
  });

  it("asks a failed read again on a retry", async () => {
    const reads = serveReads();
    reads.fail("Down.");
    renderReading({ reads });
    await showing("none Down. idle uncounted");

    reads.recover();
    fireEvent.click(screen.getByRole("button"));

    await showing("item-1 fine idle 3");
    expect(reads.rowRequests).toHaveLength(2);
  });

  it("asks a failed read again, without its failure, as it is returned to", async () => {
    const reads = serveReads();
    reads.fail("Down.");
    const { rerender } = renderReading({ reads });
    await showing("none Down. idle uncounted");
    reads.recover();
    const release = reads.hold();

    rerender(
      <Reading
        change={TURNED}
        reads={reads}
      />,
    );
    rerender(<Reading reads={reads} />);

    expect(shown()).toBe("none fine loading uncounted");

    release();
    await settle();
  });
});
