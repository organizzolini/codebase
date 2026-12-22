import { renderHook } from "@testing-library/react";
import { afterAll, describe, expect, it, vi } from "vitest";

import { useWidthReload } from "./use-width-reload";

// Test files share a module registry: empty it so this file's mocks reach
// modules already loaded.
vi.hoisted(() => {
  vi.resetModules();
});

const invalidate = vi.hoisted(() => vi.fn<() => Promise<void>>());

vi.mock(import("@tanstack/react-router"), async (importOriginal) => {
  const original = await importOriginal();

  return { ...original, useRouter: vi.fn(() => ({ invalidate })) as never };
});

describe(useWidthReload, () => {
  // Later test files share the registry, so drop the mocked modules.
  afterAll(() => {
    vi.resetModules();
  });

  it("returns its result", () => {
    const { result } = renderHook(() =>
      useWidthReload({ isLayoutNamed: false, isWide: false }),
    );

    expect(result.current).toStrictEqual({});
  });

  it("reloads when the width changes and the link names no layout", () => {
    const { rerender } = renderHook(useWidthReload, {
      initialProps: { isLayoutNamed: false, isWide: false },
    });

    expect(invalidate).not.toHaveBeenCalled();

    rerender({ isLayoutNamed: false, isWide: true });

    expect(invalidate).toHaveBeenCalledTimes(1);
  });

  it("does not reload when the link names its layout", () => {
    invalidate.mockClear();
    const { rerender } = renderHook(useWidthReload, {
      initialProps: { isLayoutNamed: true, isWide: false },
    });

    rerender({ isLayoutNamed: true, isWide: true });

    expect(invalidate).not.toHaveBeenCalled();
  });
});
