import { render, renderHook } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { useStripLines } from "./use-strip-lines";

import type { ReactNode } from "react";

describe(useStripLines, () => {
  afterEach(() => {
    document.body.innerHTML = "";
  });

  it("flags the only item of a strip as both opening and closing its line", () => {
    function Strip(): ReactNode {
      const { reference } = useStripLines();

      return createElement(
        "div",
        { ref: reference },
        createElement("div", { "data-strip-item": "" }),
      );
    }

    const { container } = render(createElement(Strip));
    const item = container.querySelector<HTMLElement>("[data-strip-item]");

    expect(item && Object.hasOwn(item.dataset, "lineEnd")).toBe(true);
    expect(item && Object.hasOwn(item.dataset, "lineStart")).toBe(false);
  });

  it("treats the buttons of a marked group as its items", () => {
    function Strip(): ReactNode {
      const { reference } = useStripLines();

      return createElement(
        "div",
        { ref: reference },
        createElement(
          "div",
          { "data-strip-buttons": "" },
          createElement("button", { "data-slot": "button" }),
          createElement("button", { "data-slot": "button" }),
        ),
      );
    }

    const { container } = render(createElement(Strip));
    const buttons = container.querySelectorAll<HTMLElement>("[data-slot]");

    expect(Object.hasOwn(buttons[1]?.dataset ?? {}, "lineEnd")).toBe(true);
    expect(Object.hasOwn(buttons[0]?.dataset ?? {}, "lineEnd")).toBe(false);
  });

  it("returns its result", () => {
    const { result } = renderHook(() => useStripLines());

    expect(result.current).toStrictEqual({ reference: { current: null } });
  });

  describe("where each line begins and ends", () => {
    /**
     * Draws a strip whose items sit at the tops given, and reads their flags.
     */
    function flagsFor(tops: readonly number[]): [boolean, boolean][] {
      const spy = vi
        .spyOn(HTMLElement.prototype, "offsetTop", "get")
        .mockImplementation(function read(this: HTMLElement) {
          return Number(this.dataset["top"] ?? 0);
        });

      function Strip(): ReactNode {
        const { reference } = useStripLines();

        return createElement(
          "div",
          { ref: reference },
          ...tops.map((top, index) =>
            createElement("div", {
              "data-strip-item": "",
              "data-top": top,
              key: index,
            }),
          ),
        );
      }

      const { container } = render(createElement(Strip));
      const items =
        container.querySelectorAll<HTMLElement>("[data-strip-item]");

      spy.mockRestore();

      return [...items].map((item) => [
        Object.hasOwn(item.dataset, "lineStart"),
        Object.hasOwn(item.dataset, "lineEnd"),
      ]);
    }

    it("opens the first line and closes the last", () => {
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
  });

  describe("the element the strip is measured by", () => {
    it("climbs past elements that draw no box", () => {
      const parent = document.createElement("div");
      const spy = vi.spyOn(parent, "getBoundingClientRect");

      function Strip(): ReactNode {
        const { reference } = useStripLines();

        return createElement("div", {
          ref: reference,
          style: { display: "contents" },
        });
      }

      document.body.append(parent);
      render(createElement(Strip), { container: parent });

      expect(spy).toHaveBeenCalledWith();
    });

    it("stops at an element that draws a box", () => {
      const spy = vi.spyOn(HTMLElement.prototype, "getBoundingClientRect");

      function Strip(): ReactNode {
        const { reference } = useStripLines();

        return createElement("div", { ref: reference });
      }

      render(createElement(Strip));

      expect(spy).toHaveBeenCalledWith();

      spy.mockRestore();
    });
  });
});
