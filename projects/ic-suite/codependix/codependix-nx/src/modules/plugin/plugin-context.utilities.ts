import "reflect-metadata";
import { NestFactory } from "@nestjs/core";

import { MainModule } from "../../codependix-nx.module";
import { registerTranspiler } from "../gate/gate-transpiler.utilities";

import {
  PLUGIN_CONTEXT_GLOBAL_KEY,
  PLUGIN_CONTEXT_OPTIONS,
} from "./plugin.constants";
import { PluginService } from "./plugin.service";

import type { PluginContextGlobal } from "./plugin.types";
import type { INestApplicationContext } from "@nestjs/common";

// 🌎 Public Functions

/**
 * Boots a run's context, apart from the cached one, under the transpiler hooks. Closing it
 * unregisters them.
 */
export async function openRunContext(): Promise<INestApplicationContext> {
  const unregister = registerTranspiler();

  try {
    const context = await NestFactory.createApplicationContext(
      MainModule,
      PLUGIN_CONTEXT_OPTIONS,
    );
    const close = context.close.bind(context);

    return Object.assign(context, {
      close: async (): Promise<void> => {
        try {
          await close();
        } finally {
          unregister();
        }
      },
    });
  } catch (error) {
    unregister();
    throw error;
  }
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

  globalScope[PLUGIN_CONTEXT_GLOBAL_KEY] ??=
    NestFactory.createApplicationContext(MainModule, PLUGIN_CONTEXT_OPTIONS);

  return await globalScope[PLUGIN_CONTEXT_GLOBAL_KEY];
}
