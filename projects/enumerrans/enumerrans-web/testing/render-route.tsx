import { vi } from "vitest";

import { renderRoute } from "@codebase/testing/react";

import { getRouter } from "../src/router";

import { serveNumbersApi } from "./api/numbers-api";

import type { NumbersApi } from "./api/numbers-api";

// The real root renders a whole `<html>` document, which cannot mount inside
// the `<div>` a test renders into, so routes are rendered under a bare root.
vi.mock(import("../src/routes/__root"), async () => {
  const { createRootRoute } = await import("@tanstack/react-router");
  const { RootNotFound } =
    await import("../src/components/root-not-found/root-not-found");

  return {
    Route: createRootRoute({ notFoundComponent: () => <RootNotFound /> }),
  };
});

/** The rendered route's router and the API it reads. */
export interface RenderedRoute {
  api: NumbersApi;
  router: ReturnType<typeof getRouter>;
}

/**
 * Renders the application's router at a path through the shared route
 * renderer, against the fixture API.
 */
export async function renderNumbersRoute(
  path: string,
  prepare: (api: NumbersApi) => void = () => {},
): Promise<RenderedRoute> {
  const api = serveNumbersApi();

  prepare(api);
  const router = getRouter();

  await renderRoute(router, path);

  return { api, router };
}
