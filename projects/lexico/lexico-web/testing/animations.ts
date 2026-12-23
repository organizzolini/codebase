import { vi } from "vitest";

/**
 * jsdom has no animations, and the nested option menu's scroll area asks for
 * them. A stand-in for a test file that opens the menu, kept out of the shared
 * setup because every other popup waits differently once it exists. Unit test
 * files share `Element`, so each calls `beforeAll(stubAnimations)`, which removes it.
 */
export function stubAnimations(): () => void {
  Element.prototype.getAnimations = vi.fn<Element["getAnimations"]>(() => []);

  return () => {
    Reflect.deleteProperty(Element.prototype, "getAnimations");
  };
}
