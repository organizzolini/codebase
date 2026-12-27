import type { BuiltGraphs } from "./measurement.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** Nothing built yet, as a run starts. */
export const createBuiltGraphs = (): BuiltGraphs => ({
  neighborhoods: new Map(),
  nestjs: new Map(),
  nx: new Map(),
  python: new Map(),
  typescript: new Map(),
});
