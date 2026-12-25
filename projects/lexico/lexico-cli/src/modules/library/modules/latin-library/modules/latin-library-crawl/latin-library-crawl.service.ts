import path from "node:path";

import { Injectable } from "@nestjs/common";

/**
 * Which of The Latin Library's links are crawled, and where their pages are
 * stored.
 */
@Injectable()
export class LatinLibraryCrawlService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Whether the link is to a listing page. */
  private isIgnoredLinkFileName(href: string): boolean {
    const ignoredFiles = [
      "index.html",
      "classics.html",
      "medieval.html",
      "neo.html",
      "christian.html",
      "misc.html",
      "ius.html",
    ];
    return ignoredFiles.some((f) => href.includes(f));
  }

  /** Whether the link leads off the web. */
  private isIgnoredProtocol(href: string): boolean {
    const normalized = href.toLowerCase();
    return (
      normalized.startsWith("mailto:") ||
      normalized.startsWith("javascript:") ||
      normalized.startsWith("data:") ||
      normalized.startsWith("vbscript:")
    );
  }

  /** Whether the link is to a file that is not a page. */
  private isInvalidExtension(href: string): boolean {
    const normalizedHref = href.toLowerCase();
    const allowedExtensions = [".html", ".htm", ".shtml"];
    const hasAllowedExtension = allowedExtensions.some((extension) =>
      normalizedHref.endsWith(extension),
    );
    const isDirectory = path.extname(normalizedHref) === "";

    return !hasAllowedExtension && !isDirectory;
  }

  // 🌎 Public Methods

  /** The URL a page's relative links resolve against: a folder ends in "/". */
  public getBaseUrl(urlString: string): string {
    const parsed = new URL(urlString);
    const extension = path.extname(parsed.pathname).toLowerCase();
    let baseUrl = urlString;
    if (!urlString.endsWith("/") && !extension) {
      baseUrl += "/";
    }
    return baseUrl;
  }

  /** The path a page is stored at. */
  public getRelativePath(urlString: string, host: string): string {
    const parsed = new URL(urlString, host);
    let relative = parsed.pathname;
    if (relative.startsWith("/")) relative = relative.slice(1);
    if (!relative) relative = "index.html";
    if (relative.endsWith("/")) relative += "index.html";
    else if (!path.extname(relative)) relative += ".html";
    return path.posix.join(".", relative);
  }

  /** Whether the page at a URL may hold links. */
  public isParsableHtmlExtension(urlString: string): boolean {
    const parsed = new URL(urlString);
    const extension = path.extname(parsed.pathname).toLowerCase();
    return (
      !extension ||
      extension === ".html" ||
      extension === ".htm" ||
      extension === ".shtml"
    );
  }

  /** Whether the URL is under a part of the site that is not crawled. */
  public isSkipPath(nextParsed: URL): boolean {
    const skipPaths = [
      "/ll1/",
      "/ll2/",
      "/caes/",
      "/catullus/",
      "/courses/",
      "/livius/",
      "/sallust/",
      "/satire/",
      "/virgil/",
      "/historians/",
      "/imperialism/",
      "/law/",
      "/about.html",
      "/cred.html",
      "/technical.html",
      "/epubs.html",
    ];
    return skipPaths.some((p) => nextParsed.pathname.startsWith(p));
  }

  /** Whether a link leads to nothing worth crawling. */
  public shouldSkipLink(href: string): boolean {
    if (this.isIgnoredLinkFileName(href)) return true;
    if (this.isIgnoredProtocol(href)) return true;
    return this.isInvalidExtension(href);
  }
}
