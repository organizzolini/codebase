import { z } from "zod";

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
export const MODULE_FILE = /\.module\.[cm]?[jt]s$/u;

/** A source file that is neither a declaration nor a test. */
export const MODULE_SOURCE_FILE =
  /^(?!.*(?:\.d|[.-](?:spec|test))\.[cm]?[jt]sx?$).*\.[cm]?[jt]sx?$/u;

/** The end of a JavaScript file's name, which a compiler may have written beside its source. */
export const JAVASCRIPT_EXTENSION = /\.([cm]?)js(x?)$/u;

/** The package that declares `@Module`. */
export const NESTJS_COMMON = "@nestjs/common";

/** The packages that only a NestJS project imports. */
export const NESTJS_PACKAGES: readonly string[] = [
  NESTJS_COMMON,
  "@nestjs/core",
];

/** The dependencies of a manifest, by the kind it lists them under. */
export const manifestSchema = z.object({
  dependencies: z.record(z.string(), z.unknown()).default({}),
  devDependencies: z.record(z.string(), z.unknown()).default({}),
  optionalDependencies: z.record(z.string(), z.unknown()).default({}),
  peerDependencies: z.record(z.string(), z.unknown()).default({}),
});

/** Whether a manifest's dependencies list NestJS. */
export const isListed = (names: object): boolean =>
  NESTJS_PACKAGES.some((name) => name in names);

/** The end of a declaration that takes a package it requires, named in full. */
export const REQUIRED = /=\s*require\(\s*["'`]([^"'`]+)["'`]\s*\)$/u;
