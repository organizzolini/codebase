import { createContext } from "react";

import type { StripMenuState } from "./use-strip-menu.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** The one open menu of the strip around, if any. */
export const StripMenuContext = createContext<StripMenuState | undefined>(
  undefined,
);
