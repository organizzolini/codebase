// 🏷️ Types

import type {
  CodependixExportTarget,
  CodependixRunMode,
  MarkdownSectionArguments,
} from "@codependix/interface";

/** Arguments shared by every method that delivers one file destination. */
export interface DeliverFileArguments {
  absoluteRoot: string;
  content: string;
  mode: CodependixRunMode;
  relativePath: string;
}

/** Caller-rendered JSON and Markdown, made only when the target needs them. */
export interface DeliverGraphOutputArguments {
  jsonContent: string | undefined;
  markdownContent: string | undefined;
  /**
   * The heading used to auto-create a missing anchor's section on write.
   * `undefined` for a standalone Markdown destination, which has no section.
   */
  markdownSection: MarkdownSectionArguments | undefined;
  mode: CodependixRunMode;
  project: DeliveryProject;
  resolvedOutput: DeliveryDestinations;
}

/** Where a graph export is delivered: the target, and each destination it may name. */
export interface DeliveryDestinations {
  json: undefined | { path: string };
  markdown: undefined | { anchor: string | undefined; path: string };
  target: CodependixExportTarget;
}

/** The project (or workspace) a graph export is delivered relative to. */
export interface DeliveryProject {
  absoluteRoot: string;
  name: string;
}
