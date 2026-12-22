import "@codebase/testing/react/setup";
import { configure } from "@testing-library/react";
import { afterAll, afterEach, beforeAll, beforeEach, vi } from "vitest";

import { graphqlLifecycle } from "./api/graphql-lifecycle";
import * as viewport from "./viewport";

// A loaded CI runner can take over a second, the default, to draw what a press loads; a wait that succeeds ends at once either way.
configure({ asyncUtilTimeout: 10_000 });

// jsdom lays nothing out, so it neither scrolls, animates nor resizes an
// element. The time grid scrolls to its first hour and watches its
// scrollbar's width on mount, and the scroll areas ask after animations as
// they hide their scrollbars, all of which do nothing here.
const ignore = (): void => {};

// `cleanup` leaves what the code itself adds to the body, such as the span
// Recharts measures text in, for the worker's later test files.
document.body.replaceChildren();

Element.prototype.scrollTo = ignore;
globalThis.scrollTo = ignore;
Element.prototype.getAnimations = (): Animation[] => [];
// A resize observer reports its element's size as soon as it observes it,
// as a browser's does, read from whatever size a test gives the element.
globalThis.ResizeObserver = class {
  constructor(callback: ResizeObserverCallback) {
    this.observe = (target) => {
      callback(
        [
          {
            borderBoxSize: [],
            contentBoxSize: [],
            contentRect: target.getBoundingClientRect(),
            devicePixelContentBoxSize: [],
            target,
          },
        ],
        this,
      );
    };
  }
  disconnect = ignore;
  observe: (target: Element) => void;

  unobserve = ignore;
};

// Empty until a test file imports `graphql-api.ts`. With `isolate: false`
// the holder stays filled for each later file in the worker.
beforeAll(() => {
  graphqlLifecycle.start?.();
});

beforeEach(() => {
  viewport.installViewport();
});

afterEach(async () => {
  await graphqlLifecycle.reset?.();
});

afterAll(async () => {
  graphqlLifecycle.stop?.();

  // A file that calls `vi.resetModules()`, so that its `vi.mock` reaches
  // modules already loaded, leaves mocked ones behind. `viewport` coming back
  // as a new module shows the reset, and another drops them for the next file.
  if ((await import("./viewport")) !== viewport) {
    vi.resetModules();
  }
});
