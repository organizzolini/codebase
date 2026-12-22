import { createContext } from "react";

import type { StripMenuState } from "./use-strip-menu.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** The one open menu of the strip around. */
export const StripMenuContext = createContext<StripMenuState>({
  openId: undefined,
  setOpenId: () => {},
});
