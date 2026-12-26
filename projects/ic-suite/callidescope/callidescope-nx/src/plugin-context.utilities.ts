import "reflect-metadata";
import { NestFactory } from "@nestjs/core";

import { MainModule } from "./callidescope-nx.module";
import { AddressService } from "./modules/address/address.service";
import { CompareTaskService } from "./modules/compare-task/compare-task.service";
import { MeasureTaskService } from "./modules/measure-task/measure-task.service";
import { OptionsService } from "./modules/options/options.service";
import {
  PLUGIN_CONTEXT_GLOBAL_KEY,
  PLUGIN_CONTEXT_OPTIONS,
} from "./modules/plugin/plugin.constants";
import { PluginService } from "./modules/plugin/plugin.service";
import { ProjectsService } from "./modules/projects/projects.service";
import { ScopeService } from "./modules/scope/scope.service";

import type { PluginContextGlobal } from "./modules/plugin/plugin.types";
import type { INestApplicationContext } from "@nestjs/common";

// 🌎 Public Functions

/** Resolves the service backing the `depth` and `breadth` lookups. */
export async function resolveAddressService(): Promise<AddressService> {
  const context = await resolvePluginContext();

  return context.get(AddressService);
}

/** Resolves the service backing the `compare` executor. */
export async function resolveCompareTaskService(): Promise<CompareTaskService> {
  const context = await resolvePluginContext();

  return context.get(CompareTaskService);
}

/** Resolves the service that reads and writes what a measure task asks for. */
export async function resolveMeasureTaskService(): Promise<MeasureTaskService> {
  const context = await resolvePluginContext();

  return context.get(MeasureTaskService);
}

/** Resolves the service that reads this plugin's registration in `nx.json`. */
export async function resolveOptionsService(): Promise<OptionsService> {
  const context = await resolvePluginContext();

  return context.get(OptionsService);
}

/** Resolves the service backing target inference and the measure executor. */
export async function resolvePluginService(): Promise<PluginService> {
  const context = await resolvePluginContext();

  return context.get(PluginService);
}

/** Resolves the service that reads the workspace's Nx project graph. */
export async function resolveProjectsService(): Promise<ProjectsService> {
  const context = await resolvePluginContext();

  return context.get(ProjectsService);
}

/** Resolves the service that decides which projects an executor covers. */
export async function resolveScopeService(): Promise<ScopeService> {
  const context = await resolvePluginContext();

  return context.get(ScopeService);
}

// 🔏 Private Functions

/**
 * Builds or returns this process's NestJS context, caching the pending promise on `globalThis`
 * so concurrent callers share one bootstrap.
 */
async function resolvePluginContext(): Promise<INestApplicationContext> {
  const globalScope: PluginContextGlobal = globalThis;

  globalScope[PLUGIN_CONTEXT_GLOBAL_KEY] ??=
    NestFactory.createApplicationContext(MainModule, PLUGIN_CONTEXT_OPTIONS);

  return await globalScope[PLUGIN_CONTEXT_GLOBAL_KEY];
}
