import { getResponse, http, HttpResponse, RequestHandler } from "msw";
import { graphql } from "msw/graphql";
import { z } from "zod";

import { serveGraphqlApi } from "@codebase/interface/testing";

import { DEFAULT_CAELUNDAS_API_URL } from "../../src/components/calendar-frame/events-api.constants";

/** The caelundas API's GraphQL endpoint, answered by typed test handlers. */
export const caelundasApi = graphql.link(DEFAULT_CAELUNDAS_API_URL);

/**
 * Serves handlers as the API does: one operation a request, or a list, each answered in its place.
 */
export function serveCaelundasApi(
  ...handlers: Parameters<typeof serveGraphqlApi>
): void {
  serveGraphqlApi(
    http.post(DEFAULT_CAELUNDAS_API_URL, async ({ request }) => {
      const { data: operations } = z
        .array(z.unknown())
        .safeParse(await request.clone().json());

      if (!operations) return;

      const answers = await Promise.all(
        operations.map(async (operation): Promise<unknown> => {
          const response = await getResponse(
            handlers.filter((handler) => handler instanceof RequestHandler),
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
