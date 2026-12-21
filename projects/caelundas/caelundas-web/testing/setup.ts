import "@codebase/testing/react/setup";
import { configure } from "@testing-library/react";
import { afterAll, afterEach, beforeAll, beforeEach } from "vitest";

import {
  resetGraphqlMockServer,
  startGraphqlMockServer,
  stopGraphqlMockServer,
} from "@codebase/interface/testing";

import {
  CALENDAR_EVENTS_CACHE,
  CONSTANTS_CACHE,
  FACETS_CACHE,
  PENDING_CALENDAR_BATCH,
} from "../src/components/calendar-frame/events-api.constants";
import { CATALOG_CACHE } from "../src/components/calendar-page/components/index-calendar/components/calendar-providers/components/metric-catalog-provider/metric-catalog-provider.constants";

import { installViewport } from "./viewport";

// A loaded CI runner can take over a second, the default, to draw what a press loads; a wait that succeeds ends at once either way.
configure({ asyncUtilTimeout: 10_000 });

// jsdom lays nothing out, so it neither scrolls, animates nor resizes an
// element. The time grid scrolls to its first hour and watches its
// scrollbar's width on mount, and the scroll areas ask after animations as
// they hide their scrollbars, all of which do nothing here.
const ignore = (): void => {};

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

beforeAll(() => {
  startGraphqlMockServer();
});

beforeEach(() => {
  installViewport();
});

afterEach(async () => {
  // First, as a response still on its way would fill the caches again.
  await resetGraphqlMockServer();
  // The constants files, not the loader's utilities, which would load the
  // whole filter and grouping model into every test file's setup.
  CALENDAR_EVENTS_CACHE.clear();
  PENDING_CALENDAR_BATCH.current = undefined;
  CONSTANTS_CACHE.clear();
  FACETS_CACHE.clear();
  CATALOG_CACHE.clear();
});

afterAll(() => {
  stopGraphqlMockServer();
});
