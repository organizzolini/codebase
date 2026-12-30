import type { NestApplicationOptions } from "@nestjs/common";

// 🔐 Private Constants

// 🔑 Public Constants

/** Options passed when booting the cached plugin application context. */
export const PLUGIN_CONTEXT_OPTIONS: Readonly<NestApplicationOptions> = {
  abortOnError: false,
  logger: false,
};

/** Glob for `createNodes`: either file may declare a project. */
export const PROJECT_CONFIGURATION_GLOB = "**/{project.json,package.json}";

/** `globalThis` key for the cached context, surviving plugin isolation reloads. */
export const PLUGIN_CONTEXT_GLOBAL_KEY = "__conformetryPluginContext";

/** How many of the instances no project holds a warning names. */
export const NAMED_INSTANCE_COUNT = 5;
