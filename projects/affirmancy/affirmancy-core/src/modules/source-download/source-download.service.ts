import { lookup } from "node:dns/promises";

import { Injectable } from "@nestjs/common";

import { LoggerService } from "@codebase/observability";

import {
  REDIRECT_STATUSES,
  SOURCE_DOWNLOAD_CONTENT_TYPE_PATTERN,
  SOURCE_DOWNLOAD_MAXIMUM_BYTES,
  SOURCE_DOWNLOAD_MAXIMUM_REDIRECTS,
  SOURCE_DOWNLOAD_TIMEOUT_MILLISECONDS,
  SOURCE_DOWNLOAD_USER_AGENT,
  SourceDownloadSkip,
  WEB_URL_PATTERN,
} from "./source-download.constants";
import {
  decodeBody,
  isBotChallenge,
  isForbiddenAddress,
  raceAgainstSignal,
} from "./source-download.utilities";

/**
 * Downloads a page on Node's `fetch` with a timeout, a user agent and a size
 * cap. The addresses come from arbitrary search results, so every address,
 * redirects included, must be a web address whose host resolves only to public
 * IP addresses; up to five redirects are followed, each checked on its own.
 * A page it cannot use is skipped with a logged warning instead of being
 * passed on: a refusal, a page that is not HTML, one too large or empty, a
 * bot-challenge page, or an address that reaches a private network.
 */
@Injectable()
export class SourceDownloadService {
  // 🏗 Dependency Injection

  constructor(private readonly logger: LoggerService) {
    this.logger.setContext(SourceDownloadService.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Throws unless the address is a web address that resolves only to public IP addresses; the lookup honors the signal. */
  private async assertPublicAddress(
    address: string,
    signal: AbortSignal,
  ): Promise<void> {
    if (!WEB_URL_PATTERN.test(address)) {
      throw new SourceDownloadSkip(
        "the address is not an http or https URL with a host",
      );
    }

    // A literal IPv6 host keeps its brackets in `hostname`.
    const host = new URL(address).hostname.replaceAll(/^\[|\]$/gu, "");
    const resolved = await raceAgainstSignal(
      lookup(host, { all: true }),
      signal,
    );
    const forbidden = resolved.find(({ address: resolvedAddress }) =>
      isForbiddenAddress(resolvedAddress),
    );

    if (resolved.length === 0 || forbidden) {
      throw new SourceDownloadSkip(
        `the address resolves to ${forbidden?.address ?? "nothing"}, which is not on the public web`,
      );
    }
  }

  /** Throws the reason when the response is not a page of a size worth reading. */
  private async assertUsable(response: Response): Promise<void> {
    try {
      this.assertUsableHeaders(response);
    } catch (error) {
      await response.body?.cancel();
      throw error;
    }
  }

  /** The checks of `assertUsable` that read only the headers. */
  private assertUsableHeaders(response: Response): void {
    const contentType = response.headers.get("content-type");

    if (!response.ok) {
      throw new SourceDownloadSkip(`the server answered ${response.status}`);
    }

    if (!SOURCE_DOWNLOAD_CONTENT_TYPE_PATTERN.test(contentType ?? "")) {
      throw new SourceDownloadSkip(
        `the content type is ${contentType ?? "missing"}, not HTML`,
      );
    }

    if (
      Number(response.headers.get("content-length")) >
      SOURCE_DOWNLOAD_MAXIMUM_BYTES
    ) {
      throw new SourceDownloadSkip(
        `the page is over ${SOURCE_DOWNLOAD_MAXIMUM_BYTES} bytes`,
      );
    }
  }

  /** What went wrong with a request or its body: a timeout, or the error and its cause. */
  private describeFailure(error: unknown): string {
    if (error instanceof DOMException && error.name === "TimeoutError") {
      return `no answer within ${SOURCE_DOWNLOAD_TIMEOUT_MILLISECONDS / 1000} seconds`;
    }

    const message = error instanceof Error ? error.message : String(error);

    return error instanceof Error && error.cause instanceof Error
      ? `${message} (${error.cause.message})`
      : message;
  }

  /** Returns the page's markup, or throws the reason it is not worth keeping. */
  private async fetchMarkup(url: string): Promise<string> {
    const response = await this.fetchPage(
      url,
      AbortSignal.timeout(SOURCE_DOWNLOAD_TIMEOUT_MILLISECONDS),
    );

    await this.assertUsable(response);

    const contentType = response.headers.get("content-type");
    const markup = decodeBody(await this.readBody(response), contentType);

    if (markup.trim() === "") {
      throw new SourceDownloadSkip("the page is empty");
    }

    if (isBotChallenge(markup)) {
      throw new SourceDownloadSkip("the site served a bot-challenge page");
    }

    return markup;
  }

  /**
   * Requests the address and follows redirects by hand, so each hop is checked
   * before it is requested. One timeout covers every hop and the body.
   */
  private async fetchPage(url: string, signal: AbortSignal): Promise<Response> {
    let address = url;

    for (let hop = 0; hop <= SOURCE_DOWNLOAD_MAXIMUM_REDIRECTS; hop += 1) {
      await this.assertPublicAddress(address, signal);

      const response = await fetch(address, {
        headers: {
          accept: "text/html,application/xhtml+xml",
          "user-agent": SOURCE_DOWNLOAD_USER_AGENT,
        },
        redirect: "manual",
        signal,
      });

      if (!REDIRECT_STATUSES.has(response.status)) {
        return response;
      }

      await response.body?.cancel();

      const location = response.headers.get("location");

      if (location === null) {
        throw new SourceDownloadSkip(
          `the server redirected with status ${response.status} and no location`,
        );
      }

      address = new URL(location, address).href;
    }

    throw new SourceDownloadSkip(
      `the page redirected more than ${SOURCE_DOWNLOAD_MAXIMUM_REDIRECTS} times`,
    );
  }

  /** Reads the body up to the cap, stopping the download when it passes it. */
  private async readBody(response: Response): Promise<Uint8Array> {
    const chunks: Uint8Array[] = [];
    let total = 0;

    for await (const chunk of response.body ?? []) {
      total += chunk.byteLength;

      if (total > SOURCE_DOWNLOAD_MAXIMUM_BYTES) {
        throw new SourceDownloadSkip(
          `the page is over ${SOURCE_DOWNLOAD_MAXIMUM_BYTES} bytes`,
        );
      }

      chunks.push(chunk);
    }

    return Buffer.concat(chunks);
  }

  // 🌎 Public Methods

  /**
   * Returns the page's markup, or `undefined` after logging why the page was
   * skipped.
   */
  async download(url: string): Promise<string | undefined> {
    try {
      return await this.fetchMarkup(url);
    } catch (error) {
      const reason =
        error instanceof SourceDownloadSkip
          ? error.message
          : this.describeFailure(error);

      this.logger.warn(`⚠️ Skipped ${url}: ${reason}`);

      return undefined;
    }
  }
}
