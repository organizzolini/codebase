import { Inject, Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";

import {
  SEARXNG_PROBE_TIMEOUT_MILLISECONDS,
  SEARXNG_RESULT_COUNT,
  SEARXNG_SEARCH_TIMEOUT_MILLISECONDS,
  searxngAnswerSchema,
  SearxngTimeoutError,
  SearxngUnreachableError,
} from "./searxng.constants";

import type { SearxngConfiguration, SearxngResult } from "./searxng.types";

/** Searches a SearxNG instance over its JSON interface. */
@Injectable()
export class SearxngService {
  // 🏗 Dependency Injection

  constructor(
    @Inject(ConfigService)
    private readonly configuration: SearxngConfiguration,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Requests a path of the server. A connection failure names the fix; a
   * timeout says so with the address, because a slow server is not a stopped
   * one.
   */
  private async reach(path: string, timeout: number): Promise<Response> {
    const url = `${this.host}${path}`;

    try {
      return await fetch(url, { signal: AbortSignal.timeout(timeout) });
    } catch (error) {
      throw error instanceof Error && error.name === "TimeoutError"
        ? new SearxngTimeoutError(url, timeout)
        : new SearxngUnreachableError(this.host, error);
    }
  }

  /** The host with no trailing slash, as `SEARXNG_HOST` names it. */
  private get host(): string {
    return this.configuration.getOrThrow("SEARXNG_HOST").replace(/\/+$/u, "");
  }

  // 🌎 Public Methods

  /**
   * Fails with an error that names `nx run infrastructure:searxng:up` unless
   * the server answers. Any HTTP answer, an error status included, proves it
   * is up; only a failure to connect counts as down.
   */
  async requireReachable(): Promise<void> {
    const response = await this.reach("/", SEARXNG_PROBE_TIMEOUT_MILLISECONDS);

    await response.body?.cancel();
  }

  /** Returns the first twelve results of the query, best first. */
  async search(query: string): Promise<SearxngResult[]> {
    const response = await this.reach(
      `/search?${new URLSearchParams({ format: "json", q: query })}`,
      SEARXNG_SEARCH_TIMEOUT_MILLISECONDS,
    );

    if (!response.ok) {
      throw new Error(
        `SearxNG answered ${response.status} to the search for: ${query}`,
      );
    }

    const answer = searxngAnswerSchema.parse(await response.json());

    return answer.results
      .slice(0, SEARXNG_RESULT_COUNT)
      .map((result, index) => ({
        position: index + 1,
        title: result.title ?? "",
        url: result.url,
      }));
  }
}
