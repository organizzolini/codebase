import { environmentManager, QueryClient } from "@tanstack/react-query";
import { print } from "graphql";
import * as z from "zod/mini";

import {
  ApiError,
  dataSchema,
  KEPT_READ_MILLISECONDS,
  MAXIMUM_RETRIES,
  responseSchema,
} from "./query-client.constants";

import type { QueryApi } from "./query-client.types";

// 🌎 Public Functions

/** Makes the request function for the GraphQL API at `url`. */
export function createApiReader({ url }: Readonly<{ url: string }>): QueryApi {
  return async (document, variables, read = {}) => {
    const { schema, signal } = read;
    const response = await fetch(url, {
      body: JSON.stringify({ query: print(document), variables }),
      headers: { "content-type": "application/json" },
      method: "POST",
      ...(signal && { signal }),
    });
    const { data, errors } = await readEnvelope(response);

    if (errors?.[0] !== undefined) {
      const [{ extensions, message }] = errors;

      throw new ApiError(message, extensions?.code, response.status);
    }

    if (!dataSchema.safeParse(data).success) {
      throw new ApiError(
        "The API answered without data.",
        undefined,
        response.status,
      );
    }

    return z.parse(schema ?? z.custom<never>(), data);
  };
}

/** Makes the client that keeps each read, shares those in flight and retries what may pass. */
export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // A server's client goes with its request, so no timer should hold it.
        gcTime: environmentManager.isServer()
          ? Number.POSITIVE_INFINITY
          : KEPT_READ_MILLISECONDS,
        // A browser calling itself offline still sends, so the read fails and shows.
        networkMode: "always",
        refetchOnReconnect: false,
        refetchOnWindowFocus: false,
        retry: isRetried,
        staleTime: Number.POSITIVE_INFINITY,
      },
    },
  });
}

/** Whether reading again may work: a network failure or a server error, never a refusal. */
export function isPassingFailure(error: unknown): boolean {
  if (!(error instanceof ApiError)) return error instanceof TypeError;

  // Apollo answers a resolver's crash with status 200 and this code.
  return (error.status ?? 0) >= 500 || error.code === "INTERNAL_SERVER_ERROR";
}

// 🔏 Private Functions

/** Whether to send again: a failure that may pass, up to the limit. */
function isRetried(failureCount: number, error: Error): boolean {
  return failureCount < MAXIMUM_RETRIES && isPassingFailure(error);
}

/** A response's envelope, empty for JSON of another shape. */
async function readEnvelope(
  response: Response,
): Promise<z.infer<typeof responseSchema>> {
  try {
    const body: unknown = await response.json();

    return responseSchema.safeParse(body).data ?? {};
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error;

    throw new ApiError(
      `The API answered ${response.status} with a body that is not JSON.`,
      undefined,
      response.status,
    );
  }
}
