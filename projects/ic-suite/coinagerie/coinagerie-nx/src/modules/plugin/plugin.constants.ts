import type { NestApplicationOptions } from "@nestjs/common";

// 🔐 Private Constants

// 🔑 Public Constants

/** Options passed when booting the cached plugin application context. */
export const PLUGIN_CONTEXT_OPTIONS: Readonly<NestApplicationOptions> = {
  abortOnError: false,
  logger: false,
};

/** Every manifest that can make a folder a project. */
export const PROJECT_MANIFEST_GLOB = "**/{project.json,package.json}";

/** Whole-project input, since Nx cannot see which files matter. */
export const PROJECT_FILES_INPUT = "{projectRoot}/**/*";

/** Global cache key; a module cache splits on plugin reloads. */
export const PLUGIN_CONTEXT_GLOBAL_KEY = "__coinageriePluginContext";
