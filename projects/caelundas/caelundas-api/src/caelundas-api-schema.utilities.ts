import { MODULE_METADATA } from "@nestjs/common/constants";
import { NestFactory } from "@nestjs/core";
import {
  GraphQLSchemaBuilderModule,
  GraphQLSchemaFactory,
} from "@nestjs/graphql";

import {
  PRINT_SCHEMA,
  RESOLVER_METADATA,
} from "./caelundas-api-schema.constants";

import type { Class, ModuleReference } from "./caelundas-api-schema.types";

/**
 * Finds every resolver class a module provides, through the modules it
 * imports, so a new resolver reaches the schema without being listed anywhere
 * else.
 */
export function findResolvers(
  root: ModuleReference,
  visited = new Set<unknown>(),
): Class[] {
  const isDynamic = typeof root === "object";
  const module = isDynamic ? root.module : root;
  if (visited.has(module)) return [];
  visited.add(module);

  const imports = [
    ...readMetadata(MODULE_METADATA.IMPORTS, module),
    ...(isDynamic ? (root.imports ?? []) : []),
  ].filter((value) => isModuleReference(value));

  return [
    ...readMetadata(MODULE_METADATA.PROVIDERS, module).filter((provider) =>
      isResolver(provider),
    ),
    ...imports.flatMap((imported) => findResolvers(imported, visited)),
  ];
}

/**
 * Prints the schema the root module's resolvers define, the one the API
 * serves, without starting the API or reaching a database.
 */
export async function printApiSchema(root: ModuleReference): Promise<string> {
  const application = await NestFactory.createApplicationContext(
    GraphQLSchemaBuilderModule,
    { logger: false },
  );

  try {
    const schema = await application
      .get(GraphQLSchemaFactory)
      .create(findResolvers(root));

    return `${PRINT_SCHEMA(schema)}\n`;
  } finally {
    await application.close();
  }
}

/**
 * Whether an import names a module: a class or a dynamic module. Forward
 * references and promises hold no providers to read.
 */
function isModuleReference(value: unknown): value is ModuleReference {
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
function isResolver(provider: unknown): provider is Class {
  return (
    typeof provider === "function" &&
    Reflect.hasMetadata(RESOLVER_METADATA, provider)
  );
}

/**
 * Reads one `@Module()` metadata list of a class.
 */
function readMetadata(key: string, target: object): unknown[] {
  const value: unknown = Reflect.getMetadata(key, target);

  return Array.isArray(value) ? (value as unknown[]) : [];
}
