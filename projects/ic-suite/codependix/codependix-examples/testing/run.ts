import { buildBootFailureDocuments } from "./render/boundaries/boundary-boot-failures";
import { buildChargeDocuments } from "./render/boundaries/boundary-charges";
import { buildBoundaryDocuments } from "./render/boundaries/boundary-rules";
import { closeConfigurationService } from "./render/builders";
import { deliverDocuments } from "./render/document";
import { buildAnchorDocuments } from "./render/exports/anchor-placement";
import { buildConfigurationDocuments } from "./render/exports/configuration";
import { buildDeliveryDocuments } from "./render/exports/export-delivery";
import { buildGraphLevelDocuments } from "./render/graphs/graph-levels";
import { buildNestjsDocuments } from "./render/graphs/nestjs-graphs";
import { buildNxDocuments } from "./render/graphs/nx-graphs";
import { buildPathQueriesDocuments } from "./render/graphs/path-queries";
import { buildPythonDocuments } from "./render/graphs/python-imports";
import { buildTypescriptDocuments } from "./render/graphs/typescript-imports";
import { EXAMPLES_DIRECTORY } from "./render/paths";
import { EXAMPLE_ORDER } from "./render/reading-order";

import type { ExampleDocument, ExampleRunMode } from "./render/render.types";

// 📇 Collecting

/** Collects every example document, in the order the guides read them. */
export async function collectDocuments(): Promise<ExampleDocument[]> {
  return orderDocuments([
    ...(await buildGraphLevelDocuments()),
    ...buildNxDocuments(),
    ...(await buildNestjsDocuments()),
    ...buildTypescriptDocuments(),
    ...buildPythonDocuments(),
    ...(await buildConfigurationDocuments()),
    ...(await buildDeliveryDocuments()),
    ...buildAnchorDocuments(),
    ...buildBoundaryDocuments(),
    ...(await buildChargeDocuments()),
    ...(await buildBootFailureDocuments()),
    ...(await buildPathQueriesDocuments()),
  ]);
}

/**
 * Puts documents into reading order, refusing any disagreement. A document missing from `EXAMPLE_ORDER` would otherwise vanish from the run silently.
 */
export function orderDocuments(
  documents: ExampleDocument[],
): ExampleDocument[] {
  const byId = new Map(documents.map((document) => [document.id, document]));
  const ordered = EXAMPLE_ORDER.map((id) => byId.get(id)).filter(
    (document) => document !== undefined,
  );

  if (ordered.length !== documents.length) {
    throw new Error("EXAMPLE_ORDER and the built documents disagree.");
  }

  return ordered;
}

// 🔑 Public Constants

/** Usage message shown when the command line names neither or both modes. */
export const USAGE_MESSAGE =
  "💡 Usage: render-examples --check (or render-examples --write)";

// 🏃 Running

/**
 * Renders every example, writing it or reporting drift. Returns lines and exit code
 * rather than exiting, so tests can run it.
 */
export async function run(
  args: string[],
  outputDirectory: string = EXAMPLES_DIRECTORY,
): Promise<{ exitCode: number; lines: string[] }> {
  const mode = selectMode(args);

  if (mode === undefined) return { exitCode: 1, lines: [USAGE_MESSAGE] };

  const documents = await collectDocuments();

  // Every document is rendered by now, so the container the configuration
  // builder booted has nothing left to answer — and a context left open holds
  // the process open with it.
  await closeConfigurationService();

  const outcome = deliverDocuments({ documents, mode, outputDirectory });

  if (outcome.stalePaths.length > 0) {
    return {
      exitCode: 1,
      lines: [
        `🕸️ Found ${outcome.stalePaths.length} stale codependix example(s):`,
        ...outcome.stalePaths.map((stalePath) => `   ${stalePath}`),
        "💡 Run `nx run codependix-examples:examples:write`.",
      ],
    };
  }

  return {
    exitCode: 0,
    lines: [`🕸️ Rendered ${outcome.writtenCount} codependix example files.`],
  };
}

/**
 * Reads exactly one run mode. There is no default: a silent write would rewrite
 * committed documentation on a check run.
 */
export function selectMode(args: string[]): ExampleRunMode | undefined {
  const check = args.includes("--check");
  const write = args.includes("--write");

  if (check === write) return undefined;

  return check ? "check" : "write";
}
