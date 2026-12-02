import { describe, expect, it, vi } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { stubFetch } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { loadSourceFixture } from "../../../testing/source-fixtures";

import {
  SOURCE_DOWNLOAD_MAXIMUM_BYTES,
  SOURCE_DOWNLOAD_TIMEOUT_MILLISECONDS,
  SOURCE_DOWNLOAD_USER_AGENT,
} from "./source-download.constants";
import { SourceDownloadService } from "./source-download.service";

const PAGE_URL = "https://example.test/page";

function htmlResponse(
  body: BodyInit | null,
  headers: Record<string, string> = {},
): Response {
  return new Response(body, {
    headers: { "content-type": "text/html; charset=utf-8", ...headers },
    status: 200,
  });
}

describe(SourceDownloadService, () => {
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

  it("sets logger context", async () => {
    await expectLoggerContext(SourceDownloadService);
  });
});
