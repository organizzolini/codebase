import { fireEvent, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { createRouterQueryWrapper } from "../../../../../../../../../testing/api/query-client";
import { LABEL_ATTRIBUTE } from "../../../../layout-calendar.constants";
import {
  HEADINGS_ATTRIBUTE,
  HOURS_ATTRIBUTE,
} from "../../calendar-hour-grid.constants";

import { useLabelPlace } from "./use-label-place";

import type { GridGeometry, GridWindow } from "../../calendar-hour-grid.types";
import type { UseLabelPlaceResult } from "./use-label-place.types";
import type { RenderHookResult } from "@testing-library/react";

const GEOMETRY: GridGeometry = {
  columns: [],
  days: [],
  headings: [],
  weeks: [],
  width: 0,
};
const WINDOW: GridWindow = [0, 2000];

/** An event's label, in the hours. */
function addLabel(hours: HTMLElement): HTMLElement {
  const label = document.createElement("span");

  label.setAttribute(LABEL_ATTRIBUTE, "");
  hours.append(label);

  return label;
}

/** Headings 34 pixels tall at the page's top, over hours that start where told. */
function createGrid(top: number): {
  hours: HTMLElement;
  moveHours: (top: number) => void;
  root: HTMLDivElement;
} {
  const root = document.createElement("div");
  const headings = document.createElement("div");
  const hours = document.createElement("div");

  hours.setAttribute(HOURS_ATTRIBUTE, "");
  headings.setAttribute(HEADINGS_ATTRIBUTE, "");
  // The week's row, which scrolls away above them.
  root.append(document.createElement("div"), headings, hours);
  vi.spyOn(headings, "getBoundingClientRect").mockReturnValue(
    new DOMRect(0, 0, 700, 34),
  );

  const place = vi.spyOn(hours, "getBoundingClientRect");
  const moveHours = (to: number): void => {
    place.mockReturnValue(new DOMRect(0, to, 700, 1536));
  };

  moveHours(top);

  return { hours, moveHours, root };
}

/** The hook over a grid, drawn again for each window. */
function setup(
  root: HTMLDivElement,
): RenderHookResult<UseLabelPlaceResult, { window: GridWindow }> {
  const reference = { current: root };

  return renderHook(
    ({ window }) =>
      useLabelPlace({ geometry: GEOMETRY, root: reference, window }),
    {
      initialProps: { window: WINDOW },
      wrapper: createRouterQueryWrapper(),
    },
  );
}

describe(useLabelPlace, () => {
  it("returns its result", () => {
    const { result } = renderHook(
      () =>
        useLabelPlace({
          geometry: GEOMETRY,
          root: { current: null },
          window: WINDOW,
        }),
      { wrapper: createRouterQueryWrapper() },
    );

    expect(result.current).toStrictEqual({});
  });

  it("keeps the labels below the headings as the page scrolls, until it is gone", () => {
    const { hours, moveHours, root } = createGrid(34);
    const label = addLabel(hours);
    const { unmount } = setup(root);

    expect(label.style.top).toBe("0px");

    moveHours(-266);
    fireEvent.scroll(document);

    expect(label.style.top).toBe("300px");

    unmount();
    moveHours(-366);
    fireEvent.scroll(document);

    expect(label.style.top).toBe("300px");
  });

  it("places the labels of events drawn since", () => {
    const { hours, root } = createGrid(-266);
    const { rerender } = setup(root);
    const label = addLabel(hours);

    rerender({ window: [500, 2500] });

    expect(label.style.top).toBe("300px");
  });
});
