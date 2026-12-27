import { render, renderHook, waitFor } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { useStripLines } from "./use-strip-lines";

import type { ReactNode } from "react";

const { observeStripLines } = renderHook(() => useStripLines()).result.current;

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
});
