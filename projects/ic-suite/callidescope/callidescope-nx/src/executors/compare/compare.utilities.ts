// 🛠️ Utilities

import {
  resolveAffectedProjectsService,
  resolveBranchComparisonService,
  resolveComparisonReportService,
  resolveOptionsService,
} from "../../plugin-context.utilities";

import type {
  CompareExecutorOptions,
  ComparisonSelection,
} from "./executor.types";
import type { ExecutorContext } from "@nx/devkit";

// 🌎 Public Functions

/** Renders how the selected directories' call stacks changed. */
export async function renderSelection(args: {
  maximumCharacters: number | undefined;
  selection: ComparisonSelection;
  workingDirectory: string;
}): Promise<string | undefined> {
  const { maximumCharacters, selection, workingDirectory } = args;
  const branchComparisonService = await resolveBranchComparisonService();
  const comparisonReportService = await resolveComparisonReportService();
  const comparison = await branchComparisonService.compareReferences({
    ...selection,
    workingDirectory,
  });

  return comparisonReportService.render({ comparison, maximumCharacters });
}

/** What one run compares: its target's project, or every affected one. */
export async function selectComparison(
  options: CompareExecutorOptions,
  context: ExecutorContext,
): Promise<ComparisonSelection> {
  const { projectDirectory } = options;
  const optionsService = await resolveOptionsService();
  const configurationPath = optionsService.readConfiguration(
    options.configuration,
  );
  const base = options.base === undefined ? undefined : String(options.base);
  const head = options.head === undefined ? undefined : String(options.head);

  if (projectDirectory !== undefined) {
    return {
      base,
      configurationPath,
      directories: [projectDirectory],
      head,
    };
  }

  const affectedProjectsService = await resolveAffectedProjectsService();
  const affected = await affectedProjectsService.list({
    base,
    configurationPath,
    head,
    // The target every covered project has, under whatever name.
    target: String(context.targetName),
    workspaceRoot: context.root,
  });

  return { ...affected, configurationPath, head };
}
