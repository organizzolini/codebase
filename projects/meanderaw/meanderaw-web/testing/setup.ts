import "@codebase/testing/react/setup";
import { beforeEach } from "vitest";

import { installViewport } from "./viewport";

// jsdom does not scroll, and the router asks it to on every navigation.
globalThis.scrollTo = (): void => {};
// Nor does it scroll an element into view, scroll one, or animate: the scroll
// areas of the shared components ask after animations as they hide their
// scrollbars.
Element.prototype.scrollIntoView = (): void => {};
Element.prototype.scrollTo = (): void => {};
Element.prototype.getAnimations = (): Animation[] => [];

beforeEach(() => {
  installViewport();
});
