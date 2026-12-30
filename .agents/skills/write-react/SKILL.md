---
name: write-react
description: "React conventions: the conformetry generators for components, hooks, routes, and server functions, component section layout, Tailwind theme tokens, and TanStack Start routes and loaders. Use when writing or reviewing React components, hooks, or routes."
license: MIT
---

# Write React

All projects use **React 19** with the new JSX transform, so nothing imports
`React` itself. Import `ReactNode` as a type for return annotations.

## Scaffold, Then Fill In

Every shape below has a conformetry generator, and the generator's template is
also the standard the file is validated against. Generate rather than writing
the file by hand:

| Shape                 | Generator                                                                                                                                                                                    | Lands in                                                             |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| Component folder      | `nx g conformetry:react-component-folder --name=user-card --project=<project>` (add `--parent=<component>` to nest it in that component's `components/`)                                     | `src/components/user-card/`, or `.../<parent>/components/user-card/` |
| Component in a folder | `nx g conformetry:react-component-file --name=user-avatar --module=user-card --project=<project>`                                                                                            | `src/components/user-card/user-avatar.tsx`                           |
| Hook folder           | `nx g conformetry:react-hook-folder --name=use-user --parent=user-card --project=<project>` (the parent is the component or hook that uses it)                                               | `.../user-card/hooks/use-user/`                                      |
| Hook in a folder      | `nx g conformetry:react-hook-file --name=use-user-name --module=use-user --project=<project>`                                                                                                | `.../hooks/use-user/use-user-name.ts`                                |
| Types, constants      | `nx g conformetry:typescript-types-file --name=user-card --module=user-card --project=<project>` (also `typescript-constants-file`)                                                          | `src/components/user-card/user-card.types.ts`                        |
| Route                 | `nx g conformetry:tanstack-route --name=word.$id --path=/word/$id --project=<project>` (or `--directory=projects/.../src/routes/<segment> --routerRelativePrefix=../../` for a folder route) | `src/routes/word.$id.tsx` or `src/routes/<segment>/route.tsx`        |
| Server functions      | `nx g conformetry:tanstack-server-function --name=bookmarks --project=<project>`                                                                                                             | `src/modules/bookmarks/`                                             |
| Application           | `nx g conformetry:tanstack-application --name=<name> --directory=projects`                                                                                                                   | `projects/<name>/`                                                   |

A template is the standard its instances are validated against, bodies
included: every declaration, statement, and section comment it writes must
still be in the file afterwards, in order. Add to a generated file freely;
removing or renaming what the template wrote is what fails validation.

## File Shape

In a React application — a project tagged `framework:react` and
`type:application` — every file in `src/` is one kind, and ESLint fails a file
that holds anything else:

| File                                                  | Holds only                                                               |
| ----------------------------------------------------- | ------------------------------------------------------------------------ |
| `src/components/<name>/<name>.tsx`                    | Imports, one exported component, and its exported `<Name>Properties`     |
| `.../hooks/use-<name>/use-<name>.ts`                  | Imports, one exported hook, and its private functions                    |
| `src/routes/<route>.tsx` (or `<segment>/<route>.tsx`) | Imports, the exported `Route`, and the components it renders             |
| `*.types.ts`                                          | Types and interfaces                                                     |
| `*.constants.ts`                                      | `const` declarations, and the `Error` classes thrown beside them         |
| `*.utilities.ts`                                      | Functions [no hook can hold](#logic-goes-in-a-hook-not-a-utilities-file) |

`src/` holds `components/` and `routes/`, and every component and hook sits in
a folder of its own, with its `.types.ts` and `.constants.ts`, the way a NestJS service sits in its module. **A unit nests
under what uses it, never under a topic.** There is no `src/hooks/`: a hook sits
in the `hooks/` of the component or hook that uses it, and the structure rule
rejects both a top-level `hooks/` and a topic folder such as
`src/components/widgets/`. A part used by one component moves into a child
component folder under that component's `components/`, the way a module nests
child modules under `modules/`. A hook never owns components. Pass
`--parent=<name>` to a folder generator (the `parent` input under Nx) to nest
the new unit; a hook always needs one. The file generators add another component
or hook to a folder that exists at any depth, so a component can still be split
into parts. A hook that unrelated components or a route share sits with the
component that owns its subject, and the others import it from there. A part shared by several units belongs in the
nearest folder that all of them sit under. Code several components or hooks
share goes in the folder that owns it most naturally, under its own name, such
as `calendar-all-day.constants.ts` inside the `calendar-all-day/` folder of the component that owns it.
`constants/`, `types/`, `utilities/`, and `lib/` folders are not allowed, and
any other `.ts` file in `src/` — a barrel `index.ts`, a loose helper — fails as
a kind it is not. A folder's own constants or types file is optional: generate
it when the folder needs one.

Every component and hook folder, at any depth, is validated against its template
in every React application. The checker compares a component's root element, so
that is a `div` carrying only `className` and the kebab-case test id; give it
`contents` when it must add no box. A component cannot return a table row or
section: its parent renders `tr` and `td`, and the component draws what is
inside the cell. A folder holding only constants, types, or utilities matches no
template, so put those files in the hook or component that owns them. Folder breadth is gated by codometer: no folder
holds more than eight entries, unless the project declares its own higher
number, which may only descend. It gates depth too, at 12 folders, so count the
new path before planning to nest a component that has children of its own. When
it does not fit, leave the component beside its user.

The workspace's size and complexity limits — `max-lines`, `max-lines-per-function`,
`max-statements`, `max-depth`, `max-nested-callbacks`, three parameters, and a
complexity of eight as an error rather than a warning — hold for every file but
tests, and a project's own ESLint configuration may not relax them.

## Logic Goes in a Hook, Not a Utilities File

A hook is to a component what a service is to a controller: the place its logic
lives. **Do not write a new `*.utilities.ts` file, or add a function to one,
because the function is pure, shared, long, or easier to test alone.** A hook
covers each of those. Place a function by who calls it:

| Called by                                            | Put it                                                                                  |
| ---------------------------------------------------- | --------------------------------------------------------------------------------------- |
| One hook                                             | In that hook's file, under `// 🔏 Private Functions`                                    |
| One component                                        | In a hook in that component's `hooks/`                                                  |
| Several components or hooks                          | In one hook they all call, which returns it                                             |
| A callback, loop, or condition in any of these       | The same: call the hook at the top, and call the function it returned wherever you like |
| Code that runs where no hook can: see the list below | In `*.utilities.ts`                                                                     |

Only these callers cannot call a hook: a route's `loader`, `beforeLoad`, or
`validateSearch`; a server function; a value or class built when a module loads,
such as one in `*.constants.ts` or `*.schemas.ts`; a worker; and a function
that one of these calls. When both kinds of caller need a function, it stays a
utility and the hook imports it. A test is never the reason: `renderHook` calls
the hook.

Return a pure function by its name. It is one function for the life of the
page, so it needs no `useCallback` and never restarts an effect:

```typescript
// src/components/user-card/hooks/use-user-initials/use-user-initials.ts

// 🧩 Hook

/**
 * Gives the initials an avatar shows in place of a picture.
 */
export function useUserInitials(): UseUserInitialsResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { getInitials };
}

// 🔏 Private Functions

/**
 * The first letter of each name.
 */
function getInitials(user: Readonly<User>): string {
  return `${user.first.charAt(0)}${user.last.charAt(0)}`;
}
```

Before generating a utilities file, name the caller in the list above that needs
it, and write that caller in the file's first comment. If you cannot name one,
write a hook. The file sits in the folder of the component whose data it reads,
and the route imports it from there. Convert a call chain together, since a utility cannot call a hook.

> ⚠️ **Warning:** A hook that returns a function closing over its state or arguments must keep it stable with `useCallback`. A provider that lists that function in an effect's dependencies otherwise re-runs the effect on every render, and the render loop surfaces as integration tests timing out.
>
> ⚠️ **Warning:** A hook that marks a read as started, so it is sent once, must clear the mark when the read fails or its answer arrives for an earlier query. Otherwise going from query A to B and back to A waits forever. Test A → B → A, a late answer, and a failed read followed by Retry.

## Component Structure

A component lives in a kebab-case file and is a function declaration taking
`properties`. Mark its sections **in this order**, keeping a marker even when
its section is empty:

| Section       | Emoji | Contents                              |
| ------------- | ----- | ------------------------------------- |
| Type          | 🔖    | The `<Name>Properties` interface      |
| Component     | 🧩    | The component declaration             |
| Hooks         | 🪝    | `useState`, `useEffect`, custom hooks |
| Setup         | 🏗     | Computed values, memoized callbacks   |
| Handlers      | 💪    | Event handlers                        |
| Lifecycle     | ♻️    | `useEffect` and other effects         |
| Early Returns | 🏁    | Loading and error states              |
| Markup        | 🎨    | The JSX return                        |

```typescript
// src/components/user-card/user-card.tsx
import { useEffect, useState } from "react";

import type { ReactNode } from "react";

// 🔖 Type

/**
 * Properties for the UserCard component.
 */
export interface UserCardProperties {
  className?: string;
  userId: string;
}

// 🧩 Component

/**
 * Shows one user's name with a way to refresh it.
 */
export function UserCard(properties: Readonly<UserCardProperties>): ReactNode {
  const { className, userId } = properties;

  // 🪝 Hooks
  const [user, setUser] = useState<null | User>(null);

  useEffect(() => {
    void fetchUser(userId).then(setUser);
  }, [userId]);

  // 🏗 Setup
  const displayName = user?.name ?? "Unknown User";

  // 💪 Handlers
  const handleRefresh = (): void => {
    void fetchUser(userId).then(setUser);
  };

  // ♻️ Lifecycle

  // 🏁 Early Returns
  if (!user) return <Spinner />;

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="user-card"
    >
      <h2>{displayName}</h2>
      <Button onClick={handleRefresh}>Refresh</Button>
    </div>
  );
}
```

A component's root is a `<div>` that receives `className` and a
`data-testid` of its own kebab-case name, so a test can always find it.

A hook follows the same layout under a `// 🧩 Hook` marker, with 🪝 Hooks,
🏗 Setup, 💪 Handlers, ♻️ Lifecycle, and 🎁 Result inside it, and returns the
`<Name>Result` interface its `.types.ts` declares, with its parameters' type
beside it. Its name carries the `use-` prefix, so `use-user/use-user.ts`
exports `useUser`.

## components

All UI components come from the shared component library. **Never duplicate UI code.**

```typescript
// ✅ CORRECT
import { Button, Card, Input, Label, cn } from "@codebase/presentation";

// ❌ WRONG: Copying component code into lexico
```

Never modify files in `projects/common/presentation/src/components/ui/` (shadcn-generated). Compose custom components in `projects/common/presentation/src/components/` instead. When one is sized or styled wrongly, first look for an override of the primitive's own rule and remove it, rather than adding another.

## Styling with Tailwind CSS

### Utility-First CSS

```typescript
// ✅ CORRECT: Tailwind utility classes
<div className="flex items-center gap-4 p-4 bg-white rounded-lg shadow-md">

// ❌ AVOID: Inline styles
<div style={{ display: "flex", padding: "1rem" }}>
```

### Theme Tokens

Use CSS variables for themed colors to support dark mode:

```typescript
// ✅ CORRECT: Theme-aware classes
<button className="bg-primary text-primary-foreground hover:bg-primary/90">

// ❌ AVOID: Hardcoded colors (breaks dark mode)
<button className="bg-blue-600 text-white">
```

### Conditional Classes with `cn()`

```typescript
import { cn } from "@codebase/presentation";

<button
  className={cn(
    "rounded font-medium transition-colors",
    { "bg-primary text-primary-foreground": variant === "primary" },
    { "px-4 py-2": size === "md" },
    className,
  )}
>
```

### Negative Margins

Take a negative margin that cancels a container's padding from the container's own variable, with a fallback of zero, so the component also fits where that container is absent:

```typescript
// ✅ CORRECT: Edge to edge in a card, flush anywhere else
<Frame className="-mx-(--card-spacing,0px)">

// ❌ AVOID: Overflows, and scrolls sideways, outside a card
<Frame className="-mx-3">
```

## TanStack Start Routes

A web application is TanStack Start on Vite, with file-based TanStack Router from `src/routes/`, React 19 and Tailwind CSS 4, shared UI from `@codebase/presentation`, and Vitest with React Testing Library under jsdom. An application may build as a static single-page app with no server functions; its own `AGENTS.md` says so when it does.

Routes are files in `src/routes/`, named the way TanStack Router names them:
`index.tsx` serves `/`, `word.$id.tsx` serves `/word/$id`. A route file holds
its `Route` under a `// 🧭 Route` marker and the page it renders. Reusable
pieces belong in `src/components/`, stateful logic in the `hooks/` of the component that uses it, and
anything that runs on the server in `src/modules/`.

```typescript
// src/routes/word.$id.tsx
import { createFileRoute } from "@tanstack/react-router";

import { getWord } from "../modules/words/words.functions";

import type { ReactNode } from "react";

// 🧭 Route

/**
 * One dictionary entry.
 */
export const Route = createFileRoute("/word/$id")({
  component: WordIdPage,
  loader: ({ params: parameters }) => {
    return getWord({ data: { id: parameters.id } });
  },
});

// 🧩 Component

/**
 * Renders the entry the loader read.
 */
function WordIdPage(): ReactNode {
  // 🪝 Hooks
  const word = Route.useLoaderData();

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <section>
      <h1>{word.text}</h1>
    </section>
  );
}
```

The page is named after the route file — `word.$id` renders `WordIdPage` — and
is a `<section>` whose first heading is an `<h1>`, because the application's
root layout already owns the `<main>`.

There are no separate loader or action files. Reads are GET server functions
called from a route's `loader`. Writes are POST server functions called from a
component through `useServerFn`, followed by `router.invalidate()`. A server
function handler that grows past a few lines moves its logic to
`<feature>.utilities.ts` (generate it with `typescript-utilities-file`), outside
`createServerFn`, so the logic is unit tested without the Start runtime.

> ⚠️ **Warning:** A static single-page app hydrates the one page its build drew, at every path, so the browser's first render must match that page. Draw `<Outlet />` inside `ClientOnly` in `__root.tsx`, unless the build drew the same loading screen the route starts with. Otherwise a route that loads before hydration, such as one whose loader awaits nothing, is in the first render but not in that page, and React logs error 418 and draws everything again. After changing what a route waits for, build the site, serve it, and read the browser's console.

## State Management

| Scenario               | Pattern                 |
| ---------------------- | ----------------------- |
| Component-local state  | `useState`              |
| Server/fetched data    | TanStack Router loaders |
| Expensive computations | `useMemo`               |
| Stable callbacks       | `useCallback`           |

**Look in what the page has already loaded before adding a read.** A count or a
name is often in the loader's answer or a query's `page.total`; a second request
for it costs a round trip and can disagree with what is drawn.

**Pass `resetScroll: false` to a navigation that keeps the reader's place.** Every
web application's router has `scrollRestoration` on, so any `navigate` or `<Link>`
scrolls the page to its top, even one that only writes search parameters. Opening
a group, changing a look, and filling in a link stay put; a new page, period, or
filter starts at the top.

## Common Patterns

### Conditional Rendering

```typescript
// Short-circuit with &&
{isLoggedIn && <UserMenu />}

// Ternary for if-else
{isLoading ? <Spinner /> : <Content />}

// Nullish coalescing for defaults
{user?.name ?? "Guest"}
```

### List Rendering

```typescript
// ✅ CORRECT: Stable key from data ID
{users.map((user) => <UserCard key={user.id} user={user} />)}

// ❌ WRONG: Index as key (unstable on reorder/insert)
{users.map((user, index) => <UserCard key={index} user={user} />)}
```

> ⚠️ **Warning:** Never key a stateful part, such as a popover with a search box, by a label that changes while the user works. A multi-select button whose label reads "Select..." then "2 selected" remounts on each pick and loses its search text and focus. Give the model a stable `id` and key by it.

### Event Handlers

```typescript
// ✅ Arrow function for parameterized handlers
<button onClick={() => handleClick(user.id)}>Click</button>

// ❌ AVOID: bind() in render (new function every render)
<button onClick={handleClick.bind(null, user.id)}>Click</button>
```

## Try It in the Browser

Passing tests do not show how a page looks. Before calling a visible change done, run the app, use what changed, and capture it: see [Try It First](../create-pull-request/references/screenshots.md#try-it-first).

## Testing React Components

Component, hook, and route tests follow the [write-tests skill](../write-tests/SKILL.md); its [react.md](../write-tests/references/react.md) has the file names and `renderRoute`.
