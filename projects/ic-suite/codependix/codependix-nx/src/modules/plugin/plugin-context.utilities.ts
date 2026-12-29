import "reflect-metadata";
import { NestFactory } from "@nestjs/core";

import { LoggerService } from "@codebase/observability";

import { MainModule } from "../../codependix-nx.module";

import {
  PLUGIN_CONTEXT_GLOBAL_KEY,
  PLUGIN_CONTEXT_OPTIONS,
} from "./plugin.constants";
import { PluginService } from "./plugin.service";

import type { PluginContextGlobal } from "./plugin.types";
import type { INestApplicationContext } from "@nestjs/common";

// 🌎 Public Functions

/** Boots a run's context, apart from the cached one. */
export async function openRunContext(): Promise<INestApplicationContext> {
  // An executor prints its report to standard output, so log lines go elsewhere.
  LoggerService.logToStandardError();

  return NestFactory.createApplicationContext(
    MainModule,
    PLUGIN_CONTEXT_OPTIONS,
  );
}

/** Resolves the service behind target inference. */
export async function resolvePluginService(): Promise<PluginService> {
  const context = await resolvePluginContext();

  return context.get(PluginService);
}

// 🔏 Private Functions

/**
 * Builds, or returns, the process's application context. Cached on `globalThis`, so the
 * daemon shares one bootstrap.
 */
async function resolvePluginContext(): Promise<INestApplicationContext> {
  const globalScope: PluginContextGlobal = globalThis;

  globalScope[PLUGIN_CONTEXT_GLOBAL_KEY] ??= openRunContext();

  return await globalScope[PLUGIN_CONTEXT_GLOBAL_KEY];
}
