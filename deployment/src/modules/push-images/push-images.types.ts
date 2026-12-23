import type { Document } from "yaml";

// 🏷️ Types

/** A Helm values file that names an image of this repository. */
export interface ImageValues {
  /** The parsed file, which keeps its comments when written back. */
  document: Document;
  /** The values file, relative to the workspace root. */
  file: string;
  /** What goes into the image, as its docker target declares; empty when the tag follows the version. */
  inputs: readonly string[];
  /** The repository the image is pushed to. */
  repository: string;
  /** The tag deployed now, empty when none is. */
  tag: string;
}
