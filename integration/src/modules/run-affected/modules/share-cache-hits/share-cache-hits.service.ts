import fs from "node:fs";
import path from "node:path";

import { Inject, Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";

import { TaskDatabaseService } from "../../../task-database/task-database.service";

import {
  NO_CACHE_HITS_MESSAGE,
  REMOTE_CACHE_FACTORY,
  sharedMessage,
  TERMINAL_OUTPUTS_DIRECTORY,
} from "./share-cache-hits.constants";

import type { Environment } from "../../../../integration.types";
import type { CacheHit } from "../../../task-database/task-database.types";
import type {
  RemoteCache,
  RemoteCacheFactory,
  ShareCacheHitsReport,
} from "./share-cache-hits.types";

/**
 * Uploads the cache entries a run read to the shared cache.
 *
 * Nx never uploads a cache hit, so without this a merge group's imported
 * results never reach the run that follows on `main`.
 */
@Injectable()
export class ShareCacheHitsService {
  // 🏗 Dependency Injection

  constructor(
    private readonly configService: ConfigService<Environment>,
    private readonly taskDatabase: TaskDatabaseService,
    @Inject(REMOTE_CACHE_FACTORY)
    private readonly createRemoteCache: RemoteCacheFactory,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Uploads one entry. `store` answers false when the server already holds it,
   * which counts as shared.
   * @returns The warning to print, when it failed.
   */
  private async upload(
    remoteCache: RemoteCache,
    { code, hash }: CacheHit,
    cacheDirectory: string,
  ): Promise<string | undefined> {
    try {
      const terminalOutput = fs.readFileSync(
        path.join(cacheDirectory, TERMINAL_OUTPUTS_DIRECTORY, hash),
        "utf8",
      );

      await remoteCache.store(hash, cacheDirectory, terminalOutput, code);

      return undefined;
    } catch (error) {
      return this.warning(hash, error);
    }
  }

  /** One warning line for a failure, never showing the access token. */
  private warning(subject: string, error: unknown): string {
    const token = this.configService.get(
      "NX_SELF_HOSTED_REMOTE_CACHE_ACCESS_TOKEN",
      { infer: true },
    );
    const reason = token
      ? String(error).replaceAll(token, "***")
      : String(error);

    return `⚠️ Could not share ${subject}: ${reason.replaceAll(/\s+/g, " ")}`;
  }

  // 🌎 Public Methods

  /**
   * Uploads each entry read since `since`, in epoch milliseconds. Never throws.
   */
  public async share(since: number): Promise<ShareCacheHitsReport> {
    try {
      const hits = this.taskDatabase.listCacheHits(since);

      if (hits.length === 0) {
        return { lines: [NO_CACHE_HITS_MESSAGE] };
      }

      const cacheDirectory = this.configService.getOrThrow(
        "NX_CACHE_DIRECTORY",
        { infer: true },
      );
      const remoteCache = this.createRemoteCache();
      const warnings: string[] = [];

      // One at a time: each upload holds its whole archive in memory.
      for (const hit of hits) {
        const warning = await this.upload(remoteCache, hit, cacheDirectory);

        if (warning !== undefined) {
          warnings.push(warning);
        }
      }

      return {
        lines: [sharedMessage(hits.length - warnings.length), ...warnings],
      };
    } catch (error) {
      return { lines: [this.warning("the cache hits", error)] };
    }
  }
}
