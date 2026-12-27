import ts from "typescript";

// 🔐 Private Constants

// 🔑 Public Constants

/** A file that holds code, unlike a declaration. */
export const SOURCE_FILE = /(?<!\.d)\.[cm]?[jt]sx?$/u;

/** Folder of installed packages, whose files Node finds and runs itself. */
export const INSTALLED_FOLDER = "/node_modules/";

/**
 * What a file is compiled with, whatever its project says: decorators as NestJS reads them, and nothing beside the code.
 */
export const LOADED_COMPILER_OPTIONS: Readonly<ts.CompilerOptions> = {
  allowJs: true,
  composite: false,
  declaration: false,
  declarationMap: false,
  emitDeclarationOnly: false,
  emitDecoratorMetadata: true,
  experimentalDecorators: true,
  importHelpers: false,
  incremental: false,
  inlineSourceMap: false,
  isolatedDeclarations: false,
  // Finds what every other resolution does, extensionless imports included.
  moduleResolution: ts.ModuleResolutionKind.Bundler,
  noEmit: false,
  noEmitOnError: false,
  sourceMap: false,
};

/** How a program compiles ES modules, telling a type from a value without checking either. */
export const PROGRAM_COMPILER_OPTIONS: Readonly<ts.CompilerOptions> = {
  isolatedModules: false,
  module: ts.ModuleKind.ESNext,
  noCheck: true,
  skipLibCheck: true,
};

/** What has TypeScript tell a file's kind of module as Node does. */
export const NODE_COMPILER_OPTIONS: Readonly<ts.CompilerOptions> = {
  module: ts.ModuleKind.NodeNext,
  moduleResolution: ts.ModuleResolutionKind.NodeNext,
};
