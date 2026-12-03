import { describe, expect, it } from "vitest";

import { loadSourceFixture } from "../../../../../testing/source-fixtures";

import {
  decodeBody,
  isBotChallenge,
  isForbiddenAddress,
  raceAgainstSignal,
} from "./source-download.utilities";

/** A promise that never settles, standing in for a call that hangs. */
async function neverSettles(): Promise<never> {
  return new Promise<never>((_resolve) => {
    // Intentionally left pending.
  });
}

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

    it("finishes quickly on markup built to make a scan backtrack", () => {
      const hostile = [
        "<title ".repeat(700_000),
        "<script ".repeat(700_000),
        "<".repeat(3_000_000),
        "<p ".repeat(1_500_000),
      ];

      for (const markup of hostile) {
        const started = performance.now();

        isBotChallenge(markup);

        expect(performance.now() - started).toBeLessThan(1000);
      }
    });

    it("reads only the start of a page", () => {
      const padding = "x".repeat(70 * 1024);

      expect(
        isBotChallenge(
          `<html><head><title>Notes</title></head><body>${padding}<p>Checking your browser before accessing the site.</p></body></html>`,
        ),
      ).toBe(false);
    });

    it("recognizes a challenge title whatever its case or attributes", () => {
      expect(
        isBotChallenge(
          '<HTML><HEAD><TITLE lang="en">Just a moment...</TITLE></HEAD></HTML>',
        ),
      ).toBe(true);
    });

    it("does not read a longer tag name as a title or a script", () => {
      expect(
        isBotChallenge(
          "<html><titles>Just a moment...</titles><scripts>verify you are human</scripts></html>",
        ),
      ).toBe(true);
      expect(
        isBotChallenge(
          "<html><titles>Just a moment...</titles><p>Plain page.</p></html>",
        ),
      ).toBe(false);
    });

    it("keeps reading after a script or style that never closes", () => {
      expect(
        isBotChallenge(
          "<html><script>var a;<style>b{}</style><script>var c;<p>Checking your browser before accessing the site.</p></html>",
        ),
      ).toBe(true);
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

  describe(isForbiddenAddress, () => {
    it.each([
      "0.0.0.0",
      "10.0.0.1",
      "100.64.0.1",
      "127.0.0.1",
      "169.254.169.254",
      "172.16.0.1",
      "192.168.1.1",
      "224.0.0.1",
      "255.255.255.255",
      "::",
      "::1",
      "fc00::1",
      "fe80::1",
      "ff02::1",
      "::ffff:10.0.0.1",
      "64:ff9b::a00:1",
      "2002:a00:1::1",
      "not an address",
    ])("refuses %s", (address) => {
      expect(isForbiddenAddress(address)).toBe(true);
    });

    it.each([
      "93.184.216.34",
      "8.8.8.8",
      "172.32.0.1",
      "169.253.0.1",
      "2606:4700::1111",
      "::ffff:8.8.8.8",
      "2003::1",
    ])("allows %s", (address) => {
      expect(isForbiddenAddress(address)).toBe(false);
    });
  });

  describe(raceAgainstSignal, () => {
    it("settles like the promise while the signal stays quiet", async () => {
      await expect(
        raceAgainstSignal(
          Promise.resolve("done"),
          new AbortController().signal,
        ),
      ).resolves.toBe("done");
    });

    it("rejects with the signal's reason when it aborts first", async () => {
      const controller = new AbortController();
      const raced = raceAgainstSignal(neverSettles(), controller.signal);

      controller.abort(new Error("out of time"));

      await expect(raced).rejects.toThrow("out of time");
    });

    it("rejects at once on a signal that has already aborted", async () => {
      await expect(
        raceAgainstSignal(
          Promise.resolve("late"),
          AbortSignal.abort(new Error("gone")),
        ),
      ).rejects.toThrow("gone");
    });
  });
});
