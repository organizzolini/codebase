import {
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { stubFetch } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { loadSourceFixture } from "../../../../../../../testing/source-fixtures";

import {
  SOURCE_DOWNLOAD_MAXIMUM_BYTES,
  SOURCE_DOWNLOAD_TIMEOUT_MILLISECONDS,
  SOURCE_DOWNLOAD_USER_AGENT,
} from "./source-download.constants";
import { SourceDownloadService } from "./source-download.service";

import type { MockInstance } from "vitest";

const lookupMock = vi.hoisted(() =>
  vi.fn<
    (
      host: string,
      options: { all: true },
    ) => Promise<{ address: string; family: number }[]>
  >(),
);

vi.mock("node:dns/promises", () => ({ lookup: lookupMock }));

const PAGE_URL = "https://example.test/page";
const PUBLIC_ADDRESS = { address: "93.184.216.34", family: 4 };

function htmlResponse(
  body: BodyInit | null,
  headers: Record<string, string> = {},
): Response {
  return new Response(body, {
    headers: { "content-type": "text/html; charset=utf-8", ...headers },
    status: 200,
  });
}

/** A promise that never settles, standing in for a call that hangs. */
async function neverSettles(): Promise<never> {
  return new Promise<never>((_resolve) => {
    // Intentionally left pending.
  });
}

function redirectResponse(location: null | string, status = 302): Response {
  return new Response(null, {
    headers: location === null ? {} : { location },
    status,
  });
}

/** Spies on the cancelling of a response's body, which every real response has. */
function spyOnCancel(response: Response): MockInstance<() => Promise<void>> {
  if (response.body === null) {
    throw new Error("The response has no body to cancel");
  }

  return vi.spyOn(response.body, "cancel");
}

describe(SourceDownloadService, () => {
  beforeEach(() => {
    lookupMock.mockReset();
    lookupMock.mockResolvedValue([PUBLIC_ADDRESS]);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(SourceDownloadService);

    expect(instance).toBeInstanceOf(SourceDownloadService);
  });

  async function build(): Promise<{
    logger: Awaited<ReturnType<typeof buildTestingModule>>["logger"];
    service: SourceDownloadService;
  }> {
    const { instance, logger } = await buildTestingModule(
      SourceDownloadService,
    );

    return { logger, service: instance };
  }

  describe("a page it keeps", () => {
    it("returns the page's markup", async () => {
      const { service } = await build();
      const markup = loadSourceFixture("article-with-table");
      stubFetch(htmlResponse(markup));

      await expect(service.download(PAGE_URL)).resolves.toBe(markup);
    });

    it("identifies itself, accepts markup and gives up after the timeout", async () => {
      const { service } = await build();
      const fetchMock = stubFetch(htmlResponse("<p>Text</p>"));

      await service.download(PAGE_URL);

      const [requestedUrl, init] = fetchMock.mock.calls[0] ?? [];

      expect(requestedUrl).toBe(PAGE_URL);
      expect(init?.headers).toStrictEqual({
        accept: "text/html,application/xhtml+xml",
        "user-agent": SOURCE_DOWNLOAD_USER_AGENT,
      });
      expect(init?.redirect).toBe("manual");
      expect(init?.signal).toBeInstanceOf(AbortSignal);
      expect(SOURCE_DOWNLOAD_TIMEOUT_MILLISECONDS).toBe(15_000);
    });

    it("decodes the charset the response declares", async () => {
      const { service } = await build();
      stubFetch(
        htmlResponse(new Uint8Array([0x63, 0x61, 0x66, 0xe9]), {
          "content-type": "text/html; charset=iso-8859-1",
        }),
      );

      await expect(service.download(PAGE_URL)).resolves.toBe("café");
    });

    it("keeps a page just under the size cap", async () => {
      const { service } = await build();
      const body = "a".repeat(SOURCE_DOWNLOAD_MAXIMUM_BYTES);
      stubFetch(htmlResponse(body));

      await expect(service.download(PAGE_URL)).resolves.toHaveLength(
        SOURCE_DOWNLOAD_MAXIMUM_BYTES,
      );
    });
  });

  describe("a page it skips with a warning", () => {
    const html = (
      body: BodyInit | null,
      headers: Record<string, string> = {},
    ): Response => htmlResponse(body, headers);

    it.each<[string, () => Error | Response, string]>([
      [
        "a refusal",
        () =>
          new Response("Forbidden", {
            headers: { "content-type": "text/html" },
            status: 403,
          }),
        "the server answered 403",
      ],
      [
        "a page that is not markup",
        () =>
          new Response("%PDF", {
            headers: { "content-type": "application/pdf" },
          }),
        "the content type is application/pdf, not HTML",
      ],
      [
        "an answer with no content type",
        () => new Response(null, { status: 200 }),
        "the content type is missing, not HTML",
      ],
      [
        "a failed connection",
        () => new TypeError("fetch failed", { cause: new Error("ENOTFOUND") }),
        "fetch failed (ENOTFOUND)",
      ],
      [
        "a request that fails without a cause",
        () => new Error("socket hang up"),
        "socket hang up",
      ],
      [
        "a request that timed out",
        () => new DOMException("The operation timed out.", "TimeoutError"),
        "no answer within 15 seconds",
      ],
      [
        "a page whose declared length is over the cap",
        () =>
          html("<p>Text</p>", {
            "content-length": String(SOURCE_DOWNLOAD_MAXIMUM_BYTES + 1),
          }),
        `the page is over ${SOURCE_DOWNLOAD_MAXIMUM_BYTES} bytes`,
      ],
      [
        "a page that grows past the cap without declaring its length",
        () => html("a".repeat(SOURCE_DOWNLOAD_MAXIMUM_BYTES + 1)),
        `the page is over ${SOURCE_DOWNLOAD_MAXIMUM_BYTES} bytes`,
      ],
      ["a page with no body", () => html(null), "the page is empty"],
      ["a page of whitespace", () => html("  \n "), "the page is empty"],
      [
        "the 'One moment, please...' page",
        () => html(loadSourceFixture("challenge-one-moment")),
        "the site served a bot-challenge page",
      ],
      [
        "a Cloudflare-style challenge page",
        () => html(loadSourceFixture("challenge-just-a-moment")),
        "the site served a bot-challenge page",
      ],
    ])("skips %s", async (_label, outcome, reason) => {
      const { logger, service } = await build();
      stubFetch(outcome());

      await expect(service.download(PAGE_URL)).resolves.toBeUndefined();
      expect(logger.warn).toHaveBeenCalledWith(
        `⚠️ Skipped ${PAGE_URL}: ${reason}`,
      );
    });

    it("skips a request that fails with something that is not an error", async () => {
      const { logger, service } = await build();
      vi.spyOn(globalThis, "fetch").mockRejectedValueOnce("connection reset");

      await expect(service.download(PAGE_URL)).resolves.toBeUndefined();
      expect(logger.warn).toHaveBeenCalledWith(
        `⚠️ Skipped ${PAGE_URL}: connection reset`,
      );
    });

    it("skips an address that is not a web page", async () => {
      const { logger, service } = await build();
      const fetchMock = stubFetch();

      await expect(
        service.download("ftp://example.test/a"),
      ).resolves.toBeUndefined();
      await expect(service.download("not a url")).resolves.toBeUndefined();
      await expect(
        service.download("http:///go/v1/AbC-123"),
      ).resolves.toBeUndefined();
      expect(fetchMock).not.toHaveBeenCalled();
      expect(logger.warn).toHaveBeenCalledWith(
        "⚠️ Skipped ftp://example.test/a: the address is not an http or https URL with a host",
      );
      expect(logger.warn).toHaveBeenCalledWith(
        "⚠️ Skipped not a url: the address is not an http or https URL with a host",
      );
      expect(logger.warn).toHaveBeenCalledWith(
        "⚠️ Skipped http:///go/v1/AbC-123: the address is not an http or https URL with a host",
      );
    });
  });

  describe("addresses it refuses", () => {
    it.each([
      ["loopback", "127.0.0.1"],
      ["loopback, another corner of 127/8", "127.8.8.8"],
      ["IPv6 loopback", "::1"],
      ["unspecified", "0.0.0.0"],
      ["IPv6 unspecified", "::"],
      ["link-local (cloud metadata)", "169.254.169.254"],
      ["IPv6 link-local", "fe80::1"],
      ["private 10/8", "10.1.2.3"],
      ["private 172.16/12", "172.31.255.255"],
      ["private 192.168/16", "192.168.0.1"],
      ["IPv6 unique local", "fc00::1"],
      ["IPv6 unique local, fd", "fd12:3456::1"],
      ["shared carrier-grade NAT", "100.64.0.1"],
      ["multicast", "224.0.0.1"],
      ["IPv4-mapped loopback", "::ffff:127.0.0.1"],
      ["NAT64 form of a private address", "64:ff9b::a00:1"],
      ["6to4 form of a private address", "2002:a00:1::1"],
    ])("skips a host that resolves to %s (%s)", async (_label, address) => {
      const { logger, service } = await build();
      const fetchMock = stubFetch(htmlResponse("<p>secret</p>"));
      lookupMock.mockResolvedValue([
        { address, family: address.includes(":") ? 6 : 4 },
      ]);

      await expect(service.download(PAGE_URL)).resolves.toBeUndefined();
      expect(fetchMock).not.toHaveBeenCalled();
      expect(logger.warn).toHaveBeenCalledWith(
        `⚠️ Skipped ${PAGE_URL}: the address resolves to ${address}, which is not on the public web`,
      );
    });

    it("gives up on a lookup that outlasts the timeout", async () => {
      const { logger, service } = await build();
      const controller = new AbortController();
      const fetchMock = stubFetch(htmlResponse("<p>Text</p>"));

      vi.spyOn(AbortSignal, "timeout").mockReturnValue(controller.signal);
      lookupMock.mockReturnValue(neverSettles());

      const pending = service.download(PAGE_URL);

      controller.abort(
        new DOMException("The operation timed out.", "TimeoutError"),
      );

      await expect(pending).resolves.toBeUndefined();
      expect(fetchMock).not.toHaveBeenCalled();
      expect(logger.warn).toHaveBeenCalledWith(
        `⚠️ Skipped ${PAGE_URL}: no answer within 15 seconds`,
      );
    });

    it("skips a host when any one of its addresses is private", async () => {
      const { service } = await build();
      const fetchMock = stubFetch(htmlResponse("<p>secret</p>"));
      lookupMock.mockResolvedValue([
        PUBLIC_ADDRESS,
        { address: "10.0.0.5", family: 4 },
      ]);

      await expect(service.download(PAGE_URL)).resolves.toBeUndefined();
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it("skips a host that resolves to nothing", async () => {
      const { logger, service } = await build();
      stubFetch(htmlResponse("<p>secret</p>"));
      lookupMock.mockResolvedValue([]);

      await expect(service.download(PAGE_URL)).resolves.toBeUndefined();
      expect(logger.warn).toHaveBeenCalledWith(
        `⚠️ Skipped ${PAGE_URL}: the address resolves to nothing, which is not on the public web`,
      );
    });

    it("looks up a literal IPv6 host without its brackets", async () => {
      const { service } = await build();
      stubFetch(htmlResponse("<p>Text</p>"));

      await service.download("http://[2606:4700::1111]/page");

      expect(lookupMock).toHaveBeenCalledWith("2606:4700::1111", { all: true });
    });

    it("skips a non-web scheme", async () => {
      const { service } = await build();
      const fetchMock = stubFetch();

      await expect(
        service.download("file:///etc/passwd"),
      ).resolves.toBeUndefined();
      expect(fetchMock).not.toHaveBeenCalled();
      expect(lookupMock).not.toHaveBeenCalled();
    });
  });

  describe("redirects", () => {
    it("follows a redirect to a public page, checking its host too", async () => {
      const { service } = await build();
      const fetchMock = stubFetch(
        redirectResponse("/moved"),
        htmlResponse("<p>Moved text</p>"),
      );

      await expect(service.download(PAGE_URL)).resolves.toBe(
        "<p>Moved text</p>",
      );
      expect(fetchMock.mock.calls.map(([address]) => address)).toStrictEqual([
        PAGE_URL,
        "https://example.test/moved",
      ]);
      expect(lookupMock).toHaveBeenCalledTimes(2);
    });

    it("refuses a redirect to a private address and never requests it", async () => {
      const { logger, service } = await build();
      const fetchMock = stubFetch(
        redirectResponse("http://internal.test/admin"),
        htmlResponse("<p>secret</p>"),
      );
      lookupMock
        .mockResolvedValueOnce([PUBLIC_ADDRESS])
        .mockResolvedValueOnce([{ address: "192.168.1.10", family: 4 }]);

      await expect(service.download(PAGE_URL)).resolves.toBeUndefined();
      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(logger.warn).toHaveBeenCalledWith(
        `⚠️ Skipped ${PAGE_URL}: the address resolves to 192.168.1.10, which is not on the public web`,
      );
    });

    it("refuses a redirect to a literal metadata address", async () => {
      const { service } = await build();
      const fetchMock = stubFetch(
        redirectResponse("http://169.254.169.254/latest/meta-data/"),
      );
      lookupMock
        .mockResolvedValueOnce([PUBLIC_ADDRESS])
        .mockResolvedValueOnce([{ address: "169.254.169.254", family: 4 }]);

      await expect(service.download(PAGE_URL)).resolves.toBeUndefined();
      expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    it("refuses a redirect to a scheme that is not http or https", async () => {
      const { logger, service } = await build();
      stubFetch(redirectResponse("file:///etc/passwd"));

      await expect(service.download(PAGE_URL)).resolves.toBeUndefined();
      expect(logger.warn).toHaveBeenCalledWith(
        `⚠️ Skipped ${PAGE_URL}: the address is not an http or https URL with a host`,
      );
    });

    it("gives up after five redirects", async () => {
      const { logger, service } = await build();
      const fetchMock = stubFetch(
        ...Array.from({ length: 6 }, (_unused, index) =>
          redirectResponse(`/hop-${index + 1}`),
        ),
      );

      await expect(service.download(PAGE_URL)).resolves.toBeUndefined();
      expect(fetchMock).toHaveBeenCalledTimes(6);
      expect(logger.warn).toHaveBeenCalledWith(
        `⚠️ Skipped ${PAGE_URL}: the page redirected more than 5 times`,
      );
    });

    it("follows exactly five redirects", async () => {
      const { service } = await build();
      stubFetch(
        ...Array.from({ length: 5 }, (_unused, index) =>
          redirectResponse(`/hop-${index + 1}`),
        ),
        htmlResponse("<p>Arrived</p>"),
      );

      await expect(service.download(PAGE_URL)).resolves.toBe("<p>Arrived</p>");
    });

    it("skips a redirect with no location", async () => {
      const { logger, service } = await build();
      stubFetch(redirectResponse(null, 301));

      await expect(service.download(PAGE_URL)).resolves.toBeUndefined();
      expect(logger.warn).toHaveBeenCalledWith(
        `⚠️ Skipped ${PAGE_URL}: the server redirected with status 301 and no location`,
      );
    });

    it("discards the body of a redirect and of a response it rejects", async () => {
      const { service } = await build();
      const redirect = new Response("moved", {
        headers: { location: "/next" },
        status: 302,
      });
      const refused = new Response("Forbidden", {
        headers: { "content-type": "text/html" },
        status: 403,
      });
      const cancels = [redirect, refused].map((response) =>
        spyOnCancel(response),
      );
      stubFetch(redirect, refused);

      await service.download(PAGE_URL);

      for (const cancel of cancels) {
        expect(cancel).toHaveBeenCalledExactlyOnceWith();
      }
    });
  });

  describe("page checks", () => {
    let service: SourceDownloadService;

    beforeAll(async () => {
      ({ service } = await build());
    });

    describe("isBotChallenge", () => {
      it("recognizes the 'One moment, please...' page", () => {
        expect(
          service.isBotChallenge(loadSourceFixture("challenge-one-moment")),
        ).toBe(true);
      });

      it("recognizes a Cloudflare-style challenge page", () => {
        expect(
          service.isBotChallenge(loadSourceFixture("challenge-just-a-moment")),
        ).toBe(true);
      });

      it("does not take an article that talks about challenges for one", () => {
        expect(
          service.isBotChallenge(
            loadSourceFixture("article-mentioning-challenges"),
          ),
        ).toBe(false);
      });

      it("does not take an ordinary article for one", () => {
        expect(
          service.isBotChallenge(loadSourceFixture("article-with-table")),
        ).toBe(false);
      });

      it("recognizes a short page that asks for a human by its text alone", () => {
        expect(
          service.isBotChallenge(
            "<html><head><title>Access</title></head><body><p>Checking your browser before accessing the site.</p></body></html>",
          ),
        ).toBe(true);
      });

      it("does not read a script's strings as visible text", () => {
        expect(
          service.isBotChallenge(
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

          service.isBotChallenge(markup);

          expect(performance.now() - started).toBeLessThan(1000);
        }
      });

      it("reads only the start of a page", () => {
        const padding = "x".repeat(70 * 1024);

        expect(
          service.isBotChallenge(
            `<html><head><title>Notes</title></head><body>${padding}<p>Checking your browser before accessing the site.</p></body></html>`,
          ),
        ).toBe(false);
      });

      it("recognizes a challenge title whatever its case or attributes", () => {
        expect(
          service.isBotChallenge(
            '<HTML><HEAD><TITLE lang="en">Just a moment...</TITLE></HEAD></HTML>',
          ),
        ).toBe(true);
      });

      it("does not read a longer tag name as a title or a script", () => {
        expect(
          service.isBotChallenge(
            "<html><titles>Just a moment...</titles><scripts>verify you are human</scripts></html>",
          ),
        ).toBe(true);
        expect(
          service.isBotChallenge(
            "<html><titles>Just a moment...</titles><p>Plain page.</p></html>",
          ),
        ).toBe(false);
      });

      it("keeps reading after a script or style that never closes", () => {
        expect(
          service.isBotChallenge(
            "<html><script>var a;<style>b{}</style><script>var c;<p>Checking your browser before accessing the site.</p></html>",
          ),
        ).toBe(true);
      });

      it("does not take a page with no title for one", () => {
        expect(service.isBotChallenge("<p>Plain page.</p>")).toBe(false);
      });
    });

    describe("decodeBody", () => {
      const bytes = new Uint8Array([0x63, 0x61, 0x66, 0xe9]);

      it("decodes as UTF-8 when the header names no charset", () => {
        expect(
          service.decodeBody(new TextEncoder().encode("café"), "text/html"),
        ).toBe("café");
        expect(service.decodeBody(new TextEncoder().encode("café"), null)).toBe(
          "café",
        );
      });

      it("decodes the charset the header declares", () => {
        expect(service.decodeBody(bytes, "text/html; charset=ISO-8859-1")).toBe(
          "café",
        );
        expect(
          service.decodeBody(bytes, 'text/html; charset="iso-8859-1"'),
        ).toBe("café");
      });

      it("falls back to UTF-8 for a charset it does not know", () => {
        expect(
          service.decodeBody(
            new TextEncoder().encode("café"),
            "text/html; charset=nonsense",
          ),
        ).toBe("café");
      });
    });

    describe("isForbiddenAddress", () => {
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
        expect(service.isForbiddenAddress(address)).toBe(true);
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
        expect(service.isForbiddenAddress(address)).toBe(false);
      });
    });

    describe("raceAgainstSignal", () => {
      it("settles like the promise while the signal stays quiet", async () => {
        await expect(
          service.raceAgainstSignal(
            Promise.resolve("done"),
            new AbortController().signal,
          ),
        ).resolves.toBe("done");
      });

      it("rejects with the signal's reason when it aborts first", async () => {
        const controller = new AbortController();
        const raced = service.raceAgainstSignal(
          neverSettles(),
          controller.signal,
        );

        controller.abort(new Error("out of time"));

        await expect(raced).rejects.toThrow("out of time");
      });

      it("rejects at once on a signal that has already aborted", async () => {
        await expect(
          service.raceAgainstSignal(
            Promise.resolve("late"),
            AbortSignal.abort(new Error("gone")),
          ),
        ).rejects.toThrow("gone");
      });
    });
  });

  it("sets logger context", async () => {
    await expectLoggerContext(SourceDownloadService);
  });
});
