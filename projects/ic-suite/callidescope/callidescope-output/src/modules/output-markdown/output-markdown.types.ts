// 🏷️ Types

import type {
  CallGraphResult,
  WriteMarkdownOutput,
} from "@callidescope/interface";

/** A markdown or mermaid destination, with the fields this package reads. */
export interface ResolvedMarkdownDestination {
  readonly description: string | undefined;
  readonly endMarker: string;
  readonly heading: string;
  readonly path: string;
  readonly previewCount: number;
  readonly startMarker: string;
  readonly writeBlock: undefined | WriteMarkdownOutput;
}

/** Arguments for splicing a block between its anchors. */
export interface SyncAnchoredBlockArguments {
  readonly check: boolean;
  readonly content: string;
  readonly destination: ResolvedMarkdownDestination;
  readonly path: string | undefined;
}

/** Arguments for syncing the markdown destination, already rendered. */
export interface SyncMarkdownArguments {
  readonly check: boolean;
  readonly content: string;
  readonly destination: ResolvedMarkdownDestination;
  readonly result: CallGraphResult;
}

/** Arguments for wrapping content in the configured anchors. */
export interface WrapInAnchorsArguments {
  readonly content: string;
  readonly destination: ResolvedMarkdownDestination;
}
