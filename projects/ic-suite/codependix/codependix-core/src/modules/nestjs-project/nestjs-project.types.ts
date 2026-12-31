import type {
  ModuleSource,
  ResolvedCodependixConfiguration,
} from "@codependix/input";
import type { Type } from "@nestjs/common";

// 🏷️ Types

/** What the configuration says of NestJS projects. */
export type NestjsConfiguration = Pick<
  ResolvedCodependixConfiguration,
  | "nestjsRootModules"
  | "nestjsSourceFolder"
  | "projectDetection"
  | "projectTsconfigPath"
>;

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

/** A workspace project whose NestJS container is explored. */
export interface NestjsProject extends ModuleSource {
  /**
   * Name of the class the root module file exports, when it has one.
   *
   * Defined exactly when `rootModuleFile` is.
   */
  readonly rootModuleExport: string | undefined;
  /** Absolute path of the TypeScript configuration its modules compile under. */
  readonly tsconfigPath: string;
}
