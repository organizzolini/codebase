import { HttpResponse } from "msw";
import { describe, expect, it, vi } from "vitest";

import { graphqlMockServer } from "@codebase/interface/testing";

import { lexicoApi } from "../../../testing/lexico-api";
import { TextReaderDocument } from "../../graphql/generated/operations";

import { TEXT_TIME_LIMIT } from "./reader.constants";
import { getText, mergeLines } from "./reader.utilities";

import type { TextReaderQueryVariables } from "../../graphql/generated/operations";
import type { LineConnection } from "./reader.types";

/** Answers every reader query with no text, keeping what it was asked. */
function serveNoText(): TextReaderQueryVariables[] {
  const requests: TextReaderQueryVariables[] = [];
  graphqlMockServer.use(
    lexicoApi.query(TextReaderDocument, ({ variables }) => {
      requests.push(variables);

      return HttpResponse.json({ data: { text: null } });
    }),
  );

  return requests;
}

describe("reader-lines", () => {
  describe(getText, () => {
    it("asks for the first page of a text, or the page after a cursor", async () => {
      const requests = serveNoText();

      await expect(getText({ slug: "aeneid" })).resolves.toBeNull();
      await getText({ after: "cursor-1", slug: "aeneid" });

      expect(requests).toStrictEqual([
        { after: null, first: 50, slug: "aeneid" },
        { after: "cursor-1", first: 50, slug: "aeneid" },
      ]);
    });

    it("asks through the line, up to the largest the API takes", async () => {
      const requests = serveNoText();

      await getText({ line: 3, slug: "aeneid" });
      await getText({ line: 1e300, slug: "aeneid" });

      expect(requests.map((request) => request.throughIndex)).toStrictEqual([
        3, 2_147_483_647,
      ]);
    });

    it("waits well past the longest read measured, about 13 seconds", async () => {
      const limit = vi.spyOn(AbortSignal, "timeout");
      serveNoText();

      await getText({ slug: "aeneid" });

      expect(limit).toHaveBeenCalledWith(TEXT_TIME_LIMIT);
      expect(TEXT_TIME_LIMIT).toBeGreaterThanOrEqual(60_000);

      limit.mockRestore();
    });

    it("says the library did not answer", async () => {
      const log = vi.spyOn(console, "error").mockImplementation(() => {});
      graphqlMockServer.use(
        lexicoApi.query(TextReaderDocument, () => HttpResponse.error()),
      );

      await expect(getText({ slug: "aeneid" })).rejects.toThrow(
        "The library could not answer. Try again in a moment.",
      );

      log.mockRestore();
    });
  });

  describe(mergeLines, () => {
    it("appends a later page of lines and takes its page info", () => {
      const loaded = {
        edges: [{ node: { index: 0 } }],
        pageInfo: { endCursor: "a", hasNextPage: true },
      } as LineConnection;
      const next = {
        edges: [{ node: { index: 1 } }],
        pageInfo: { endCursor: "b", hasNextPage: false },
      } as LineConnection;

      expect(mergeLines(loaded, next)).toStrictEqual({
        edges: [{ node: { index: 0 } }, { node: { index: 1 } }],
        pageInfo: { endCursor: "b", hasNextPage: false },
      });
    });
  });
});
