import { getResponse, http, HttpResponse } from "msw";
import { graphql } from "msw/graphql";

import { serveGraphqlApi } from "@codebase/interface/testing";

import { DEFAULT_CAELUNDAS_API_URL } from "../../src/components/calendar-frame/events-api.constants";

import type { RequestHandler } from "msw";

/** The caelundas API's GraphQL endpoint, answered by typed test handlers. */
export const caelundasApi = graphql.link(DEFAULT_CAELUNDAS_API_URL);

/**
 * Serves handlers as the API does: one operation a request, or a list, each answered in its place.
 */
export function serveCaelundasApi(
  ...handlers: readonly RequestHandler[]
): void {
  serveGraphqlApi(
    http.post(DEFAULT_CAELUNDAS_API_URL, async ({ request }) => {
      const body: unknown = await request.clone().json();

      if (!Array.isArray(body)) return;

      const answers = await Promise.all(
        body.map(async (operation: unknown): Promise<unknown> => {
          const response = await getResponse(
            [...handlers],
            new Request(request.url, {
              body: JSON.stringify(operation),
              headers: request.headers,
              method: "POST",
            }),
          );

          return response?.json();
        }),
      );

      return HttpResponse.json(answers);
    }),
    ...handlers,
  );
}
