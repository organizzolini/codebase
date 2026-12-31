import "reflect-metadata";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import {
  GenerationModule,
  GenerationService,
  InstanceDiscoveryModule,
  InstanceDiscoveryService,
  TemplateDiscoveryModule,
  TemplateDiscoveryService,
  ValidationModule,
  ValidationService,
} from "@conformetry/core";
import { ConfigurationModule, ConfigurationService } from "@conformetry/input";
import { ReportingModule, ReportingService } from "@conformetry/output";
import { Module } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";

import type { NestApplicationOptions } from "@nestjs/common";

// 🔐 Private Constants

const EMBEDDED_CONTEXT_OPTIONS: Readonly<NestApplicationOptions> = {
  abortOnError: false,
  logger: false,
};

// 📦 Module

/**
 * The whole of conformetry a host needs, with no command-line layer above it.
 * `ReportingModule` is named separately because rendering sits above validation,
 * which cannot reach up to it.
 */
@Module({
  imports: [
    ConfigurationModule,
    GenerationModule,
    InstanceDiscoveryModule,
    ReportingModule,
    TemplateDiscoveryModule,
    ValidationModule,
  ],
})
class EmbeddedConformetryModule {}

// 🌎 Entry point

/**
 * Generates one instance, then measures the committed ones, using nothing but
 * the runtime packages.
 */
async function main(): Promise<void> {
  const workingDirectory = process.cwd();
  const context = await NestFactory.createApplicationContext(
    EmbeddedConformetryModule,
    EMBEDDED_CONTEXT_OPTIONS,
  );
  const configurationService = context.get(ConfigurationService);
  const configurationPath = configurationService.resolveConfigurationPath(
    "projects/ic-suite/conformetry/conformetry-examples/examples/hosts/embedding/conformetry.config.ts",
  );
  const configuration =
    await configurationService.loadConformetryConfiguration(configurationPath);
  const [definition] = configuration.generators;

  if (definition === undefined) {
    throw new Error(
      "The embedding example's configuration declares no generator.",
    );
  }

  const outputDirectoryPath = fs.mkdtempSync(
    path.join(os.tmpdir(), "conformetry-embedding-"),
  );
  const generated = await context.get(GenerationService).runGenerator({
    configurationDirectoryPath: path.dirname(configurationPath),
    definition: {
      name: definition.name,
      templateDirectoryPath: definition.templatePath,
    },
    inputs: { name: "reminder" },
    instancePath: outputDirectoryPath,
  });

  process.stdout.write(
    `Generated ${String(generated.generatedFilePaths.length)} file(s) into ${generated.outputDirectoryPath}\n`,
  );

  const result = context.get(ValidationService).validate({
    instances: definition.instances.flatMap((group) =>
      context.get(InstanceDiscoveryService).findInstances({
        patterns: group.patterns ?? [],
        workingDirectory,
      }),
    ),
    templates: context.get(TemplateDiscoveryService).collectTemplates({
      configuration,
      workingDirectory,
    }),
  });

  process.stdout.write(
    `${context.get(ReportingService).formatReport({
      fileResults: result.fileResults,
      scores: result.scores,
      total: result.total,
      workingDirectory,
    })}\n`,
  );
  await context.close();
  fs.rmSync(outputDirectoryPath, { force: true, recursive: true });
  process.exitCode = result.ok ? 0 : 1;
}

await main();
