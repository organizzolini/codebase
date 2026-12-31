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

/** Why a Python project has no file. */
export const NO_PYTHON_FILE = "no .py file found";

/** Why a TypeScript project has no file. */
export const describeNoSource = (projectTsconfigPath: string): string =>
  `${projectTsconfigPath} names no source file`;
