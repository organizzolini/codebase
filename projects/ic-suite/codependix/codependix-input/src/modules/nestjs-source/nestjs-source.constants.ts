import { z } from "zod";

import type { ModuleFile } from "./nestjs-source.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** Nx tag that marks a project as a NestJS one, whatever its files. */
export const NESTJS_PROJECT_TAG = "framework:nestjs";

/** Folder modules are read from where a project has one. */
export const DEFAULT_SOURCE_FOLDER = "src";

/** Folders holding no module an application loads. */
export const EXCLUDED_FOLDER_NAMES: ReadonlySet<string> = new Set([
  ".git",
  ".nx",
  "__mocks__",
  "__tests__",
  "coverage",
  "dist",
  "node_modules",
]);

/** What NestJS's own generators name a module's file. */
export const MODULE_FILE_SUFFIX = ".module.ts";

/** A TypeScript file that is neither a declaration nor a test. */
export const MODULE_SOURCE_FILE =
  /^(?!.*(?:\.d|[.-](?:spec|test))\.[cm]?tsx?$).*\.[cm]?tsx?$/u;

/** The package that declares `@Module`. */
export const NESTJS_COMMON = "@nestjs/common";

/** Text of a file that imports NestJS. */
export const NESTJS_IMPORT =
  /(?:from|require\()\s*["']@nestjs\/(?:common|core)["']/u;

/** Text of a file that starts an application, as `main.ts` does. */
export const APPLICATION_START = /\b(?:Command|Nest)Factory\s*\./u;

/** The dependencies of a manifest, by the kind it lists them under. */
export const manifestSchema = z.object({
  dependencies: z.record(z.string(), z.unknown()).default({}),
  devDependencies: z.record(z.string(), z.unknown()).default({}),
  peerDependencies: z.record(z.string(), z.unknown()).default({}),
});

/** Refuses a library's module whose file starts an application when imported. */
export class ApplicationStartError extends Error {
  constructor({ fileName, moduleNames }: ModuleFile) {
    super(
      `${fileName} declares ${moduleNames.join(", ")} and starts an application when imported, so its modules cannot be read. Move them to a file of their own.`,
    );
    this.name = "ApplicationStartError";
  }
}
