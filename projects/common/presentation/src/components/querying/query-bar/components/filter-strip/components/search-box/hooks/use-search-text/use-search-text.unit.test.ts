import { act, renderHook, type RenderHookResult } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useSearchText } from "./use-search-text";

import type {
  UseSearchTextParameters,
  UseSearchTextResult,
} from "./use-search-text.types";

// 🔐 Private Functions

/** Renders the hook over a query value, with a write that reports it wrote. */
function renderSearch(current = ""): RenderHookResult<
  UseSearchTextResult,
  UseSearchTextParameters
> & {
  type: (text: string) => void;
  write: UseSearchTextParameters["write"];
} {
  const write = vi.fn<UseSearchTextParameters["write"]>((text) => text);
  const rendered = renderHook<UseSearchTextResult, UseSearchTextParameters>(
    (properties) => useSearchText(properties),
    { initialProps: { current, write } },
  );
  const type = (text: string): void => {
    act(() => {
      rendered.result.current.onType(text);
    });
  };

  return { ...rendered, type, write };
}

/** Lets time pass. */
function wait(milliseconds: number): void {
  act(() => {
    vi.advanceTimersByTime(milliseconds);
  });
}

describe(useSearchText, () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("returns its result", () => {
    const { result } = renderSearch("am");

    expect(result.current.text).toBe("am");
  });

  it("writes 300 ms after typing stops", () => {
    const { type, write } = renderSearch();

    type("a");
    wait(299);
    type("am");
    wait(299);

    expect(write).not.toHaveBeenCalled();

    wait(1);

    expect(write).toHaveBeenCalledExactlyOnceWith("am");
  });

  it("writes at once on submit, and not again later", () => {
    const { result, type, write } = renderSearch();

    type("am");
    act(() => {
      result.current.onSubmit();
    });
    wait(1000);

    expect(write).toHaveBeenCalledExactlyOnceWith("am");
  });

  it("keeps newer typing while the query still holds older values", () => {
    const { rerender, result, type, write } = renderSearch();

    type("am");
    wait(300);
    rerender({ current: "", write });
    type("amo");

    expect(result.current.text).toBe("amo");

    rerender({ current: "am", write });

    expect(result.current.text).toBe("amo");

    wait(300);

    expect(write).toHaveBeenLastCalledWith("amo");

    rerender({ current: "amo", write });

    expect(result.current.text).toBe("amo");
  });

  it("writes again what a slow query showed to be still unwritten", () => {
    const { rerender, type, write } = renderSearch();
    // Clearing changes nothing while the query has yet to hold the value.
    const slow = vi.fn<UseSearchTextParameters["write"]>(() => undefined);

    type("am");
    wait(300);
    rerender({ current: "", write: slow });
    type("");
    wait(300);
    rerender({ current: "am", write });
    wait(300);

    expect(write).toHaveBeenLastCalledWith("");
  });

  it("shows a value set elsewhere, dropping what was pending", () => {
    const { rerender, result, type, write } = renderSearch("am");

    type("amo");
    rerender({ current: "rex", write });
    wait(1000);

    expect(result.current.text).toBe("rex");
    expect(write).not.toHaveBeenCalled();
  });

  it("shows an earlier value again once its echo has passed", () => {
    const { rerender, result, type, write } = renderSearch();

    type("am");
    wait(300);
    rerender({ current: "am", write });
    rerender({ current: "", write });

    expect(result.current.text).toBe("");
  });

  it("writes through the latest writer, so nothing newer is lost", () => {
    const { rerender, type, write } = renderSearch();
    const later = vi.fn<UseSearchTextParameters["write"]>((text) => text);

    type("am");
    rerender({ current: "", write: later });
    wait(300);

    expect(write).not.toHaveBeenCalled();
    expect(later).toHaveBeenCalledExactlyOnceWith("am");
  });

  it("writes nothing once unmounted", () => {
    const { type, unmount, write } = renderSearch();

    type("am");
    unmount();
    wait(1000);

    expect(write).not.toHaveBeenCalled();
  });
});
