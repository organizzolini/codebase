// 🏷️ Types

/** A class NestJS can construct, such as a module or a resolver. */
export type Class = abstract new (...arguments_: never[]) => unknown;

/** A module in `imports`: a class or a dynamic module. */
export type ModuleReference = Class | { imports?: unknown[]; module: Class };

/** The flags `schema` accepts. */
export interface SchemaOptions {
  /** Fails when the file is not the schema, instead of writing it. */
  check?: boolean;
  /** The file the schema is written to, or compared with under `check`. */
  output?: string;
}
