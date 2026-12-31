import type { TypedDocumentNode } from "@graphql-typed-document-node/core";
import type * as z from "zod/mini";

// 🏷️ Types

/** One GraphQL API: its name to a reader, and its URL. */
export interface Api {
  name: string;
  url: string;
}

/** One GraphQL operation, as an API takes it. */
export interface Operation {
  query: string;
  variables: Record<string, unknown>;
}

/** Posts a typed document to one API, for its data. */
export type QueryApi = <
  TResult,
  TVariables extends Record<string, unknown>,
  TRead extends TResult = TResult,
>(
  document: TypedDocumentNode<TResult, TVariables>,
  variables: TVariables,
  read?: ReadOptions<TRead>,
) => Promise<TRead>;

/** Reads alike but for their paths, sent as one operation. */
export interface ReadBatch {
  operation: Operation;
  /** The paths asked for, by their text. */
  paths: Map<string, readonly string[]>;
  reads: WaitingRead[];
}

/** How one read is checked and cancelled. */
export interface ReadOptions<TResult> {
  schema?: undefined | z.core.$ZodType<TResult>;
  signal?: AbortSignal | undefined;
}

/** A read of one path, waiting for others alike. */
export interface WaitingRead {
  operation: Operation;
  path: readonly string[];
  reject: (reason: unknown) => void;
  resolve: (data: unknown) => void;
  signal: AbortSignal | undefined;
}
