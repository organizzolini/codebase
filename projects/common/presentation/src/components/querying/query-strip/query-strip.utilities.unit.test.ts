import { render, waitFor } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { observeStripLines, toListOptions } from "./query-strip.utilities";

import type { ReactNode } from "react";

// 🔐 Private Functions

/** Draws a strip whose items sit at the tops given, and reads their flags. */
function flagsFor(tops: readonly number[]): [boolean, boolean][] {
  vi.spyOn(HTMLElement.prototype, "offsetTop", "get").mockImplementation(
    function read(this: HTMLElement) {
      return Number(this.dataset["top"] ?? 0);
    },
  );

  const { container } = render(createElement(Strip, { tops }));

  return readFlags(container);
}

/** Whether each item starts and ends a line. */
function readFlags(container: HTMLElement): [boolean, boolean][] {
  return [...container.querySelectorAll<HTMLElement>("[data-strip-item]")].map(
    (item) => [
      Object.hasOwn(item.dataset, "lineStart"),
      Object.hasOwn(item.dataset, "lineEnd"),
    ],
  );
}

/** A strip of items at the tops given, in a box the strip itself does not draw. */
function Strip(properties: Readonly<{ tops: readonly number[] }>): ReactNode {
  return createElement(
    "div",
    { ref: observeStripLines, style: { display: "contents" } },
    ...properties.tops.map((top, index) =>
      createElement("div", {
        "data-strip-item": "",
        "data-top": top,
        key: index,
      }),
    ),
  );
}

describe(observeStripLines, () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("closes the last line only when nothing wraps", () => {
    expect(flagsFor([0, 0, 0])).toStrictEqual([
      [false, false],
      [false, false],
      [false, true],
    ]);
  });

  it("closes a line where the next item sits lower and opens the one below", () => {
    expect(flagsFor([0, 0, 36, 36])).toStrictEqual([
      [false, false],
      [false, true],
      [true, false],
      [false, true],
    ]);
  });

  it("flags nothing for no items", () => {
    expect(flagsFor([])).toStrictEqual([]);
  });

  it("marks again when the strip's items change", async () => {
    vi.spyOn(HTMLElement.prototype, "offsetTop", "get").mockImplementation(
      function read(this: HTMLElement) {
        return Number(this.dataset["top"] ?? 0);
      },
    );
    const { container, rerender } = render(createElement(Strip, { tops: [0] }));

    rerender(createElement(Strip, { tops: [0, 36] }));

    await waitFor(() => {
      expect(readFlags(container)).toStrictEqual([
        [false, true],
        [true, true],
      ]);
    });
  });

  it("marks again when something outside the strip moves its items", async () => {
    let shift = 0;
    vi.spyOn(HTMLElement.prototype, "offsetTop", "get").mockImplementation(
      function read(this: HTMLElement) {
        return this.dataset["top"] === "1" ? shift : 0;
      },
    );
    const { container } = render(createElement(Strip, { tops: [0, 1] }));

    expect(readFlags(container)).toStrictEqual([
      [false, false],
      [false, true],
    ]);

    // As when an earlier strip gains a facet and pushes this one's down a line.
    shift = 36;
    container.append(document.createElement("button"));

    await waitFor(() => {
      expect(readFlags(container)).toStrictEqual([
        [false, true],
        [true, true],
      ]);
    });
  });

  describe(toListOptions, () => {
    /** What each handler of one item hands on, by name. */
    function run(items: readonly string[], index: number): unknown {
      const results: Record<string, unknown> = {};
      let key = "";
      const options = toListOptions(items, index, (next) => {
        results[key] = next;
      });

      for (const name of [
        "onMoveLeft",
        "onMoveRight",
        "onOnly",
        "onRemove",
      ] as const) {
        key = name;
        options[name]?.();
      }

      return results;
    }

    it("moves, keeps only and removes an item in the middle", () => {
      expect(run(["a", "b", "c"], 1)).toStrictEqual({
        onMoveLeft: ["b", "a", "c"],
        onMoveRight: ["a", "c", "b"],
        onOnly: ["b"],
        onRemove: ["a", "c"],
      });
    });

    it("cannot move past either end", () => {
      expect(toListOptions(["a", "b"], 0, () => {}).onMoveLeft).toBeUndefined();
      expect(
        toListOptions(["a", "b"], 1, () => {}).onMoveRight,
      ).toBeUndefined();
    });

    it("can only remove the one item of a list", () => {
      expect(run(["a"], 0)).toStrictEqual({ onRemove: [] });
    });
  });
});
