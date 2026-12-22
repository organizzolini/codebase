import type { HttpRemoteCache } from "nx/src/native";

// 🏷️ Types

/** The part of Nx's remote cache that uploading takes. */
export type RemoteCache = Pick<HttpRemoteCache, "store">;

/** Builds the uploader, which reads the server and token from the environment. */
export type RemoteCacheFactory = () => Promise<RemoteCache>;

/** What sharing reports; it never fails a job. */
export interface ShareCacheHitsReport {
  /** The lines to print, in order. */
  lines: string[];
  /** Whether an upload is still pending, keeping the process alive. */
  pending: boolean;
}
