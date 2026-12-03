import { loadFixture } from "@codebase/testing";

/** The saved pages under `testing/source-fixtures`, by file name. */
export type SourceFixtureName =
  | "article-mentioning-challenges"
  | "article-with-table"
  | "challenge-just-a-moment"
  | "challenge-one-moment"
  | "redirect-stub"
  | "script-only-challenge";

/** Reads a saved page: scripts and styles were stripped before it was stored. */
export function loadSourceFixture(name: SourceFixtureName): string {
  return loadFixture(import.meta.url, `./source-fixtures/${name}.html`);
}
