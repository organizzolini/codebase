import { renderHook } from "@testing-library/react";
import { HttpResponse } from "msw";
import * as z from "zod/mini";

import { serveGraphqlApi } from "@codebase/interface/testing";

import { useNumbersReads } from "../../src/components/numbers-page/hooks/use-numbers-reads/use-numbers-reads";
import { NumbersDocument } from "../../src/graphql/generated/operations";

import { enumerransApi } from "./enumerrans-api";

import type { UseNumbersReadsResult } from "../../src/components/numbers-page/hooks/use-numbers-reads/use-numbers-reads.types";

/** The hook\'s read of a page. */
type ReadRows = UseNumbersReadsResult["readRows"];

const { readRows } = renderHook(() => useNumbersReads()).result.current;

/** The API's query for a page, as the API receives it. */
export async function readApiQuery(
  views: Parameters<ReadRows>[0],
  query: Parameters<ReadRows>[1]["query"],
  path: string[],
): Promise<Parameters<ReadRows>[1]["query"] & { path?: string[] }> {
  let sent: unknown;
  serveGraphqlApi(
    enumerransApi.query(NumbersDocument, ({ variables }) => {
      sent = variables.query;

      return HttpResponse.json({
        data: {
          numbers: { numbers: null, pageInfo: { page: 1, size: 50, total: 0 } },
        },
      });
    }),
  );
  await readRows(views, { path, query });

  return z
    .custom<Parameters<ReadRows>[1]["query"] & { path?: string[] }>()
    .parse(sent);
}
