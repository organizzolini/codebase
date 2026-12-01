import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

import { Injectable } from "@nestjs/common";
import {
  ENTRY_PROVIDER_WATERMARK,
  MODULE_METADATA,
} from "@nestjs/common/constants";
import { NestFactory } from "@nestjs/core";
import {
  GRAPHQL_MODULE_OPTIONS,
  GRAPHQL_SDL_FILE_HEADER,
  GraphQLSchemaBuilderModule,
  GraphQLSchemaFactory,
} from "@nestjs/graphql";

import {
  PRINT_SCHEMA,
  RESOLVER_METADATA,
  SORT_SCHEMA,
} from "./graphql-schema.constants";

import type {
  Class,
  GraphqlSchemaSettings,
  ModuleReference,
} from "./graphql-schema.types";
import type { NestApplicationContextOptions } from "@nestjs/common/interfaces/nest-application-context-options.interface";

/**
 * Prints the GraphQL schema the API's resolvers define, and keeps a file in
 * step with it, without starting the API or reaching a database.
 */
@Injectable()
export class GraphqlSchemaService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Lists the providers of a module and of every module it imports, each once,
   * with a dynamic module's own.
   */
  private collectProviders(
    root: ModuleReference,
    visited = new Set<unknown>(),
  ): unknown[] {
    const isDynamic = typeof root === "object";
    const module = isDynamic ? root.module : root;
    if (visited.has(module)) return [];
    visited.add(module);

    const imports = [
      ...this.readMetadata(MODULE_METADATA.IMPORTS, module),
      ...(isDynamic ? (root.imports ?? []) : []),
    ].filter((value) => this.isModuleReference(value));

    return [
      ...this.readMetadata(MODULE_METADATA.PROVIDERS, module),
      ...(isDynamic ? (root.providers ?? []) : []),
      ...imports.flatMap((imported) =>
        this.collectProviders(imported, visited),
      ),
    ];
  }

  /** Whether a value is a class, which NestJS can construct. */
  private isClass(value: unknown): value is Class {
    return typeof value === "function";
  }

  /**
   * Whether an import names a module: a class or a dynamic module. Forward
   * references and promises hold no providers to read.
   */
  private isModuleReference(value: unknown): value is ModuleReference {
    if (typeof value === "function") return true;

    return (
      typeof value === "object" &&
      value !== null &&
      "module" in value &&
      typeof value.module === "function"
    );
  }

  /**
   * Whether a provider hands `GraphQLModule` its options.
   */
  private isOptionsProvider(
    provider: unknown,
  ): provider is { useValue: GraphqlSchemaSettings } {
    return (
      typeof provider === "object" &&
      provider !== null &&
      "provide" in provider &&
      provider.provide === GRAPHQL_MODULE_OPTIONS &&
      "useValue" in provider &&
      typeof provider.useValue === "object" &&
      provider.useValue !== null
    );
  }

  /**
   * Whether a provider is a resolver. `@Resolver()` marks a class with a type
   * through `RESOLVER_METADATA`; one that names no type carries only the entry
   * provider watermark, the only mark `@nestjs/graphql` 14.2 leaves on it.
   */
  private isResolver(provider: unknown): provider is Class {
    return (
      this.isClass(provider) &&
      (Reflect.hasMetadata(RESOLVER_METADATA, provider) ||
        Reflect.hasMetadata(ENTRY_PROVIDER_WATERMARK, provider))
    );
  }

  /**
   * Reads one `@Module()` metadata list of a class.
   */
  private readMetadata(key: string, target: object): unknown[] {
    const value: unknown = Reflect.getMetadata(key, target);

    return Array.isArray(value) ? (value as unknown[]) : [];
  }

  // 🌎 Public Methods

  /**
   * Finds every resolver class a module provides, through the modules it
   * imports, so a new resolver reaches the schema without being listed
   * anywhere else.
   */
  public findResolvers(root: ModuleReference): Class[] {
    return this.collectProviders(root).filter((provider) =>
      this.isResolver(provider),
    );
  }

  /**
   * Finds the options the root module hands `GraphQLModule`, which name the
   * schema file and how the schema is built, so no API repeats them.
   */
  public findSettings(root: ModuleReference): GraphqlSchemaSettings {
    const provider = this.collectProviders(root).find((candidate) =>
      this.isOptionsProvider(candidate),
    );
    if (this.isOptionsProvider(provider)) return provider.useValue;

    throw new Error("The root module imports no GraphQLModule.forRoot");
  }

  /**
   * Whether the file already holds exactly this schema. A missing file does not.
   */
  public async isCurrent(file: string, schema: string): Promise<boolean> {
    const committed = await readFile(file, "utf8").catch(() => "");

    return committed === schema;
  }

  /**
   * Loads the root module class a file exports, as the API's own entry does.
   */
  public async load(file: string, name: string): Promise<Class> {
    const loaded = (await import(
      pathToFileURL(path.resolve(file)).href
    )) as Record<string, unknown>;
    const root = loaded[name];
    if (!this.isClass(root)) {
      throw new TypeError(`${file} exports no class named ${name}`);
    }

    return root;
  }

  /**
   * Prints the schema the root module's resolvers define, the one the API
   * serves, in the form NestJS writes it: its header, then the schema.
   */
  public async print(
    root: ModuleReference,
    settings: GraphqlSchemaSettings = {},
  ): Promise<string> {
    const options: Pick<NestApplicationContextOptions, "logger"> = {
      logger: false,
    };
    const application = await NestFactory.createApplicationContext(
      GraphQLSchemaBuilderModule,
      options,
    );

    try {
      const schema = await application
        .get(GraphQLSchemaFactory)
        .create(this.findResolvers(root), settings.buildSchemaOptions ?? {});

      return (
        GRAPHQL_SDL_FILE_HEADER +
        PRINT_SCHEMA(
          settings.sortSchema === true ? SORT_SCHEMA(schema) : schema,
        )
      );
    } finally {
      await application.close();
    }
  }

  /**
   * Writes the schema to the file.
   */
  public async write(file: string, schema: string): Promise<void> {
    await writeFile(file, schema);
  }
}
