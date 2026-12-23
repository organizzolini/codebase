# Lexico Components: Shared React Component Library

## Quick Start

**Type**: Shared UI component library (shadcn/ui `base-nova` + Base UI + ReUI)

**Purpose**: Single source of UI primitives and shared components for the codebase

### Add a shadcn Component

```bash
cd projects/common/presentation
pnpx shadcn@latest add <component-name>
```

Then export it in [src/index.ts](src/index.ts).

ReUI components come from the `@reui` registry declared in
[components.json](components.json): `pnpx shadcn@latest add @reui/<name>`. They
land in `src/components/reui/`. The style is `base-nova`, so everything is Base UI:
render a different element with the `render` property (and `nativeButton={false}` when
a button renders as a link), never Radix's `asChild`. reui.io rate-limits (HTTP
429), so add them a few at a time.

**Anything that depends on shadcn's `calendar`** (`date-selector`, `event-calendar`,
`gantt`…) fails with `ERR_PNPM_CATALOG_VERSION_MISMATCH`: that item asks for
`react-day-picker@latest`, and the workspace's `catalogMode: strict` rejects an
explicit specifier for a catalog package. Install it with the mode relaxed for that
one command, then undo what it rewrote:

```bash
pnpm_config_catalog_mode=prefer pnpm dlx shadcn@latest add @reui/<name> --overwrite --yes
```

Afterwards restore the `react-day-picker` entry in `pnpm-workspace.yaml`
(`^10.0.1`, deleted by the run), put `"react-day-picker": "catalog:"` back in
`package.json` (it writes a literal version), and run `pnpm install`. Check
`git diff pnpm-workspace.yaml package.json` for any other catalog package it rewrote
the same way (`recharts` was pinned to the registry's `3.8.0`).

After every `shadcn add`, re-apply the typecheck exclusion — the CLI strips the
header from each file it rewrites:

```bash
for f in $(find src/components/{examples,reui,ui} src/hooks src/lib -name '*.ts' -o -name '*.tsx'); do
  head -1 "$f" | grep -q '@ts-nocheck' || { printf '// @ts-nocheck\n' | cat - "$f" > "$f.tmp" && mv "$f.tmp" "$f"; }
done
```

## One Copy of a Context Library

An application and this package must resolve the same install of any library that
shares a React context, such as `recharts`. pnpm makes a second install when a peer
dependency resolves to different versions, so a container from this package and a
chart from the application never meet: production draws nothing and logs no
error, while Vite's development server merges the copies and works. Compare
`readlink -f node_modules/<library>` in both projects, and pin the peer under
`overrides` in `pnpm-workspace.yaml` (`recharts>react-is`). Declaring the peer in
`package.json` does not last, since the dependency lint removes a package no source
file imports.

## Choosing Components with ReUI

Two MCP servers are declared in the root [.mcp.json](../../.mcp.json): `shadcn`
(browse and install from `components.json`, pinned to this project with `--cwd`) and
`reui` (`https://mcp.reui.io`, ranked search and real component APIs). Sign in once with
`/mcp` → `reui` → "Sign in with ReUI"; the free account has a daily request allowance
that resets at UTC midnight (an exhausted allowance still answers, with a notice).

The rules live in the vendored [reui skill](../../.agents/skills/reui/SKILL.md), which
loads for any UI work here: the plan-first loop (find, install, read the API, adapt,
check), which component owns which job (`data-grid`, `filters`, `kanban`, `Dialog`),
color, spacing, and motion rules, and the `weakMatch` and `locked` handling. Read it
instead of guessing, and call the MCP's `get_agent_skill` if the folder is missing.

This project is `base-nova`, so use only the `/base/` variant of a ReUI item.
`@reui/<name>` is a registry namespace installed through the shadcn CLI, never
`pnpm add @reui/…`.

The skill comes from `https://mcp.reui.io/api/skills/download` and is recorded in
`skills-lock.json` as `local`, so `skills update` skips it. The weekly
`upgrade-dependencies` workflow refreshes it with the `installation` project's
`update-reui-skill` command; run `pnpm exec nx run installation:start:update-reui-skill`
to refresh it sooner. Never edit the folder by hand.

## Architecture Overview

### Component Ownership Model

- **`src/components/ui/`**: **Never modify** (shadcn-generated)
- **`src/components/reui/`**: **Never modify** (ReUI-generated)
- **`src/components/examples/`**: **Never modify** (ReUI demo blocks)
- **`src/hooks/`**, **`src/lib/`**: Vendored with the components (`cn()`, ReUI hooks)

**Rule**: `src/components`, `src/hooks`, `src/lib`, and `src/styles/globals.css` are
vendored. Every check skips them: typecheck through the `// @ts-nocheck` header, and
type-coverage, ESLint, oxlint, oxfmt, prettier, stylelint, knip, codometer,
callidescope, dependency-cruiser, and spell-check through their ignore lists. Keep
them identical to upstream; compose them from code outside those directories.

### Query Bar

`QueryBar` (in `src/components/querying/`, written by hand) edits a `QueryState`
against a `QueryCatalog`; `toQueryInput` maps the state to the API's query input,
less `selecting`, whose API shape is the caller's.
Its `PageStrip` takes the rows' `total` to show the last page and stop the next
button there. `DEFAULT_PAGE_SIZE` (50) is the page size when the state names none.
`QueryPager`, in `querying/query-pager/`, is the same pager for a caller's own
rows, and `COUNT_FORMAT` writes its counts.

The catalog's `pageSizes` replace the pager's 25, 50 and 100; without 50 among
them, the first is the default, which `toQueryInput` asks for when given them.

A range rule with `outside` holds everything not in `[start, end)`, records with
no value included: the API gets the range under a `not`. A `ViewStrip` given
`toHref` draws each view's row as a link to the query it sets, a plain click
still calling `onChange`.

The state's `selecting` is one ordered list of slugs from the catalog's
`selects` tree; absent means the caller's default, empty nothing. Moves and
removals act on that list, unless the catalog's `selectRun` keeps picks within
runs, or `requiresSelect` keeps the last one. `describeSelect` draws a pick the
tree lacks.

**Grouping.** `grouping.levels` is a list of levels, each listing the slugs of
the `groups` tree it groups by. A group's `levelPrefix` leads its filters'
slugs where bare ones repeat, which also names a filter not yet loaded. A tick
joins the level holding its group, preferring the facet picked from, else adds
a level after it (last, from the opener); a group's box stands for the group.
A level is one group, its facet's menu that group's filters, and emptied it
widens to the group; `wholeTreeLevels` gives each facet the whole tree and drops
an emptied level. `describeLevel` draws a level's facet, else its groups name
it, and `defaultGroup` draws as one facet, replaced by any pick, while the
query names no grouping. `limits` caps the levels and the filters a menu adds.

**Catalog options** take a `note`, searched `keywords`, `links`, `icon`, `disabled`, `defaultOpen`,
a `title` (a sort or select facet's tooltip), `picksLeaves` (a branch whose
box picks every leaf beneath) and `category` (a branch, open at
first, gathering the options that share its name, with an `icon` and `note`).
A field's `minimum`, `maximum` and `step` bound its typed range. A group's
`placeholder` words its filters' search; a `folder` group has no box, and one
with `filters: []` is a leaf. A group's filters
nest through `children`, one filter allowed under several parents; a parent can
be picked unless `folder`. A group's own `children` are groups listed after its
filters. A view's `query` is what picking it sets, and the strip
says Custom once filter, group, sort or another slice it sets differs.

**Your own strips.** An application composes the exported strips, `QueryStrip`
or `QueryMenuTree` instead of `QueryBar`. Every strip takes `facets.before` and
`facets.after`; the layout, display and filter strips take `items`, rows
appended to their opener's menu; only the catalog's picks reach the query. The
display and filter strips tick the rows in `picked` and hand `onPick` every one
a menu change toggles. The group strip takes a `hint`, its opener's tooltip.
Lazy filter loading is then yours to wire.

Every strip takes `menus`: a search `placeholder`, `revealPicks` (open the
branches leading to a pick), `noteBranches` (tell apart matches sharing a name)
and `pickOnEnter`. The sort and select strips take `bulkFacets`, which gives
their facet menus the ellipsis; the group strip `canCollapse` and `canExpand`.

The group and sort strips read their ellipsis menus through `relations`, so a
bulk pick keeps a level's filters and a standing default sort. A `QueryMenuTree`
takes a search `placeholder`, and `focusSearch` for that box where nothing else focuses it.

A menu's search box is a combobox: Up and Down highlight a row while typing goes
on, skipping disabled rows. Enter picks a row that can be picked, a branch with
a box included, and opens any other branch. Right opens with the caret at the
end, and Left closes while nothing is typed; else they move the caret. Tab
enters the tree. `pickOnEnter` highlights the first match as it is typed.

**Menu rows** (`QueryMenuNode`) may hold an `input` (buttons, color or slider), an
`icon`, `trailing` text, a `render` element (a router's link), `radio`,
`disabled`, `defaultOpen`, and may sit under several branches. A `checkable`
branch picks itself, or with `"leaves"` every leaf beneath, its box disabled
until a lazy one loads, or while a cap rules its pick out. A tree given a `verb` adds an ellipsis menu (by
descendants, children or leaves) to branches that are not `plain`; the strips
keep it off the Range branch and off a group or kind holding leaves alone. A `QueryMenuLimit` is asked
about every value a change would add at once.

**Facets** (`QueryFacetModel`) can be locked with a `lockedReason`, `pinned`
(drawn while the strip is folded), icon-only, or a plain button with `onPress`.

### Theming Strategy

- Tailwind CSS + CSS variables
- Light/dark mode via `data-theme`
- Tokens in [src/styles/globals.css](src/styles/globals.css)

See the [write-react skill](../../.agents/skills/write-react/SKILL.md) for theming patterns.

## Usage in Apps

```tsx
import { Button, Card, Input } from "@codebase/presentation";
```

Never duplicate UI code in apps. Always import from this package.

## Development

### Add Custom Components

```bash
cd projects/common/presentation/src/components
touch word-card.tsx
```

### Export Components

```ts
// src/index.ts
export * from "./components/word-card";
```

## Troubleshooting

- **shadcn updates overwriting `ui/` files** — never edit `src/components/ui/` directly; compose those primitives in `src/components/` instead, so `pnpx shadcn@latest add <component>` stays safe to re-run.
- **Theme tokens not updating** — CSS variables in [src/styles/globals.css](src/styles/globals.css) must be bare HSL values (`--primary: 0 0% 9%`), not `hsl(...)` wrapped. Clear `node_modules/.vite` and restart the dev server after changing them.

## Key Files

- [src/components/ui/](src/components/ui/): shadcn-generated components
- [src/components/](src/components/): custom components
- [src/hooks/](src/hooks/): shared hooks
- [src/lib/utils.ts](src/lib/utils.ts): `cn()` utility
- [src/styles/globals.css](src/styles/globals.css): theme tokens
- [components.json](components.json): shadcn configuration
