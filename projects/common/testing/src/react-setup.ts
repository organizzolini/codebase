import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";

import { matchMediaStandIn } from "./modules/browser-stand-ins/browser-stand-ins.utilities";

/**
 * The Vitest setup every React project's jsdom tests share: a `matchMedia`
 * components can read on render, a `ResizeObserver`, and the rendered tree
 * unmounted after each test. A project lists it in `setupFiles` after its own
 * setup.
 */

vi.stubGlobal("matchMedia", matchMediaStandIn);

// jsdom has no layout, so a size watcher has nothing to see. Assigned rather
// than stubbed, so `vi.unstubAllGlobals` cannot remove a project's own over it.
globalThis.ResizeObserver = class {
  public disconnect = vi.fn<() => void>();
  public observe = vi.fn<() => void>();
  public unobserve = vi.fn<() => void>();
};

afterEach(() => {
  cleanup();
});
