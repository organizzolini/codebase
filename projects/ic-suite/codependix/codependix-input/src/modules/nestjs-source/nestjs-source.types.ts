// 🏷️ Types

import type { TypescriptProject } from "../typescript/typescript.types";

/** The NestJS modules one file declares. */
export interface ModuleFile {
  /** Absolute path of the file. */
  readonly fileName: string;
  /** Whether it is a `*.module.ts` or `*.module.js`, whose every exported `…Module` is one. */
  readonly isModuleFile: boolean;
  /** The classes decorated as modules, usually with `@Module`; `default` for a nameless one. */
  readonly moduleNames: readonly string[];
}

/** Where a project's modules are, and which of them is its root. */
export interface ModuleSource extends TypescriptProject {
  /** Absolute path of an application's root module; none for a library. */
  readonly rootModuleFile: string | undefined;
  /** Folder of the project to read, if the configuration names one. */
  readonly sourceFolder: string | undefined;
}

/** How a manifest lists NestJS: for the code, for development alone, or not. */
export type NestjsListing = "development" | "none" | "runtime";
