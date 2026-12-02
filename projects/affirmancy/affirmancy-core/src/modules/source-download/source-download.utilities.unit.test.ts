import { describe, expect, it } from "vitest";

import { loadSourceFixture } from "../../../testing/source-fixtures";

import { decodeBody, isBotChallenge } from "./source-download.utilities";

describe("source download utilities", () => {
  describe(isBotChallenge, () => {
    it("recognizes the 'One moment, please...' page", () => {
      expect(isBotChallenge(loadSourceFixture("challenge-one-moment"))).toBe(
        true,
      );
    });

    it("recognizes a Cloudflare-style challenge page", () => {
      expect(isBotChallenge(loadSourceFixture("challenge-just-a-moment"))).toBe(
        true,
      );
    });

    it("does not take an article that talks about challenges for one", () => {
      expect(
        isBotChallenge(loadSourceFixture("article-mentioning-challenges")),
      ).toBe(false);
    });

    it("does not take an ordinary article for one", () => {
      expect(isBotChallenge(loadSourceFixture("article-with-table"))).toBe(
        false,
      );
    });

    it("recognizes a short page that asks for a human by its text alone", () => {
      expect(
        isBotChallenge(
          "<html><head><title>Access</title></head><body><p>Checking your browser before accessing the site.</p></body></html>",
        ),
      ).toBe(true);
    });

    it("does not read a script's strings as visible text", () => {
      expect(
        isBotChallenge(
          "<html><head><title>Notes</title><script>var message = 'verify you are human';</script></head><body><p>Plain page.</p></body></html>",
        ),
      ).toBe(false);
    });

    it("does not take a page with no title for one", () => {
      expect(isBotChallenge("<p>Plain page.</p>")).toBe(false);
    });
  });

  describe(decodeBody, () => {
    const bytes = new Uint8Array([0x63, 0x61, 0x66, 0xe9]);

    it("decodes as UTF-8 when the header names no charset", () => {
      expect(decodeBody(new TextEncoder().encode("café"), "text/html")).toBe(
        "café",
      );
      expect(decodeBody(new TextEncoder().encode("café"), null)).toBe("café");
    });

    it("decodes the charset the header declares", () => {
      expect(decodeBody(bytes, "text/html; charset=ISO-8859-1")).toBe("café");
      expect(decodeBody(bytes, 'text/html; charset="iso-8859-1"')).toBe("café");
    });

    it("falls back to UTF-8 for a charset it does not know", () => {
      expect(
        decodeBody(
          new TextEncoder().encode("café"),
          "text/html; charset=nonsense",
        ),
      ).toBe("café");
    });
  });
});
