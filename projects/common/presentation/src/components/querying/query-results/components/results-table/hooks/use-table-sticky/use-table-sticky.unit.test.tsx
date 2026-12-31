import {
  fireEvent,
  render,
  renderHook,
  screen,
  waitFor,
} from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { readChangedMembers } from "@codebase/testing/react";

import { useTableSticky } from "./use-table-sticky";

import type { StickyPlan } from "./use-table-sticky.types";
import type { ReactNode } from "react";

/** A row's top in the page and, for a heading, its depth. */
type Place = readonly [top: number, depth?: number];

const HEIGHT = 36;
const SHOWN: StickyPlan = { clip: "", line: "", shift: "" };
const GONE: StickyPlan = {
  clip: "inset(100%)",
  line: "transparent",
  shift: "",
};

/** How each row is drawn, as the browser writes it. */
function readPlans(): StickyPlan[] {
  return screen.getAllByRole("row").map(({ style }) => ({
    clip: style.clipPath,
    line: style.borderBottomColor,
    shift: style.transform,
  }));
}

/** A table the hook keeps clipped, each row where its place says. */
function Sticky({
  bodyTop = 0,
  places,
}: Readonly<{ bodyTop?: number; places: readonly Place[] }>): ReactNode {
  const { attach } = useTableSticky();

  return (
    <>
      <div data-testid="head" />
      <div
        ref={attach}
        data-testid="body"
        data-top={bodyTop}
      >
        <table>
          <tbody>
            {places.map(([top, depth], index) => (
              <tr
                key={`${index}-${top}`}
                data-depth={depth}
                data-top={top}
              />
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

describe(useTableSticky, () => {
  beforeEach(() => {
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(
      function readPlace(this: HTMLElement): DOMRect {
        return new DOMRect(0, Number(this.dataset["top"]), 0, HEIGHT);
      },
    );

    return () => {
      vi.restoreAllMocks();
    };
  });

  it("returns its result", () => {
    const { result } = renderHook(() => useTableSticky());

    expect(result.current.attach).toBeTypeOf("function");
  });

  it("keeps its functions across a rerender", () => {
    expect(readChangedMembers(() => useTableSticky())).toStrictEqual([]);
  });

  it.each<{ name: string; places: Place[]; plans: StickyPlan[] }>([
    {
      name: "leaves rows alone when nothing is stuck",
      places: [[40, 0], [76]],
      plans: [SHOWN, SHOWN],
    },
    {
      name: "keeps the stack, hides its inner dividers and the rows under it",
      places: [[0, 0], [HEIGHT, 1], [HEIGHT], [80]],
      plans: [{ ...SHOWN, line: "transparent" }, SHOWN, GONE, SHOWN],
    },
    {
      name: "cuts only the part of a row that is under the stack",
      places: [[0, 0], [18]],
      plans: [SHOWN, { ...SHOWN, clip: "inset(50% 0px 0px)" }],
    },
    {
      name: "hides a stuck heading once a sibling after it has stuck",
      places: [[0, 0], [HEIGHT, 1], [HEIGHT, 1], [80]],
      plans: [{ ...SHOWN, line: "transparent" }, GONE, SHOWN, SHOWN],
    },
    {
      name: "hides deeper headings once a shallower one sticks",
      places: [
        [0, 0],
        [HEIGHT, 1],
        [HEIGHT * 2, 2],
        [HEIGHT, 1],
      ],
      plans: [{ ...SHOWN, line: "transparent" }, GONE, GONE, SHOWN],
    },
    {
      name: "pushes the last stuck heading up as the next section nears",
      places: [
        [0, 0],
        [HEIGHT, 1],
        [54, 1],
      ],
      plans: [
        { ...SHOWN, line: "transparent" },
        {
          clip: "inset(50% 0px 0px)",
          line: "transparent",
          shift: "translateY(-50%)",
        },
        SHOWN,
      ],
    },
    {
      name: "leaves the last stuck heading in place while the next is far",
      places: [
        [0, 0],
        [HEIGHT, 1],
        [200, 1],
      ],
      plans: [{ ...SHOWN, line: "transparent" }, SHOWN, SHOWN],
    },
  ])("$name", ({ places, plans }) => {
    render(<Sticky places={places} />);

    expect(readPlans()).toStrictEqual(plans);
  });

  it("measures from the top of the box the rows scroll in", () => {
    render(
      <Sticky
        bodyTop={100}
        places={[[100, 0], [136]]}
      />,
    );

    expect(readPlans()).toStrictEqual([SHOWN, SHOWN]);
  });

  it("clips again once the rows change", async () => {
    const { rerender } = render(<Sticky places={[[0, 0], [2]]} />);

    expect(readPlans()[1]?.clip).not.toBe("");

    rerender(<Sticky places={[[0, 0], [50], [2]]} />);

    await waitFor(() => {
      expect(readPlans()[2]?.clip).not.toBe("");
    });

    expect(readPlans()[1]).toStrictEqual(SHOWN);
  });

  it("clips again as the rows scroll, moving the header sideways with them", () => {
    render(<Sticky places={[[0, 0], [50]]} />);
    const body = screen.getByTestId("body");

    Object.assign(screen.getAllByRole("row")[1]?.dataset ?? {}, { top: "0" });
    body.scrollLeft = 24;
    fireEvent.scroll(body);

    expect(readPlans()[1]).toStrictEqual(GONE);
    expect(screen.getByTestId("head").scrollLeft).toBe(24);
  });

  it("leaves the rows alone once it is gone", () => {
    const { unmount } = render(<Sticky places={[[0, 0], [50]]} />);
    const body = screen.getByTestId("body");
    const rows = screen.getAllByRole("row");

    unmount();
    Object.assign(rows[1]?.dataset ?? {}, { top: "0" });
    fireEvent.scroll(body);

    expect(rows[1]?.style.clipPath).toBe("");
  });
});
