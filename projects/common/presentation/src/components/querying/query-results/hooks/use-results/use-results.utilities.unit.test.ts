import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { toMemory } from "../../query-results.fixtures";

import { scrollBackWhenRead } from "./use-results.utilities";

describe(scrollBackWhenRead, () => {
  const scrollIntoView = vi.fn<Element["scrollIntoView"]>();
  let results: ReturnType<typeof toMemory>;

  /** Asks a read of rows, answered only when the returned function is called. */
  function ask(key: string): () => void {
    const answer = { rows: [], total: 0 };
    const read: NonNullable<ReturnType<typeof results.rows.get>> = {
      promise: Promise.resolve(answer),
    };
    results.rows.set(key, read);

    return () => {
      read.data = answer;
    };
  }

  beforeEach(() => {
    vi.useFakeTimers();
    Element.prototype.scrollIntoView = scrollIntoView;
    results = toMemory();
    const heading = document.createElement("button");
    heading.dataset["headingPath"] = "color/red";
    document.body.replaceChildren(heading);
  });

  afterEach(() => {
    vi.useRealTimers();
    scrollIntoView.mockReset();
  });

  it("scrolls once the reads are in", () => {
    const answer = ask("first");
    scrollBackWhenRead("color/red", results);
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
      scrollBackWhenRead("color/red", results);

      document.body.dispatchEvent(new Event(type, { bubbles: true }));
      answer();
      vi.advanceTimersByTime(200);

      expect(scrollIntoView).not.toHaveBeenCalled();
      expect(vi.getTimerCount()).toBe(0);
    },
  );

  it("waits for a read asked after the first is in", () => {
    const answer = ask("first");
    scrollBackWhenRead("color/red", results);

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
    scrollBackWhenRead("color/red", results);

    vi.advanceTimersByTime(11_000);

    expect(scrollIntoView).toHaveBeenCalledExactlyOnceWith({
      block: "nearest",
    });
    expect(vi.getTimerCount()).toBe(0);
  });
});
