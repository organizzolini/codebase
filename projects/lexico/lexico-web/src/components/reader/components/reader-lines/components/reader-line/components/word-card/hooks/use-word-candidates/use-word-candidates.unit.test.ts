import { renderHook } from "@testing-library/react";
import { HttpResponse } from "msw";
import { describe, expect, it } from "vitest";

import { graphqlMockServer } from "@codebase/interface/testing";

import { lexicoApi } from "../../../../../../../../../../../testing/lexico-api";
import { WordCandidatesDocument } from "../../../../../../../../../../graphql/generated/operations";

import { useWordCandidates } from "./use-word-candidates";

import type { WordCandidatesQueryVariables } from "../../../../../../../../../../graphql/generated/operations";

const { getWordCandidates } = renderHook(() => useWordCandidates()).result
  .current;

describe(useWordCandidates, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useWordCandidates());

    expect(result.current).toStrictEqual({
      getWordCandidates: expect.any(Function) as unknown,
    });
  });

  describe("word-card", () => {
    describe(getWordCandidates, () => {
      it("asks for the readings of one token", async () => {
        const requests: WordCandidatesQueryVariables[] = [];
        graphqlMockServer.use(
          lexicoApi.query(WordCandidatesDocument, ({ variables }) => {
            requests.push(variables);

            return HttpResponse.json({ data: { wordCandidates: [] } });
          }),
        );

        await expect(getWordCandidates("token-1")).resolves.toStrictEqual([]);
        expect(requests).toStrictEqual([{ tokenId: "token-1" }]);
      });

      it("abandons the read when the reader leaves", async () => {
        const gone = AbortSignal.abort();

        await expect(getWordCandidates("token-1", gone)).rejects.toBe(
          gone.reason,
        );
      });
    });
  });
});
