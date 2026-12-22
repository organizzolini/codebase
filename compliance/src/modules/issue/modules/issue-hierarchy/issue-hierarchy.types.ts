import type { issueNodeSchema } from "./issue-hierarchy.constants";
import type { z } from "zod";

// 🏷️ Types

/** One issue, as its place in the tree. */
export type IssueNode = z.infer<typeof issueNodeSchema>;

/** One issue read, or the one line saying why it could not be. */
export type IssueNodeResult =
  | { readonly failure: string; readonly ok: false }
  | { readonly node: IssueNode; readonly ok: true };

/** The issues read, or the one line saying why they could not be. */
export type IssueNodesResult =
  | { readonly failure: string; readonly ok: false }
  | { readonly nodes: readonly IssueNode[]; readonly ok: true };

/** One change to send to GitHub. */
export interface IssueWrite {
  /** What it does, for the failure line. */
  readonly action: string;
  /** What it did, when the report should say so. */
  readonly done?: string;
  readonly endpoint: string;
  readonly fields: readonly string[];
  readonly method: "PATCH" | "POST";
}

/** An open issue to close, and the closed ancestor that calls for it. */
export interface OpenDescendant {
  readonly cause: IssueNode;
  readonly node: IssueNode;
}

/** The open issues beneath a closed one, and the reads that failed. */
export interface OpenDescendants {
  readonly descendants: readonly OpenDescendant[];
  readonly failures: readonly string[];
}
