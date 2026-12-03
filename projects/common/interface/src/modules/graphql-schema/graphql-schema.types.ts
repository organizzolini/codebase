// 🏷️ Types

/** A class NestJS can construct, such as a module or a resolver. */
export type Class = abstract new (...arguments_: never[]) => unknown;

/** A dynamic module: a class plus its own providers and imports. */
export interface DynamicModuleReference {
  /** The imports it adds to its class's. */
  imports?: unknown[];
  /** The module class it configures. */
  module: Class;
  /** The providers it adds to its class's. */
  providers?: unknown[];
}

/** The flags `graphql-schema` accepts. */
export interface GraphqlSchemaOptions {
  /** Fails when the schema file is not current, instead of writing it. */
  check?: boolean;
  /** The class the root module file exports. */
  export?: string;
  /** The file that exports the API's root module. */
  module?: string;
  /** The schema file to write, or to compare with under `check`. */
  output?: string;
}

/** The `GraphQLModule.forRoot` options this command reads. */
export interface GraphqlSchemaSettings {
  /** The options the API builds its schema with, such as orphaned types. */
  buildSchemaOptions?: Record<string, unknown>;
  /** Whether the API sorts its schema, so field order never follows load order. */
  sortSchema?: boolean;
}

/** A module in `imports`: a class or a dynamic module. */
export type ModuleReference = Class | DynamicModuleReference;
