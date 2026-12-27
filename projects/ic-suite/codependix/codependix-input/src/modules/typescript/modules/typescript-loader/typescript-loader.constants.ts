import ts from "typescript";

// 🔐 Private Constants

// 🔑 Public Constants

/** A TypeScript file that holds code, unlike a declaration. */
export const TYPESCRIPT_SOURCE = /(?<!\.d)\.[cm]?tsx?$/u;

/** Folder of installed packages, whose files Node finds and runs itself. */
export const INSTALLED_FOLDER = "/node_modules/";

/**
 * What a file is compiled with, whatever its project says: decorators as NestJS reads them, and nothing beside the code.
 */
export const LOADED_COMPILER_OPTIONS: Readonly<ts.CompilerOptions> = {
  emitDecoratorMetadata: true,
  experimentalDecorators: true,
  importHelpers: false,
  inlineSourceMap: false,
  // Finds what every other resolution does, extensionless imports included.
  moduleResolution: ts.ModuleResolutionKind.Bundler,
  sourceMap: false,
};

/** What has TypeScript tell a file's kind of module as Node does. */
export const NODE_COMPILER_OPTIONS: Readonly<ts.CompilerOptions> = {
  module: ts.ModuleKind.NodeNext,
  moduleResolution: ts.ModuleResolutionKind.NodeNext,
};
