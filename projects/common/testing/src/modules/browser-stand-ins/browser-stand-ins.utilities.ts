// 🌎 Public Functions

/**
 * A jsdom stand-in for `window.matchMedia`, which components read on render:
 * every query reports no match and no listener is ever called.
 */
export function matchMediaStandIn(query: string): MediaQueryList {
  const list = {
    addEventListener: ignore,
    dispatchEvent: () => false,
    matches: false,
    media: query,
    onchange: null,
    removeEventListener: ignore,
  };

  return Object.assign(list, {
    addListener: ignore,
    removeListener: ignore,
  }) as MediaQueryList;
}

// 🔏 Private Functions

/** Does nothing, as a listener registration the stand-in never acts on. */
function ignore(): void {}
