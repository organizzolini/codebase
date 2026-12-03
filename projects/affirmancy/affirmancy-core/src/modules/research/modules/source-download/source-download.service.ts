import { lookup } from "node:dns/promises";
import { BlockList, isIP } from "node:net";

import { Injectable } from "@nestjs/common";

import { LoggerService } from "@codebase/observability";

import {
  CHALLENGE_INSPECTED_CHARACTERS,
  CHALLENGE_MAXIMUM_TEXT_CHARACTERS,
  CHALLENGE_TEXT_PATTERN,
  CHALLENGE_TITLE_PATTERN,
  CHARSET_PATTERN,
  DEFAULT_CHARSET,
  FORBIDDEN_ADDRESS_RANGES,
  REDIRECT_STATUSES,
  SOURCE_DOWNLOAD_CONTENT_TYPE_PATTERN,
  SOURCE_DOWNLOAD_MAXIMUM_BYTES,
  SOURCE_DOWNLOAD_MAXIMUM_REDIRECTS,
  SOURCE_DOWNLOAD_TIMEOUT_MILLISECONDS,
  SOURCE_DOWNLOAD_USER_AGENT,
  SourceDownloadSkip,
  WEB_URL_PATTERN,
  WHITESPACE_PATTERN,
} from "./source-download.constants";

/**
 * Downloads a page with a timeout, user agent and size cap. Every address,
 * redirects included, must be http or https and resolve only to public IP
 * addresses; up to five redirects are followed, each checked. A page it cannot
 * use is skipped with a logged warning.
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
    const resolved = await this.raceAgainstSignal(
      lookup(host, { all: true }),
      signal,
    );
    const forbidden = resolved.find(({ address: resolvedAddress }) =>
      this.isForbiddenAddress(resolvedAddress),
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

  /** Whether the character after a tag name ends the name (`<title>`, not `<titles>`). */
  private endsTagName(character: string | undefined): boolean {
    return (
      character === undefined ||
      character === ">" ||
      character === "/" ||
      /\s/u.test(character)
    );
  }

  /** Returns the page's markup, or throws the reason it is not worth keeping. */
  private async fetchMarkup(url: string): Promise<string> {
    const response = await this.fetchPage(
      url,
      AbortSignal.timeout(SOURCE_DOWNLOAD_TIMEOUT_MILLISECONDS),
    );

    await this.assertUsable(response);

    const contentType = response.headers.get("content-type");
    const markup = this.decodeBody(await this.readBody(response), contentType);

    if (markup.trim() === "") {
      throw new SourceDownloadSkip("the page is empty");
    }

    if (this.isBotChallenge(markup)) {
      throw new SourceDownloadSkip("the site served a bot-challenge page");
    }

    return markup;
  }

  /**
   * Requests the address and follows redirects by hand, checking each hop
   * before requesting it; one timeout covers all.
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

  /**
   * Where the hidden element opened at `open` ends, or `undefined`; names that
   * never close go in `unclosed`.
   */
  private hiddenElementEnd(
    lowerCaseHtml: string,
    open: number,
    unclosed: Set<string>,
  ): number | undefined {
    const name = ["script", "style"].find(
      (hidden) =>
        lowerCaseHtml.startsWith(hidden, open + 1) &&
        this.endsTagName(lowerCaseHtml[open + 1 + hidden.length]) &&
        !unclosed.has(hidden),
    );

    if (name === undefined) {
      return undefined;
    }

    const end = lowerCaseHtml.indexOf(
      `</${name}>`,
      lowerCaseHtml.indexOf(">", open) + 1,
    );

    if (end === -1) {
      unclosed.add(name);

      return undefined;
    }

    return end + name.length + "</>".length;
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

  /** The text of the first `<title>`, found by scanning once from the left. */
  private titleOf(lowerCaseHtml: string, html: string): string {
    let start = lowerCaseHtml.indexOf("<title");

    while (
      start !== -1 &&
      !this.endsTagName(lowerCaseHtml[start + "<title".length])
    ) {
      start = lowerCaseHtml.indexOf("<title", start + 1);
    }

    const openEnd = start === -1 ? -1 : lowerCaseHtml.indexOf(">", start);
    const close =
      openEnd === -1 ? -1 : lowerCaseHtml.indexOf("</title>", openEnd);

    return close === -1 ? "" : html.slice(openEnd + 1, close);
  }

  /**
   * The text outside tags, `script` and `style`, in one forward pass so hostile
   * pages cannot make it backtrack.
   */
  private visibleTextOf(lowerCaseHtml: string, html: string): string {
    const unclosed = new Set<string>();
    const pieces: string[] = [];
    let position = 0;

    while (position < html.length) {
      const open = html.indexOf("<", position);
      const close = open === -1 ? -1 : html.indexOf(">", open);

      if (close === -1) {
        pieces.push(html.slice(position));
        break;
      }

      pieces.push(html.slice(position, open), " ");
      position =
        this.hiddenElementEnd(lowerCaseHtml, open, unclosed) ?? close + 1;
    }

    return pieces.join("");
  }

  // 🌎 Public Methods

  /**
   * Decodes a page's bytes in the charset its `content-type` header declares,
   * UTF-8 when it declares none or one that is not known.
   */
  decodeBody(bytes: Uint8Array, contentType: null | string): string {
    const declared = CHARSET_PATTERN.exec(contentType ?? "")?.[1];

    try {
      return new TextDecoder(declared ?? DEFAULT_CHARSET).decode(bytes);
    } catch {
      return new TextDecoder(DEFAULT_CHARSET).decode(bytes);
    }
  }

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

  /**
   * Whether the page is a bot-protection page: a known title decides it,
   * challenge phrases only on short text.
   */
  isBotChallenge(page: string): boolean {
    const html = page.slice(0, CHALLENGE_INSPECTED_CHARACTERS);
    // ASCII-only, so every index into the copy is an index into the page.
    const lowerCaseHtml = html.replaceAll(/[A-Z]/gu, (letter) =>
      letter.toLowerCase(),
    );

    if (CHALLENGE_TITLE_PATTERN.test(this.titleOf(lowerCaseHtml, html))) {
      return true;
    }

    const visibleText = this.visibleTextOf(lowerCaseHtml, html)
      .replaceAll(WHITESPACE_PATTERN, " ")
      .trim();

    return (
      visibleText.length <= CHALLENGE_MAXIMUM_TEXT_CHARACTERS &&
      CHALLENGE_TEXT_PATTERN.test(visibleText)
    );
  }

  /**
   * Whether an IP address reaches the machine or a private network; non-addresses
   * are refused.
   */
  isForbiddenAddress(address: string): boolean {
    const family = isIP(address);

    if (family === 0) {
      return true;
    }

    const forbidden = new BlockList();

    for (const [network, prefixLength, type] of FORBIDDEN_ADDRESS_RANGES) {
      forbidden.addSubnet(network, prefixLength, type);
    }

    return forbidden.check(address, family === 4 ? "ipv4" : "ipv6");
  }

  /**
   * Settles like `pending`, or rejects with the signal's reason once it aborts.
   */
  async raceAgainstSignal<Value>(
    pending: Promise<Value>,
    signal: AbortSignal,
  ): Promise<Value> {
    signal.throwIfAborted();

    const listening = new AbortController();
    const aborted = new Promise<never>((_resolve, reject) => {
      signal.addEventListener(
        "abort",
        () => {
          try {
            signal.throwIfAborted();
          } catch (error: unknown) {
            reject(error instanceof Error ? error : new Error(String(error)));
          }
        },
        { once: true, signal: listening.signal },
      );
    });

    try {
      return await Promise.race([pending, aborted]);
    } finally {
      listening.abort();
    }
  }
}
