// 🛠️ Utilities

import { BranchComparisonService, NOTHING_CHANGED } from "@codependix/core";
import { ComparisonReportService } from "@codependix/output";

import { ComparisonDeliveryService } from "@codebase/processes";

import { NO_AFFECTED_PROJECTS } from "../../modules/affected-projects/affected-projects.constants";
import { AffectedProjectsService } from "../../modules/affected-projects/affected-projects.service";
import { PluginService } from "../../modules/plugin/plugin.service";

import type { CompareExecutorOptions } from "./executor.types";
import type { ComparisonDestination } from "@codebase/processes";
import type { CompareReferencesArguments } from "@codependix/core";
import type { INestApplicationContext } from "@nestjs/common";
import type { ExecutorContext } from "@nx/devkit";

// 🌎 Public Functions

/** Publishes what one run compares, or that there is nothing to. */
export async function publishComparison(args: {
  context: ExecutorContext;
  options: CompareExecutorOptions;
  runContext: INestApplicationContext;
}): Promise<void> {
  const { options, runContext } = args;
  const delivery = runContext.get(ComparisonDeliveryService);
  const destination = delivery.readDestination({
    maximumCharacters: options.maximumCharacters,
    output: options.output,
  });
  const selection = selectComparison(args);

  await (selection === undefined
    ? deliverNothing(delivery, destination)
    : compareAndDeliver({ destination, runContext, selection }));
}

// 🔐 Private Functions

/** Compares the selection and delivers its report. */
async function compareAndDeliver(args: {
  destination: ComparisonDestination;
  runContext: INestApplicationContext;
  selection: CompareReferencesArguments;
}): Promise<void> {
  const { destination, runContext, selection } = args;
  const comparison = await runContext
    .get(BranchComparisonService)
    .compareReferences(selection);

  await runContext.get(ComparisonDeliveryService).deliver({
    destination,
    markdown: runContext.get(ComparisonReportService).render({
      comparison,
      maximumCharacters: destination.maximumCharacters,
    }),
    nothingChanged: NOTHING_CHANGED,
  });
}

/** Says no project is affected, leaving any report file empty. */
async function deliverNothing(
  delivery: ComparisonDeliveryService,
  destination: ComparisonDestination,
): Promise<void> {
  process.stdout.write(NO_AFFECTED_PROJECTS);
  await delivery.deliverNothing(destination);
}

/**
 * What one run compares: its target's project, or every affected one, or nothing when the branch affects none.
 */
function selectComparison(args: {
  context: ExecutorContext;
  options: CompareExecutorOptions;
  runContext: INestApplicationContext;
}): CompareReferencesArguments | undefined {
  const { context, options, runContext } = args;
  const base = options.base === undefined ? undefined : String(options.base);
  const head = options.head === undefined ? undefined : String(options.head);
  const compared = {
    configurationPath: runContext.get(PluginService).resolveConfigurationPath({
      configuration: options.configuration,
      workspaceRoot: context.root,
    }),
    head,
    workingDirectory: context.root,
  };

  if (options.projectDirectory !== undefined) {
    return { ...compared, base, projects: options.projectDirectory };
  }

  const affected = runContext.get(AffectedProjectsService).list({
    base,
    head,
    // The target every covered project has, under whatever name.
    target: String(context.targetName),
    workspaceRoot: context.root,
  });
  const { directories, formerDirectories } = affected;

  // No folder would read as every folder.
  return directories.length + formerDirectories.length === 0
    ? undefined
    : {
        ...compared,
        base: affected.base,
        formerDirectories,
        projects: directories.length === 0 ? undefined : directories.join(","),
      };
}
