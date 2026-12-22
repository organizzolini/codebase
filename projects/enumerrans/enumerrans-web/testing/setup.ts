import "@codebase/testing/react/setup";
import { afterAll, afterEach, beforeAll } from "vitest";

import {
  resetGraphqlMockServer,
  startGraphqlMockServer,
  stopGraphqlMockServer,
} from "@codebase/interface/testing";

// jsdom does not scroll, and the router asks it to on every navigation.
globalThis.scrollTo = (): void => {};
// Nor does it animate: the shared components ask after animations as they
// hide their scrollbars.
Element.prototype.scrollIntoView = (): void => {};
Element.prototype.getAnimations = (): Animation[] => [];

beforeAll(() => {
  startGraphqlMockServer();
});

afterEach(async () => {
  await resetGraphqlMockServer();
});

afterAll(() => {
  stopGraphqlMockServer();
});
