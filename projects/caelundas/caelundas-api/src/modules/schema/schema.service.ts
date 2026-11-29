import { readFile, writeFile } from "node:fs/promises";

import { Injectable } from "@nestjs/common";
import { MODULE_METADATA } from "@nestjs/common/constants";
import { NestFactory } from "@nestjs/core";
import {
  GRAPHQL_SDL_FILE_HEADER,
  GraphQLSchemaBuilderModule,
  GraphQLSchemaFactory,
} from "@nestjs/graphql";

import { PRINT_SCHEMA, RESOLVER_METADATA } from "./schema.constants";

import type { Class, ModuleReference } from "./schema.types";

/**
 * Prints the GraphQL schema the API's resolvers define, and keeps a file in
 * step with it, without starting the API or reaching a database.
 */
@Injectable()
export class SchemaService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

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
   * Whether a provider is a resolver, which `@Resolver()` marks even when it
   * names no type.
   */
  private isResolver(provider: unknown): provider is Class {
    return (
      typeof provider === "function" &&
      Reflect.hasMetadata(RESOLVER_METADATA, provider)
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
  public findResolvers(
    root: ModuleReference,
    visited = new Set<unknown>(),
  ): Class[] {
    const isDynamic = typeof root === "object";
    const module = isDynamic ? root.module : root;
    if (visited.has(module)) return [];
    visited.add(module);

    const imports = [
      ...this.readMetadata(MODULE_METADATA.IMPORTS, module),
      ...(isDynamic ? (root.imports ?? []) : []),
    ].filter((value) => this.isModuleReference(value));

    return [
      ...this.readMetadata(MODULE_METADATA.PROVIDERS, module).filter(
        (provider) => this.isResolver(provider),
      ),
      ...imports.flatMap((imported) => this.findResolvers(imported, visited)),
    ];
  }

  /**
   * Whether the file already holds exactly this schema. A missing file does not.
   */
  public async isCurrent(file: string, schema: string): Promise<boolean> {
    const committed = await readFile(file, "utf8").catch(() => "");

    return committed === schema;
  }

  /**
   * Prints the schema the root module's resolvers define, the one the API
   * serves, in the form NestJS writes it: its header, then the schema.
   */
  public async print(root: ModuleReference): Promise<string> {
    const application = await NestFactory.createApplicationContext(
      GraphQLSchemaBuilderModule,
      { logger: false },
    );

    try {
      const schema = await application
        .get(GraphQLSchemaFactory)
        .create(this.findResolvers(root));

      return GRAPHQL_SDL_FILE_HEADER + PRINT_SCHEMA(schema);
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
