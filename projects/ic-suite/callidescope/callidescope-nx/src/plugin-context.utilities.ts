import "reflect-metadata";
import {
  BranchComparisonService,
  ComparisonDeliveryService,
} from "@callidescope/core";
import { ComparisonReportService } from "@callidescope/output";
import { NestFactory } from "@nestjs/core";

import { MainModule } from "./callidescope-nx.module";
import { AddressService } from "./modules/address/address.service";
import { AffectedProjectsService } from "./modules/affected-projects/affected-projects.service";
import { OptionsService } from "./modules/options/options.service";
import { PublishService } from "./modules/plugin/modules/publish/publish.service";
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

/** Resolves the service that lists what a workspace comparison covers. */
export async function resolveAffectedProjectsService(): Promise<AffectedProjectsService> {
  const context = await resolvePluginContext();

  return context.get(AffectedProjectsService);
}

/** Resolves the service that compares two refs. */
export async function resolveBranchComparisonService(): Promise<BranchComparisonService> {
  const context = await resolvePluginContext();

  return context.get(BranchComparisonService);
}

/** Resolves the service that delivers a comparison's report. */
export async function resolveComparisonDeliveryService(): Promise<ComparisonDeliveryService> {
  const context = await resolvePluginContext();

  return context.get(ComparisonDeliveryService);
}

/** Resolves the service that renders a comparison. */
export async function resolveComparisonReportService(): Promise<ComparisonReportService> {
  const context = await resolvePluginContext();

  return context.get(ComparisonReportService);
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

/** Resolves the service that writes report files. */
export async function resolvePublishService(): Promise<PublishService> {
  const context = await resolvePluginContext();

  return context.get(PublishService);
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
