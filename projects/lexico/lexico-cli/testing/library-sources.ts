// `obj` is the field name the EDCS API returns, not an abbreviation this code chose.
// cspell:ignore obj

/**
 * Stand-ins for the four library sources, small enough to read, shaped as each
 * site answers, for tests that scrape into `library_sources` and read it back.
 */

import { vi } from "vitest";

import type { LoadedLibrary } from "../src/modules/library/library.types";

/** Each URL's body, or a status to answer with. */
export type Site = Record<string, number | string>;

const GITHUB = "https://api.github.com/repos";
const RAW = "https://raw.githubusercontent.com";

export const PERSEUS_TREE = `${GITHUB}/PerseusDL/canonical-latinLit/git/trees/master?recursive=1`;
export const PERSEUS_HOST = `${RAW}/PerseusDL/canonical-latinLit/master/`;
export const CSEL_TREE = `${GITHUB}/OpenGreekAndLatin/csel-dev/git/trees/master?recursive=1`;
export const CSEL_HOST = `${RAW}/OpenGreekAndLatin/csel-dev/master/`;
export const EDCS_HOST = "https://edcs.hist.uzh.ch/api/query";
export const LATIN_HOST = "https://www.thelatinlibrary.com/";

/** XML paths as trees list them; bytes sort `Z` first. */
export const XML_PATHS = [
  "data/phi2/a-lat1.xml",
  "data/phi1/b-lat1.xml",
  "data/Zed/c-lat1.xml",
];

/** One EDCS chunk answer holding the inscriptions of these ids. */
export function edcsAnswer(...ids: string[]): string {
  return JSON.stringify({
    data: ids.map((id) => ({
      obj: {
        "edcs-id": id,
        inschriften: [[`<b>Dis</b> Manibus ${id}`]],
        provinz: "Roma",
      },
    })),
  });
}

/** The URL of one EDCS chunk. */
export function edcsChunk(start: number): string {
  return `${EDCS_HOST}?start=${start}&length=1000`;
}

/** What a provider starts to load into. */
export function emptyLibrary(): LoadedLibrary {
  return { kept: new Set(), texts: new Map(), unreadable: new Set() };
}

/** A Latin Library page linking to `hrefs`. */
export function latinPage(body: string, ...hrefs: string[]): string {
  const links = hrefs.map((href) => `<a href="${href}">${href}</a>`).join(" ");
  return `<h1>${body}</h1><p>Carmina ${body} incipiunt feliciter.</p><p>${links}</p>`;
}

/**
 * Every source. The Latin Library has the authors `addison` (a folder), `cato`
 * and `ennius`, the last one listed by the `misc` category.
 */
export function librarySite(): Site {
  const host = LATIN_HOST;
  return {
    ...repository(PERSEUS_TREE, PERSEUS_HOST),
    ...repository(CSEL_TREE, CSEL_HOST),
    [`${host}addison/`]: latinPage("addison", "hymnus.html"),
    [`${host}addison/hymnus.html`]: latinPage("hymnus"),
    [`${host}annales.html`]: latinPage("annales"),
    [`${host}cato.html`]: latinPage("cato", "cato/agri.html"),
    [`${host}cato/agri.html`]: latinPage("agri"),
    [`${host}ennius.html`]: latinPage("ennius", "annales.html"),
    [`${host}misc.html`]: `<table><tr><td><a href="ennius.html">ennius</a></td></tr></table>`,
    [edcsChunk(0)]: edcsAnswer("EDCS-1"),
    [edcsChunk(1000)]: edcsAnswer("EDCS-2"),
    [edcsChunk(2000)]: edcsAnswer("EDCS-3"),
    [edcsChunk(3000)]: edcsAnswer(),
    [host]: authorTable("cato.html", "addison", "misc.html"),
  };
}

/** Answers `fetch` with a GitHub tree of these paths, and each file with `file`. */
export function serveRepository(paths: string[], file: () => Response): void {
  vi.stubGlobal(
    "fetch",
    vi.fn<(url: string) => Promise<Response>>(async (url) =>
      url.startsWith(GITHUB)
        ? Response.json({ tree: paths.map((path) => ({ path, type: "blob" })) })
        : await Promise.resolve(file()),
    ),
  );
}

/** One TEI document with a paragraph of `body`. */
export function teiDocument(title: string, body: string): string {
  return `<TEI><titleStmt><author>Gaius Test</author><title>${title}</title></titleStmt><text><body><p n="1">${body}</p></body></text></TEI>`;
}

/** The index's author table, which is all the crawl reads of it. */
function authorTable(...hrefs: string[]): string {
  const cells = hrefs
    .map((href) => `<td><a href="${href}">${href.split(".")[0]}</a></td>`)
    .join("");
  return `<p><table><tr>${cells}</tr></table></p>`;
}

/** An XML repository: its tree and one document per path. */
function repository(tree: string, host: string): Site {
  return {
    [tree]: JSON.stringify({
      tree: XML_PATHS.map((path) => ({ path, type: "blob" })),
    }),
    ...Object.fromEntries(
      XML_PATHS.map((path) => [
        host + path,
        teiDocument(path, `Arma virumque ${path}`),
      ]),
    ),
  };
}
