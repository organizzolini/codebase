// @vitest-environment jsdom
import { createContext, createElement, useCallback, useContext } from "react";
import { describe, expect, it } from "vitest";

import { readChangedMembers } from "./hook-render.utilities";

import type { ReactNode } from "react";

// 🧪 Tests

const KEPT = {};
const Shared = createContext<object | undefined>(undefined);

/** Gives a hook the same object on every render. */
function SharedWrapper({
  children,
}: Readonly<{ children: ReactNode }>): ReactNode {
  return createElement(Shared, { value: KEPT }, children);
}

/** Keeps one function, and builds the other on every render. */
function useMixed(): { built: () => void; kept: () => void } {
  const kept = useCallback(() => {}, []);

  return { built: (): void => {}, kept };
}

/** The shared object, or a new one without the wrapper. */
function useShared(): { shared: object } {
  return { shared: useContext(Shared) ?? {} };
}

describe(readChangedMembers, () => {
  it("names only the members a rerender replaces", () => {
    expect(readChangedMembers(() => useMixed())).toStrictEqual(["built"]);
  });

  it("renders the hook in the wrapper it is given", () => {
    expect(readChangedMembers(() => useShared())).toStrictEqual(["shared"]);
    expect(
      readChangedMembers(() => useShared(), { wrapper: SharedWrapper }),
    ).toStrictEqual([]);
  });
});
