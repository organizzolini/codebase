import { afterEach, describe, expect, it, vi } from "vitest";

import { setViewportWidth } from "../../../../../../../testing/browser/viewport";

import { readWideViewport } from "./use-wide-viewport.utilities";

describe(readWideViewport, () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("is true from a tablet's width and false on a phone", () => {
    setViewportWidth(768);

    expect(readWideViewport()).toBe(true);

    setViewportWidth(375);

    expect(readWideViewport()).toBe(false);
  });

  it("is undefined where there is no page to measure, as on a server", () => {
    vi.stubGlobal("matchMedia", undefined);

    expect(readWideViewport()).toBeUndefined();
  });
});
