# React Tests

Use Vitest and React Testing Library, beside the file under test. A web application's `vitest.config.ts` extends `@codebase/configuration/vitest-react.config`, which lists the shared jsdom setup.

| File                      | Test                                | Shape                                                   |
| ------------------------- | ----------------------------------- | ------------------------------------------------------- |
| `user-card/user-card.tsx` | `user-card/user-card.unit.test.tsx` | `describe(UserCard, …)`, rendering with `render`        |
| `use-user/use-user.ts`    | `use-user/use-user.unit.test.ts`    | `describe(useUser, …)`, rendering with `renderHook`     |
| `word.$id.tsx`            | `word.$id.integration.test.tsx`     | `describe("word.$id", …)`, rendering with `renderRoute` |

`renderRoute` comes from `@codebase/testing/react` and takes the application's
router, as in `renderRoute(getRouter(), "/word/1")`: it loads the real route
tree in a memory history without the root's document shell, so the route's
loader, head, and page all run. That is why a route test is an integration test. The
distinct suffix is also what keeps a route's files from fitting the component
template when conformance is checked.

```typescript
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { UserCard } from "./user-card";

describe(UserCard, () => {
  it("applies its class name", () => {
    const { container } = render(<UserCard className="card" userId="1" />);

    expect(container.firstElementChild?.className).toBe("card");
  });
});
```

A test of what `__root.tsx` draws before the browser takes over goes beside the router, in `src/router.integration.test.ts`: beside `__root.tsx`, it makes `conformetry-validate` check the root against the page template. Draw the router with `renderToString` at several paths and expect one `<body>`; titles may differ.

A web application's unit tests share a module registry per worker, so one that uses `vi.mock` or `vi.doMock` also calls `vi.resetModules()` in a `vi.hoisted`. Read the [shared registry rules](../../../../projects/common/testing/AGENTS.md#shared-module-registry) before writing one.

## Browser APIs

`matchMediaStandIn`, from `@codebase/testing/react`, stands in for `window.matchMedia`, which jsdom lacks.

The GraphQL mock server for a client test is in `@codebase/interface/testing`. Each web application answers GraphQL through one typed link in `testing/` (`graphql.link(<API URL constant>)` from `msw/graphql`), and a test calls `api.query(XDocument, resolver)` with the document from `generated/operations`, so variables and data are typed without casts. Importing that entry registers the server, which the shared setup starts and, after each test, resets: msw settles a request a few ticks after `fetch`, so the reset waits until no request is pending before it drops the handlers, or a request a test leaves in flight answers with the next test's. Do not scope handlers with msw's `server.boundary`: React's scheduler is one long-lived loop that keeps the async context of the test that started it, so a later test's effects meet the earlier test's handlers. Wait for the rendered result of a request before asserting on what it recorded.

## Waiting for Something to Be Replaced

New data can replace an element that still matches the query. A test that finds it too early holds a detached element, and a click there does nothing. A settled request is not enough, since React draws the answer afterwards. Keep the old element and wait for it to leave before finding the new one:

```typescript
await waitFor(() => {
  expect(oldRow.isConnected).toBe(false);
});
```

## Waiting for Something to Close

A tooltip, popover, or dialog stays in the page for some frames after it closes, longer on the CI runner. Wait for it to go, never for a fixed time, which passes locally and fails in CI:

```typescript
await waitFor(() => {
  expect(screen.queryByRole("tooltip")).toBeNull();
});
```

A fixed pause suits only the opposite claim, that something stays open, since there is no change to wait for.

## Stand-Ins That Hide Bugs

Stand in for what jsdom lacks, such as an element's measured size, never for what the component is responsible for. A helper that hands a chart its size directly passes even when the real container never reaches the chart. Render the real parent, give jsdom the measurement, and check that the test fails with the fix removed.

A test and the development server both resolve packages differently from a production build. After changing a dependency, a bundler setting, or a component shared across packages, build the application, serve the build, and look at the page.
