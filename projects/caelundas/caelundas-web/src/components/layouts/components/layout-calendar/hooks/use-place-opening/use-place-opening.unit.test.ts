import { act, renderHook } from "@testing-library/react";
import { createElement, use } from "react";
import { describe, expect, it } from "vitest";

import { groupNode } from "../../../../../../../testing/calendar/calendar-builders";
import { CalendarGroupsHarness } from "../../../../../../../testing/calendar/calendar-groups";
import { CalendarGroupsContext } from "../../layout-calendar.constants";

import { usePlaceOpening } from "./use-place-opening";

import type {
  DrawnPlace,
  UsePlaceOpeningResult,
} from "./use-place-opening.types";
import type { ReactNode } from "react";

const ARIES = groupNode({ id: "/0:Aries", label: "Aries" });
const LEO = groupNode({ id: "/0:Leo", label: "Leo" });
const DAY = "a2026-12-14";
const NEXT = "a2026-12-15";
const DRAWN: DrawnPlace[] = [
  { groups: [ARIES, LEO], place: DAY },
  { groups: [], place: NEXT },
];

/** The hook over what a link has open, and what it leaves open. */
function renderOpening(
  open: readonly string[] = [],
  drawn: readonly DrawnPlace[] = DRAWN,
): { expanded: () => string[]; opening: () => UsePlaceOpeningResult } {
  const wrapper = ({ children }: { children: ReactNode }): ReactNode =>
    createElement(CalendarGroupsHarness, { children, groups: [], open });
  const { result } = renderHook(
    () => ({
      expanded: use(CalendarGroupsContext).expanded,
      opening: usePlaceOpening(drawn),
    }),
    { wrapper },
  );

  return {
    expanded: () => [...result.current.expanded],
    opening: () => result.current.opening,
  };
}

describe(usePlaceOpening, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => usePlaceOpening(DRAWN));

    expect(result.current).toStrictEqual({
      isOpen: false,
      toggle: expect.any(Function),
    });
  });

  it("opens every place with groups, then closes them", () => {
    const { expanded, opening } = renderOpening();

    act(() => {
      opening().toggle();
    });

    expect(expanded()).toStrictEqual([`${DAY}/*`]);
    expect(opening().isOpen).toBe(true);

    act(() => {
      opening().toggle();
    });

    expect(expanded()).toStrictEqual([`!${DAY}/*`]);
    expect(opening().isOpen).toBe(false);
  });

  it("counts groups open everywhere, as Expand all leaves them", () => {
    expect(renderOpening([ARIES.id, LEO.id]).opening().isOpen).toBe(true);
  });

  it("opens the rest when only some are open", () => {
    const { expanded, opening } = renderOpening([`${DAY}${ARIES.id}`]);

    expect(opening().isOpen).toBe(false);

    act(() => {
      opening().toggle();
    });

    expect(expanded()).toStrictEqual([`${DAY}/*`]);
  });

  it("opens the subgroups of a card opened by hand", () => {
    const parent = groupNode({
      children: [groupNode({ id: "/0:Aries/1:Mars", label: "Mars" })],
      id: ARIES.id,
      label: "Aries",
    });
    const { expanded, opening } = renderOpening(
      [`${DAY}${ARIES.id}`],
      [{ groups: [parent], place: DAY }],
    );

    expect(opening().isOpen).toBe(false);

    act(() => {
      opening().toggle();
    });

    expect(expanded()).toStrictEqual([`${DAY}/*`]);
    expect(opening().isOpen).toBe(true);
  });

  it.each([
    ["by hand", `${DAY}${ARIES.id}`, false],
    ["with its whole place", `${DAY}/*`, true],
  ])(
    "judges a card opened %s before its subgroups are read",
    (_name, open, isOpen) => {
      const unread = groupNode({
        id: ARIES.id,
        label: "Aries",
        pending: { kind: "groups" },
      });

      expect(
        renderOpening([open], [{ groups: [unread], place: DAY }]).opening()
          .isOpen,
      ).toBe(isOpen);
    },
  );

  it.each([[[]], [null]])("has nothing to open in a place of %j", (groups) => {
    const { expanded, opening } = renderOpening([], [{ groups, place: DAY }]);

    act(() => {
      opening().toggle();
    });

    expect(opening().isOpen).toBeUndefined();
    expect(expanded()).toStrictEqual([]);
  });
});
