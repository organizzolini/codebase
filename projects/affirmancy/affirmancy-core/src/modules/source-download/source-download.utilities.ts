import { BlockList, isIP } from "node:net";

import {
  CHALLENGE_INSPECTED_CHARACTERS,
  CHALLENGE_MAXIMUM_TEXT_CHARACTERS,
  CHALLENGE_TEXT_PATTERN,
  CHALLENGE_TITLE_PATTERN,
  CHARSET_PATTERN,
  DEFAULT_CHARSET,
  FORBIDDEN_ADDRESS_RANGES,
  WHITESPACE_PATTERN,
} from "./source-download.constants";

/**
 * Decodes a page's bytes in the charset its `content-type` header declares,
 * UTF-8 when it declares none or one that is not known.
 */
export function decodeBody(
  bytes: Uint8Array,
  contentType: null | string,
): string {
  const declared = CHARSET_PATTERN.exec(contentType ?? "")?.[1];

  try {
    return new TextDecoder(declared ?? DEFAULT_CHARSET).decode(bytes);
  } catch {
    return new TextDecoder(DEFAULT_CHARSET).decode(bytes);
  }
}

/**
 * Whether the page is a bot-protection page ("One moment, please...",
 * "Just a moment...") rather than the page that was asked for. A known title
 * decides it; the phrases such pages show only count on a page with little
 * text, so an article that discusses them is kept. Only the first 64 KiB is
 * read: a challenge page is small, and the scan must stay fast on a hostile
 * page of any size.
 */
export function isBotChallenge(page: string): boolean {
  const html = page.slice(0, CHALLENGE_INSPECTED_CHARACTERS);
  // ASCII-only, so every index into the copy is an index into the page.
  const lowerCaseHtml = html.replaceAll(/[A-Z]/gu, (letter) =>
    letter.toLowerCase(),
  );

  if (CHALLENGE_TITLE_PATTERN.test(titleOf(lowerCaseHtml, html))) {
    return true;
  }

  const visibleText = visibleTextOf(lowerCaseHtml, html)
    .replaceAll(WHITESPACE_PATTERN, " ")
    .trim();

  return (
    visibleText.length <= CHALLENGE_MAXIMUM_TEXT_CHARACTERS &&
    CHALLENGE_TEXT_PATTERN.test(visibleText)
  );
}

/**
 * Whether an IP address reaches the local machine or a private network
 * rather than the public web. Anything that is not an IP address is refused.
 */
export function isForbiddenAddress(address: string): boolean {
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
 * Settles like `pending`, or rejects with the signal's reason as soon as the
 * signal aborts, so a step that has no signal of its own still honors it.
 */
export async function raceAgainstSignal<Value>(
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

/** Whether the character after a tag name ends the name (`<title>`, not `<titles>`). */
function endsTagName(character: string | undefined): boolean {
  return (
    character === undefined ||
    character === ">" ||
    character === "/" ||
    /\s/u.test(character)
  );
}

/**
 * Where the hidden element that opens at `open` ends, or `undefined` when the
 * tag is not a `script` or `style` or the element never closes. A name that
 * never closes once is added to `unclosed`, so it is not searched for again.
 */
function hiddenElementEnd(
  lowerCaseHtml: string,
  open: number,
  unclosed: Set<string>,
): number | undefined {
  const name = ["script", "style"].find(
    (hidden) =>
      lowerCaseHtml.startsWith(hidden, open + 1) &&
      endsTagName(lowerCaseHtml[open + 1 + hidden.length]) &&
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

/** The text of the first `<title>`, found by scanning once from the left. */
function titleOf(lowerCaseHtml: string, html: string): string {
  let start = lowerCaseHtml.indexOf("<title");

  while (start !== -1 && !endsTagName(lowerCaseHtml[start + "<title".length])) {
    start = lowerCaseHtml.indexOf("<title", start + 1);
  }

  const openEnd = start === -1 ? -1 : lowerCaseHtml.indexOf(">", start);
  const close =
    openEnd === -1 ? -1 : lowerCaseHtml.indexOf("</title>", openEnd);

  return close === -1 ? "" : html.slice(openEnd + 1, close);
}

/**
 * The text of the markup outside tags, `script` and `style`, found in one
 * pass: every search moves forward from the last, so a page built to make a
 * regular expression backtrack costs no more than an ordinary one.
 */
function visibleTextOf(lowerCaseHtml: string, html: string): string {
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
    position = hiddenElementEnd(lowerCaseHtml, open, unclosed) ?? close + 1;
  }

  return pieces.join("");
}
