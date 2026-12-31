import "reflect-metadata";
import { NestFactory } from "@nestjs/core";

import { LoggerService } from "@codebase/observability";

import { MainModule } from "../../coinagerie-nx.module";

import {
  PLUGIN_CONTEXT_GLOBAL_KEY,
  PLUGIN_CONTEXT_OPTIONS,
} from "./plugin.constants";
import { PluginService } from "./plugin.service";

import type { PluginContextGlobal } from "./plugin.types";
import type { INestApplicationContext } from "@nestjs/common";

// 🌎 Public Functions

/** Boots a context for a run, apart from the cached one. Its caller closes it. */
export async function openRunContext(): Promise<INestApplicationContext> {
  // An executor prints its report to standard output, so log lines go elsewhere.
  LoggerService.logToStandardError();

  return await NestFactory.createApplicationContext(
    MainModule,
    PLUGIN_CONTEXT_OPTIONS,
  );
}

/** Resolves the service backing target inference. */
export async function resolvePluginService(): Promise<PluginService> {
  const context = await resolvePluginContext();

  return context.get(PluginService);
}

// 🔏 Private Functions

/**
 * Returns this process's Nest context, cached on `globalThis`. Stores the
 * pending promise so concurrent callers share one bootstrap.
 */
async function resolvePluginContext(): Promise<INestApplicationContext> {
  const globalScope: PluginContextGlobal = globalThis;

  globalScope[PLUGIN_CONTEXT_GLOBAL_KEY] ??= openRunContext();

  return await globalScope[PLUGIN_CONTEXT_GLOBAL_KEY];
}
