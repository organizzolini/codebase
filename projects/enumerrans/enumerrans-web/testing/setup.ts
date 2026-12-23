// jsdom does not scroll, and the router asks it to on every navigation.
globalThis.scrollTo = (): void => {};
// Nor does it animate: the shared components ask after animations as they
// hide their scrollbars.
Element.prototype.scrollIntoView = (): void => {};
Element.prototype.getAnimations = (): Animation[] => [];
