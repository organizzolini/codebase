import { Injectable } from "@nestjs/common";

import { LoggerService } from "@codebase/observability";

import {
  SOURCE_DOWNLOAD_CONTENT_TYPE_PATTERN,
  SOURCE_DOWNLOAD_MAXIMUM_BYTES,
  SOURCE_DOWNLOAD_TIMEOUT_MILLISECONDS,
  SOURCE_DOWNLOAD_USER_AGENT,
  SourceDownloadSkip,
  WEB_URL_PATTERN,
} from "./source-download.constants";
import { decodeBody, isBotChallenge } from "./source-download.utilities";

/**
 * Downloads a page on Node's `fetch` with a timeout, a user agent and a size
 * cap. A page it cannot use is skipped with a logged warning instead of being
 * passed on: a refusal, a page that is not HTML, one too large or empty, and a
 * bot-challenge page.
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

  /** Throws the reason when the response is not a page of a size worth reading. */
  private assertUsable(response: Response): void {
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
    if (!WEB_URL_PATTERN.test(url)) {
      throw new SourceDownloadSkip(
        "the address is not an http or https URL with a host",
      );
    }

    const response = await fetch(url, {
      headers: {
        accept: "text/html,application/xhtml+xml",
        "user-agent": SOURCE_DOWNLOAD_USER_AGENT,
      },
      signal: AbortSignal.timeout(SOURCE_DOWNLOAD_TIMEOUT_MILLISECONDS),
    });

    this.assertUsable(response);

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
