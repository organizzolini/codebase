// ♟️ Constants

/** How long a page may take to arrive, headers and body together. */
export const SOURCE_DOWNLOAD_TIMEOUT_MILLISECONDS = 15_000;

/** The most bytes of a page that is read: 5 MiB. */
export const SOURCE_DOWNLOAD_MAXIMUM_BYTES = 5 * 1024 * 1024;

/** Says who is asking, so a site owner can tell this client from a browser. */
export const SOURCE_DOWNLOAD_USER_AGENT =
  "Mozilla/5.0 (compatible; affirmancy-research/1.0)";

/** The content types read as pages. */
export const SOURCE_DOWNLOAD_CONTENT_TYPE_PATTERN =
  /^(?:text\/html|application\/xhtml\+xml)\b/iu;

/** The charset a `content-type` header declares. */
export const CHARSET_PATTERN = /charset\s*=\s*["']?([^\s;"']+)/iu;

/** Charset used when the header names none, or one that is not known. */
export const DEFAULT_CHARSET = "utf8";

/**
 * Titles bot-protection pages carry. A page with one of these titles
 * is a challenge whatever else it holds.
 */
export const CHALLENGE_TITLE_PATTERN =
  /^\s*(?:one moment,? please\.{0,3}|just a moment\.{0,3}|attention required!?(?: \| cloudflare)?|checking your browser|access denied|are you a robot\??|security check|verify you are human)\s*$/iu;

/**
 * Phrases bot-protection pages show as text. Real articles use them too, so they only
 * count on a page with little text of its own.
 */
export const CHALLENGE_TEXT_PATTERN =
  /enable javascript and cookies to continue|checking your browser before accessing|verify you are (?:human|a human)|please wait while your request is being verified|performance (?:&amp;|&|and) security by cloudflare|ddos protection by/iu;

/** A page with more visible text than this is an article, not a bot-protection page. */
export const CHALLENGE_MAXIMUM_TEXT_CHARACTERS = 1000;

/**
 * How much of a page is inspected for the title and the challenge text. A
 * challenge page is small and its title is in the head, so the rest of a
 * multi-megabyte page never needs scanning.
 */
export const CHALLENGE_INSPECTED_CHARACTERS = 64 * 1024;

/** A run of whitespace. */
export const WHITESPACE_PATTERN = /\s+/gu;

/**
 * A web address: http or https, then a host. SearxNG sometimes returns a
 * redirect path with no host (`http:///go/v1/...`), which no request can reach.
 */
export const WEB_URL_PATTERN = /^https?:\/\/[^\s/]/iu;

/** Why a page was skipped, in words a log line can carry. */
export class SourceDownloadSkip extends Error {
  constructor(reason: string) {
    super(reason);
    this.name = "SourceDownloadSkip";
  }
}

/** How many redirects are followed before the page is given up on. */
export const SOURCE_DOWNLOAD_MAXIMUM_REDIRECTS = 5;

/** The statuses that point to another address in a `location` header. */
export const REDIRECT_STATUSES: ReadonlySet<number> = new Set([
  301, 302, 303, 307, 308,
]);

/**
 * Address ranges a downloader must never request, because they reach the
 * machine or its network instead of the public web: unspecified, loopback,
 * private, shared (carrier-grade NAT), link-local, multicast and reserved.
 * IPv4-mapped IPv6 addresses match their IPv4 rule.
 */
export const FORBIDDEN_ADDRESS_RANGES = [
  ["0.0.0.0", 8, "ipv4"],
  ["10.0.0.0", 8, "ipv4"],
  ["100.64.0.0", 10, "ipv4"],
  ["127.0.0.0", 8, "ipv4"],
  ["169.254.0.0", 16, "ipv4"],
  ["172.16.0.0", 12, "ipv4"],
  ["192.168.0.0", 16, "ipv4"],
  ["224.0.0.0", 4, "ipv4"],
  ["240.0.0.0", 4, "ipv4"],
  ["::", 128, "ipv6"],
  ["::1", 128, "ipv6"],
  ["fc00::", 7, "ipv6"],
  ["64:ff9b::", 96, "ipv6"],
  ["2002::", 16, "ipv6"],
  ["fe80::", 10, "ipv6"],
  ["ff00::", 8, "ipv6"],
] as const;
