import { renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { useCompactFocus } from "./use-compact-focus";

import type { QueryState } from "../../../../../query-link/components/query-language/query-language.types";

const PLAIN: QueryState = { display: [], layout: "table" };
const COMPACT: QueryState = { ...PLAIN, display: ["compact"] };

/** The hook over a bar holding the Settings opener and the sheet's button. */
function mount(): {
  follow: (next: QueryState) => void;
  show: (value: QueryState) => void;
} {
  document.body.innerHTML = `<div>
    <div aria-label="Settings"><button>Settings</button></div>
    <div data-testid="query-sheet-bar"><button>Group</button></div>
  </div>`;
  const { rerender, result } = renderHook(
    ({ value }) => {
      const focus = useCompactFocus(value);
      focus.bar.current = document.body.querySelector("div");

      return focus;
    },
    { initialProps: { value: PLAIN } },
  );

  return {
    follow: (next) => {
      result.current.follow(next);
    },
    show: (value) => {
      rerender({ value });
    },
  };
}

describe(useCompactFocus, () => {
  afterEach(() => {
    document.body.innerHTML = "";
  });

  it("follows a change the bar made, on and off", () => {
    const { follow, show } = mount();

    follow(COMPACT);
    show(COMPACT);

    expect(document.activeElement?.textContent).toBe("Group");

    follow(PLAIN);
    show(PLAIN);

    expect(document.activeElement?.textContent).toBe("Settings");
  });

  it("leaves the focus where it is as the page changes the query", () => {
    const { show } = mount();

    show(COMPACT);

    expect(document.activeElement).toBe(document.body);
  });
});
