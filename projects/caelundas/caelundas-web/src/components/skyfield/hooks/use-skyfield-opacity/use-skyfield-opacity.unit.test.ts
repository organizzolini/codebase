import { render, renderHook } from "@testing-library/react";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import { useSkyfieldOpacity } from "./use-skyfield-opacity";

import type { ReactNode } from "react";

vi.hoisted(() => {
  vi.resetModules();
});

/**
 * The link the router reads, which each test sets.
 */
const router = vi.hoisted(() => ({ search: {} }));

vi.mock(import("@tanstack/react-router"), async (importOriginal) => ({
  ...(await importOriginal()),
  useRouterState: ((options: {
    select: (state: {
      location: { search: Readonly<Record<string, unknown>> };
    }) => unknown;
  }) => options.select({ location: { search: router.search } })) as never,
}));

/**
 * An element drawn at the hook's opacity, as the sky is.
 */
function Sky(): ReactNode {
  const { skyOpacity } = useSkyfieldOpacity();

  return createElement("div", { style: { opacity: skyOpacity } });
}

describe(useSkyfieldOpacity, () => {
  it("returns its result", () => {
    router.search = {};

    const { result } = renderHook(() => useSkyfieldOpacity());

    expect(result.current).toStrictEqual({ skyOpacity: 0.25 });
  });

  it("returns what the link sets", () => {
    router.search = { "skyfield.opacity": 0.2 };

    const { result } = renderHook(() => useSkyfieldOpacity());

    expect(result.current).toStrictEqual({ skyOpacity: 0.2 });
  });

  it("forces full opacity in the Skyfield layout while preserving a stored background opacity", () => {
    router.search = { layout: "skyfield", "skyfield.opacity": 0.2 };

    const { rerender, result } = renderHook(() => useSkyfieldOpacity());

    expect(result.current).toStrictEqual({ skyOpacity: 1 });

    router.search = { layout: "calendar-month", "skyfield.opacity": 0.2 };
    rerender();

    expect(result.current).toStrictEqual({ skyOpacity: 0.2 });
  });

  it.each([
    ["full in the Skyfield layout", { layout: "skyfield" }, "1"],
    ["the link's behind another layout", { "skyfield.opacity": 0.6 }, "0.6"],
    ["the default when the link sets none", {}, "0.25"],
  ])("hydrates the build's shell, then is %s", (_name, search, opacity) => {
    const container = document.createElement("div");
    const onRecoverableError = vi.fn<(error: unknown) => void>();

    document.body.append(container);
    // The build draws the shell with no link to read.
    router.search = {};
    container.innerHTML = renderToString(createElement(Sky));

    router.search = search;
    render(createElement(Sky), {
      container,
      hydrate: true,
      onRecoverableError,
    });

    expect(onRecoverableError).not.toHaveBeenCalled();
    expect(container.querySelector("div")?.style.opacity).toBe(opacity);
  });
});
