import { cleanup, configure } from "@testing-library/react";
import { afterAll, afterEach, beforeAll, vi } from "vitest";

import { matchMediaStandIn } from "./modules/browser-stand-ins/browser-stand-ins.utilities";
import * as holderModule from "./modules/browser-stand-ins/modules/test-server/test-server.constants";

import type {
  TestServer,
  TestServerHolder,
} from "./modules/browser-stand-ins/modules/test-server/test-server.types";

/**
 * The Vitest setup React jsdom tests share: an empty page, `matchMedia` and
 * `ResizeObserver` stand-ins, the rendered tree unmounted after each test, and
 * the registered test server run around a file's tests. `vitest-react.config`
 * lists it before an application's own, whose stand-ins win.
 */

/** The server these hooks started, if they are the ones that did. */
let started: undefined | { holder: TestServerHolder; server: TestServer };

// A loaded CI runner can take over the default second to draw what a press
// loads. Under Vitest's five, so a wait that fails still says what it sought.
configure({ asyncUtilTimeout: 4000 });

// `cleanup` leaves what the code itself adds to the body, such as the span
// Recharts measures text in, for the worker's later test files.
document.body.replaceChildren();

vi.stubGlobal("matchMedia", matchMediaStandIn);

// jsdom has no layout, so a size watcher has nothing to see. A project's own
// setup runs first, so what it installed stays. Assigned rather than stubbed,
// so `vi.unstubAllGlobals` cannot remove it.
if (!("ResizeObserver" in globalThis)) {
  Object.assign(globalThis, {
    ResizeObserver: class {
      public disconnect = vi.fn<() => void>();
      public observe = vi.fn<() => void>();
      public unobserve = vi.fn<() => void>();
    },
  });
}

beforeAll(async () => {
  const { CURRENT_TEST_SERVER: holder } = await importHolderModule();
  const { isStarted, server } = holder;

  if (server !== undefined && isStarted !== true) {
    server.start();
    holder.isStarted = true;
    started = { holder, server };
  }
});

afterEach(async () => {
  cleanup();

  // Only the hooks that started the server reset it, once a test.
  await started?.server.reset();
});

afterAll(async () => {
  if (started !== undefined) {
    started.server.stop();
    started.holder.isStarted = false;
    started = undefined;
  }

  // A file that calls `vi.resetModules()`, so that its `vi.mock` reaches
  // modules already loaded, leaves mocked ones behind. The holder coming back
  // as a new module shows the reset, and another drops them for the next file.
  if ((await importHolderModule()) !== holderModule) {
    vi.resetModules();
  }
});

/** Imports the holder afresh, as a file that reset the modules filled a new one. */
async function importHolderModule(): Promise<typeof holderModule> {
  return import("./modules/browser-stand-ins/modules/test-server/test-server.constants");
}
