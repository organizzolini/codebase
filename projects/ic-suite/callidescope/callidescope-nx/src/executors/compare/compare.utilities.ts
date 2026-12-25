// 🛠️ Utilities

import { writeFile } from "node:fs/promises";

import { readComparisonReport } from "@callidescope/core";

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
export async function compareSelection(args: {
  maximumCharacters: number | undefined;
  selection: ComparisonSelection;
  workingDirectory: string;
}): Promise<string> {
  const { maximumCharacters, selection, workingDirectory } = args;
  const branchComparisonService = await resolveBranchComparisonService();
  const comparisonReportService = await resolveComparisonReportService();
  const comparison = await branchComparisonService.compareReferences({
    ...selection,
    workingDirectory,
  });

  return readComparisonReport({
    markdown: comparisonReportService.render({ comparison, maximumCharacters }),
    maximumCharacters,
  });
}

/** Writes a report to the output file, or else prints it or why it is empty. */
export async function deliverReport(args: {
  emptyMessage: string;
  output: string | undefined;
  report: string;
}): Promise<void> {
  const { emptyMessage, output, report } = args;

  if (output === undefined) {
    process.stdout.write(report === "" ? emptyMessage : report);
  } else {
    await writeFile(output, report, "utf8");
  }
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
