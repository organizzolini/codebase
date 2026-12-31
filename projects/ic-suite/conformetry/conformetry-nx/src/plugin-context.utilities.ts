import "reflect-metadata";
import { NestFactory } from "@nestjs/core";

import { LoggerService } from "@codebase/observability";

import { MainModule } from "./conformetry-nx.module";
import { DEFAULT_OUTPUT_PATH } from "./modules/generator/generator.constants";
import { GeneratorService } from "./modules/generator/generator.service";
import { BootstrapService } from "./modules/generator/modules/bootstrap/bootstrap.service";
import { OptionsService } from "./modules/options/options.service";
import { ProjectsService } from "./modules/plugin/modules/projects/projects.service";
import {
  PLUGIN_CONTEXT_GLOBAL_KEY,
  PLUGIN_CONTEXT_OPTIONS,
} from "./modules/plugin/plugin.constants";
import { PluginService } from "./modules/plugin/plugin.service";

import type { EmittedFile } from "./modules/generator/generator.types";
import type { PluginContextGlobal } from "./modules/plugin/plugin.types";
import type { INestApplicationContext } from "@nestjs/common";

// 🌎 Public Functions

/** Emits the generator plugin and links it for Nx. */
export async function bootstrapPlugin(
  workspaceRoot: string,
): Promise<EmittedFile[]> {
  const context = await resolvePluginContext();

  return await context.get(BootstrapService).bootstrap(workspaceRoot);
}

/** Resolves the service that derives the consumer's generator plugin. */
export async function resolveGeneratorService(): Promise<GeneratorService> {
  const context = await resolvePluginContext();

  return context.get(GeneratorService);
}

/** Resolves the service that reads this plugin's registration in `nx.json`. */
export async function resolveOptionsService(): Promise<OptionsService> {
  const context = await resolvePluginContext();

  return context.get(OptionsService);
}

/** Resolves the service backing target inference, generation, and validation. */
export async function resolvePluginService(): Promise<PluginService> {
  const context = await resolvePluginContext();

  return context.get(PluginService);
}

/** Resolves the service that lists the workspace's projects. */
export async function resolveProjectsService(): Promise<ProjectsService> {
  const context = await resolvePluginContext();

  return context.get(ProjectsService);
}

/**
 * Bootstraps the plugin, warning rather than failing the install.
 *
 * A non-zero `postinstall` would fail `pnpm install` itself while the configuration is mid-edit.
 */
export async function runBootstrapCli(workspaceRoot: string): Promise<void> {
  try {
    const files = await bootstrapPlugin(workspaceRoot);

    // The container may be what failed, so this cannot go through
    // `LoggerService`. The message still follows its convention —
    // emoji, then a verb — so bootstrap output reads like everything else.
    console.info(
      `👔 Emitted the conformetry generator plugin to ${DEFAULT_OUTPUT_PATH}`,
      { count: files.length },
    );
  } catch (error) {
    console.warn("👔 Skipped emitting the conformetry generator plugin");
    console.warn(error instanceof Error ? error.message : error);
  }
}

// 🔏 Private Functions

/**
 * Builds, or returns, this process's application context.
 *
 * Cached on `globalThis`, so concurrent callers share one bootstrap.
 */
async function resolvePluginContext(): Promise<INestApplicationContext> {
  const globalScope: PluginContextGlobal = globalThis;

  // An executor prints its report to standard output, so log lines go elsewhere.
  LoggerService.logToStandardError();

  globalScope[PLUGIN_CONTEXT_GLOBAL_KEY] ??=
    NestFactory.createApplicationContext(MainModule, PLUGIN_CONTEXT_OPTIONS);

  return await globalScope[PLUGIN_CONTEXT_GLOBAL_KEY];
}
