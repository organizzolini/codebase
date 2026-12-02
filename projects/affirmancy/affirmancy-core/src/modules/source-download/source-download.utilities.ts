import {
  CHALLENGE_MAXIMUM_TEXT_CHARACTERS,
  CHALLENGE_TEXT_PATTERN,
  CHALLENGE_TITLE_PATTERN,
  CHARSET_PATTERN,
  DEFAULT_CHARSET,
  HIDDEN_ELEMENT_PATTERN,
  TAG_PATTERN,
  TITLE_PATTERN,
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
 * text, so an article that discusses them is kept.
 */
export function isBotChallenge(html: string): boolean {
  const title = TITLE_PATTERN.exec(html)?.[1] ?? "";

  if (CHALLENGE_TITLE_PATTERN.test(title)) {
    return true;
  }

  const visibleText = html
    .replaceAll(HIDDEN_ELEMENT_PATTERN, " ")
    .replaceAll(TAG_PATTERN, " ")
    .replaceAll(WHITESPACE_PATTERN, " ")
    .trim();

  return (
    visibleText.length <= CHALLENGE_MAXIMUM_TEXT_CHARACTERS &&
    CHALLENGE_TEXT_PATTERN.test(visibleText)
  );
}
