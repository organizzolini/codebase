import type { BuiltGraphs } from "./graph-reader.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** Nothing built yet, as a run starts. */
export const createBuiltGraphs = (): BuiltGraphs => ({
  nestjs: new Map(),
  python: new Map(),
  typescript: new Map(),
});
