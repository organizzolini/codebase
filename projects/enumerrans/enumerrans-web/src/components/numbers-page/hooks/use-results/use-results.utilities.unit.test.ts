import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { scrollBackWhenRead } from "./use-results.utilities";

import type { LevelQuery } from "../../../../graphql/generated/operations";
import type { ReadCache, Results } from "../../numbers-page.types";

const ANSWER: LevelQuery = {
  level: { headings: [], pageInfo: { page: 1, size: 50, total: 0 } },
};

describe(scrollBackWhenRead, () => {
  const scrollIntoView = vi.fn<Element["scrollIntoView"]>();
  let levels: ReadCache<LevelQuery>;
  let results: Results;

  /** Asks a read, answered only when the returned function is called. */
  function ask(key: string): () => void {
    const read: NonNullable<ReturnType<typeof levels.get>> = {
      promise: Promise.resolve(ANSWER),
    };
    levels.set(key, read);

    return () => {
      read.data = ANSWER;
    };
  }

  beforeEach(() => {
    vi.useFakeTimers();
    Element.prototype.scrollIntoView = scrollIntoView;
    levels = new Map();
    results = {
      drawn: new Map(),
      kept: new Set(),
      levels,
      numbers: new Map(),
    };
    const heading = document.createElement("button");
    heading.dataset["headingPath"] = "parity/even";
    document.body.replaceChildren(heading);
  });

  afterEach(() => {
    vi.useRealTimers();
    scrollIntoView.mockReset();
  });

  it("scrolls once the reads are in", () => {
    const answer = ask("first");
    scrollBackWhenRead("parity/even", results);
    vi.advanceTimersByTime(200);

    expect(scrollIntoView).not.toHaveBeenCalled();

    answer();
    vi.advanceTimersByTime(200);

    expect(scrollIntoView).toHaveBeenCalledExactlyOnceWith({
      block: "nearest",
    });
  });

  it.each(["wheel", "touchmove", "pointerdown", "keydown"])(
    "leaves the page to a reader whose %s comes first",
    (type) => {
      const answer = ask("first");
      scrollBackWhenRead("parity/even", results);

      document.body.dispatchEvent(new Event(type, { bubbles: true }));
      answer();
      vi.advanceTimersByTime(200);

      expect(scrollIntoView).not.toHaveBeenCalled();
      expect(vi.getTimerCount()).toBe(0);
    },
  );

  it("waits for a read asked after the first is in", () => {
    const answer = ask("first");
    scrollBackWhenRead("parity/even", results);

    answer();
    const answerLate = ask("late");
    vi.advanceTimersByTime(200);

    expect(scrollIntoView).not.toHaveBeenCalled();

    answerLate();
    vi.advanceTimersByTime(200);

    expect(scrollIntoView).toHaveBeenCalledExactlyOnceWith({
      block: "nearest",
    });
  });

  it("does not wait forever", () => {
    ask("never");
    scrollBackWhenRead("parity/even", results);

    vi.advanceTimersByTime(11_000);

    expect(scrollIntoView).toHaveBeenCalledExactlyOnceWith({
      block: "nearest",
    });
    expect(vi.getTimerCount()).toBe(0);
  });
});
