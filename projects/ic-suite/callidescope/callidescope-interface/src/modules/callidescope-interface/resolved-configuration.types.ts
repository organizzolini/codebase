// 🏷️ Types

import type {
  RenderMarkdownOutput,
  WriteMarkdownOutput,
} from "./callidescope-interface.types";

/** One project's depth and breadth limits, and their file. */
export interface ProjectLimits extends ResolvedCallidescopeReactLimits {
  /** Absent when the project declared no breadth limit, which most do not. */
  maximumCallableBreadth: number | undefined;
  maximumCallableDepth: number;
  /** The file both numbers were written in. Absent when `maximumCallableDepth` was only defaulted. */
  path: string | undefined;
}

/** Limits judging each traced project and the workspace file. */
export interface ProjectLimitsLookup {
  /** Keyed by workspace-relative project root. */
  byProject: ReadonlyMap<string, ProjectLimits>;
  workspace: ProjectLimits;
}

/** Configuration with every default applied; analyzers need no defaults. */
export interface ResolvedCallidescopeConfiguration {
  directories: string[];
  entryPoints: ResolvedCallidescopeEntryPoints;
  exclude: string[];
  excludeCallees: string[];
  excludeFrom: string[];
  limits: ResolvedCallidescopeLimits;
  /** Where each traced project keeps its own configuration, as authored. No default, so `undefined` is refused when projects are read. */
  projectConfigurationPath?: string | undefined;
  /** Where each traced project keeps its TypeScript configuration, as authored. No default, so `undefined` is refused when projects are discovered. */
  projectTsconfigPath?: string | undefined;
  write: ResolvedCallidescopeWriteConfiguration;
}

/** Entry-point rules with defaults applied. */
export interface ResolvedCallidescopeEntryPoints {
  addresses: string[];
  decorators: string[];
  includeExportedFunctions: boolean;
  includeOrphans: boolean;
  includeTests: boolean;
}

/** JSON output destination with defaults applied. */
export interface ResolvedCallidescopeJsonOutputConfiguration {
  indentation: number;
  path: string;
}

/** Thresholds with defaults applied. */
export interface ResolvedCallidescopeLimits extends ResolvedCallidescopeReactLimits {
  /** Distinct direct callees a callable may have before it is reported. Optional even after resolution, since it has no default. */
  maximumCallableBreadth?: number | undefined;
  maximumCallableDepth: number;
}

/** Markdown destination with defaults applied. Unset `render`/`writeBlock` pick built-ins. */
export interface ResolvedCallidescopeMarkdownOutputConfiguration {
  description: string | undefined;
  endMarker: string;
  heading: string;
  path: string;
  previewCount: number;
  render: RenderMarkdownOutput | undefined;
  startMarker: string;
  writeBlock: undefined | WriteMarkdownOutput;
}

/** React limits with every unset metric made explicit. */
export interface ResolvedCallidescopeReactLimits {
  maximumComponentBreadth: number | undefined;
  maximumComponentDepth: number | undefined;
  maximumDomBreadth: number | undefined;
  maximumDomDepth: number | undefined;
}

/** Output destinations, with defaults applied. Unset means nothing is written. */
export interface ResolvedCallidescopeWriteConfiguration {
  json: ResolvedCallidescopeJsonOutputConfiguration | undefined;
  markdown: ResolvedCallidescopeMarkdownOutputConfiguration | undefined;
  mermaid: ResolvedCallidescopeMarkdownOutputConfiguration | undefined;
}

/** Run actions on traced code; its four flags are independent. */
export interface RunMode {
  readonly checksBreadth: boolean;
  readonly checksComponentBreadth: boolean;
  readonly checksComponentDepth: boolean;
  readonly checksDepth: boolean;
  readonly checksDomBreadth: boolean;
  readonly checksDomDepth: boolean;
  readonly checksReports: boolean;
  readonly writes: boolean;
}
