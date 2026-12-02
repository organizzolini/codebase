import { Inject, Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";

import {
  SEARXNG_PROBE_TIMEOUT_MILLISECONDS,
  SEARXNG_RESULT_COUNT,
  SEARXNG_SEARCH_TIMEOUT_MILLISECONDS,
  searxngAnswerSchema,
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

  /** Requests a path of the server, naming the fix when it cannot be reached. */
  private async reach(path: string, timeout: number): Promise<Response> {
    try {
      return await fetch(`${this.host}${path}`, {
        signal: AbortSignal.timeout(timeout),
      });
    } catch (error) {
      throw new SearxngUnreachableError(this.host, error);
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
    await this.reach("/", SEARXNG_PROBE_TIMEOUT_MILLISECONDS);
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
