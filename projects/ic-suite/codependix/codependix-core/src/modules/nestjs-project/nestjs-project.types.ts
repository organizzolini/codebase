import type { ProjectFolder } from "@codependix/input";
import type { Type } from "@nestjs/common";

// 🏷️ Types

/** A module in an explored NestJS container. */
export interface NestjsExploredModule {
  /**
   * Path to the file declaring the module class, relative to the project
   * root. Undefined for a module the project imports rather than declares.
   */
  readonly declaringFile?: string | undefined;
  /** The classes behind `imports`, in the same order. */
  readonly importedClasses?: readonly Type<unknown>[];
  /** Class names of the modules this one imports, in the container's order. */
  readonly imports: string[];
  /** The class itself, telling same names apart. */
  readonly moduleClass?: Type<unknown>;
  /** The module class name. */
  readonly name: string;
}

/** A workspace project tagged `framework:nestjs`. */
export interface NestjsProject extends ProjectFolder {
  /**
   * Name of the class the root module file exports, when it has one.
   *
   * Defined exactly when `rootModuleFile` is.
   */
  readonly rootModuleExport: string | undefined;
  /**
   * Absolute path of the project's root module file, when it has one.
   * Undefined for a library, whose container is synthetic.
   */
  readonly rootModuleFile: string | undefined;
  /** Absolute path of the TypeScript configuration its modules compile under. */
  readonly tsconfigPath: string;
}

/**
 * Where a project's root module lives, as the workspace configuration
 * declares it.
 */
export interface NestjsRootModule {
  /** Name of the class the file exports. */
  readonly export: string;
  /** Path of the root module file, relative to the project root. */
  readonly file: string;
}
