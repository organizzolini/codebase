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
shares a React context, such as `recharts` or `@tanstack/react-query`. pnpm makes a second install when a peer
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
against a `QueryCatalog`; `toQueryInput` maps the state to the API's query input.
Its page strip takes the rows' `total` to show the last page and stop the next
button there. `DEFAULT_PAGE_SIZE` (50) is the page size when the state names none.
`QueryPager`, in `querying/query-pager/`, is the same pager for a caller's own
rows, and `COUNT_FORMAT` writes its counts. Past 100 pages its menu lists them in branches, and a menu search draws its first 200 matches: thousands of rows freeze a browser.

`querying/query-link/` keeps the query in the page's link, without a router:
`readQuery` reads it, dropping each invalid part, and `toQueryInput` sends what
it keeps. An `ANY` rule with no values is finished: a rule is unfinished only
when its operator is not in `VALUE_OPTIONAL_OPERATORS`
(`querying/query-link/components/query-language/`) and its values are blank.
That folder holds the query's types and operators, and `readLinkFiltering`, which
reads a whole query string's filter as an API takes it. An API that stores links
imports it from `@codebase/presentation/query-language`, so nothing it reaches
may import React, nor a type that does.
`useQuerySlices` gives `findUnknownSlug`, which checks it against the catalog,
and `toChosen`, which leaves out defaults, and its hooks take `value` and
`onChange`, which the page wires to its router.
A page with its own link format writes it with `useQueryCatalog`'s
`toStatedFacets` and `toFirstPage`, names its view with `useShownView`'s
`findMatchingView`, and reads roots as attributes with `expandGrouping` and
`expandSorting`, which stay utilities because a route's loader calls them.

`querying/query-results/` draws what the query finds, as one table or cards,
under headings read only once open. The page gives `QueryResults` its reads and
how a row is drawn, and `useResults` what it remembers and the total, on the
first drawing too if the client holds it. `HeadingItem`, one heading as a row or a
card, is exported for a page that reads its groups itself, as Caelundas does. Reads go through the TanStack Query
client around them, so a test or page needs a `QueryClientProvider`. A read's
answer may depend only on what an API is sent of the query, its metrics and the
path, which are its query key.

`ResultCards` draws every list of cards, in Caelundas too. A `list` stacks its
headings and lines its results up in rows; a `grid` packs either into as many
columns as fit. `useMasonry` packs it: every card stays in the document's order,
so Tab follows the sort, and is only pushed down below the cards above it in its
column, so an open heading moves nothing beside it. `useCardWidths` makes the gap
beside each card a handle that widens it by whole columns, and the cards after it
are packed around it. The widths are kept in the page's memory by path, never in
the link, so `ResultCards` draws handles only when it is given `widths`. A
card's columns are written to its `data-width`, not React state, so a drag draws
no card again. What follows the cards, such
as a pager, is `ResultCards`' children or its sibling, never a card. A phone is
too narrow for columns, so there `useSheetCatalog` leaves a catalog's `grid`
layout out and `usePhoneLayout` replaces a link to it with `list`.

`ResultsTable` draws every table, in Caelundas too. `useTableRow` places a row by
its depth: it sets `--query-indent`, which the cell that names the row takes as
its padding. It is a hook, as a component around every row would take the pages
past their component depth. With `hasPinnedHeadings` the table fills its parent, its
columns keep the `width` each is given, and an `isPinned` heading stays over its
rows. `useTableSticky` then clips each row where a heading covers it instead of
painting the heading over it, so a page may show through both.

With a `detail`, a table's row opens into a second row under it, by its caret at
the row's end or a press anywhere on it. `useResults` remembers which are open,
by heading and `rowKey`, through a re-sort or page turn, and `renderCells` is
told. A row whose `detail.render` gives `undefined` does not open. Cards ignore
`detail`, and without it a table has no end column.

A facet or page of rows with no answer yet draws `Skeleton`s in its shape, as
many as its page size and 12 at most, hidden from assistive technology; the
results are `aria-busy` and say Loading once. Only the total outlasts a page
turn, and a heading's pager keeps its place by holding the height of the page
left, with scroll anchoring off while a read is pending.

A heading draws the `properties` the API answers with, named and worded by the
catalog's `attributes`; one with no value is left out. `renderName` and
`renderProperties` replace the drawing of either, as text inside the heading's
button. `renderIcon` leads its name, and `renderLead`, asked only while it is open,
leads what it holds: in a table, as a row of its own. A metric's digits are grouped (`formatMeasure`), as the count's are; an
attribute's value, such as a year, is not (`formatValue`). `useShownColumns` takes away
the column of a property that a grouping facet fixes, as
`QueryPropertiesService.facetOf` finds it, so draw `renderCells` and `renderCard`
from the columns they are given. Only attributes that list properties, or are
listed as one, ever lose a column.

The catalog's `pageSizes` replace the pager's 25, 50 and 100; without 50 among
them, the first is the default, which `toQueryInput` asks for when given them,
and `QueryResults` reads and pages by.

**The catalog.** `QueryCatalog.attributes` are the roots, attributes and values
as the API returns them (`Attribute`). `sorts` are listed under a root named
Results. `toIcon` draws an attribute's icon in menus and facets, and
`isRanked: false` keeps relevance from ever being a sort. `menus`, `icons` and
`failedAttributes` apply wherever a menu or opener is drawn. `onLoadOptions` is
asked for a category with nothing beneath it.

**While the catalog is read.** Never hide the bar behind a skeleton: draw the
same page over `useCatalogQuery`, or, where a page reads more than its
attributes, `useLoadingCatalog`'s `toLoadingCatalog(catalog, query)`, given the
catalog of an empty answer. It names what the link picked by its slugs, so
each facet shows and can be changed, and sets `isLoading`: the menus say the rest
is loading, the search box holds its text, and `QueryResults` reads nothing and
draws skeletons. Keep the page mounted when the catalog lands, so that an open
menu and its search stay.

**The bar.** `QueryBar` draws the search box, then Settings, Layout, View, Select,
Group, Sort, Filter and Page. Give the page's results as its `children`. A phone,
or the display `compact` (which the bar lists under Settings and `toQueryInput`
never sends), draws `QuerySheet` in the strips' place; only the search box stays.
The buttons float at the bottom, and are drawn after the results with room beneath
them, so a page that gives the bar no `children` has to put it after its content.
Turning Compact on or off moves the focus to what took the control's
place. Pass `timeZone` for date inputs and `total` for the last page and the
sheet's closing button, which calls groups and rows alike "results". The sheet sets no
height: `Drawer` fits every bottom sheet to its content, so give none a height of its own.

A page adds to the bar rather than building its own: `date` (the days shown,
first in Filter), `settingsRows` (its own rows and facets of Settings), `locked`
facets and a `hint` in Group, `toHref` for the views' links, `hidden` strips, and
`ownStrips` after the last, whose place in a sheet its `entries` take. `STRIP_ICONS`
and `STRIP_MENUS` hold every strip's icon and menu search, the same on every site
and in the sheet; `icons={false}` draws no icon in either.

**And and or.** Each filter after the first says how it joins the one before
(`QueryFacetModel`'s `join`): "or" within an `either`, else "and", also after the
days. Every "or" applies before an "and", which nothing but the words says, so
draw the two alike: inline between facets, and on the line between a sheet's rows.

**A page's own link.** `useStatedQuery` leaves defaults and empty parts out of a
link, returns to the first page after a change, drops the sorts of hidden columns,
and keeps the display options a layout hides. The days shown are one rule of the
field `date`: `readDates` and `readRules` tell it from the others, and
`useDateRules` replaces it. `toKnownQuery` cuts a preset view down to the attributes there are,
and `findCountFailure` and `findOrderFailure` say what is wrong with a comparison.

**Required filters.** `isFilteringRequired` with `defaultFilter`; the page applies
`withRequiredFilters`, from `useQuerySlices`, before anything reads by the query,
so that all share one read key. A loader, where no hook runs, takes the missing
defaults from `listMissingRules`, and a menu that adds to the rules takes those the reader chose
from `listChosenRules`. A picked view with a rule on a required attribute sets it, and one
without leaves the reader's. The bar never removes the last rule meeting one:
route a new way of changing rules through `useAttributePicks`' `keepRequired`.

A range rule with `negated` holds everything not in `[start, end)`, records with
no value included: the API gets the range under a `not`. A bar given
`toHref` draws each view's row as a link to the query it sets, asked for as the menu opens, a plain click still
calling `onChange`.

**Grouping.** `facets` are one attribute or grouping step each, and only say how
results nest: the filter alone narrows them. A filter's field names an attribute
before a grouping step of the same slug. A root in Group stands for its groupable attributes: count a
grouping's depth by `expandFacets(attributes, facets)`, and a page that changes
one attribute itself writes out the root holding it first, with
`useAttributeIndex`'s `splitFacets`.
`defaultGroup`'s facets are drawn while the query has no grouping: a facet added
takes their place, and they alone are never written. `limits` caps what a query
holds.

**Selecting.** Select is an attribute strip like Group, Sort and Filter: the same
menu of columns, facets and sheet tab. It offers the `isSelectable` attributes and
values beneath their roots; a box picks what can be picked itself, else all it
holds. `metrics` are drawn as attributes, their slugs behind `METRIC_PREFIX`: each
with `children` a root, the rest under one named Metrics. They are written apart
as `selecting.metrics`, after every attribute. `requiresSelect` keeps one pick.
With nothing to offer, neither the strip nor its button is drawn.

**Options.** Layouts, displays and views (`QueryCatalogOption`) take a
`note`, searched `keywords`, `links`, `icon`, `disabled`, `children` and
`defaultOpen`; a `folder` only opens. Metrics take a `note`, `links`, `icon`,
`disabled` and one level of `children`, and are searched by name. A view's `query` is what picking it sets, and the strip says
Custom once filter, group, sort or another slice it sets differs.

**Date range.** The bar's `date` leads the filter strip with the days shown, a
`FilterDateRange`: back, the range button, forward, and Today while
`navigation.isToday` is not set. With a `picker`, the range button opens the date
picker, by day, week, month or year, none smaller than `smallest`; every pick
applies at once. The caller keeps the days, as `YYYY-MM-DD`, and writes them.
The footer button picks the current period of the mode shown (Today, This week,
This month, This year). The last three also hand `onApply` a `word` (`this-week`,
`this-month`, `this-year`), taken from the reader's own day rather than
`timeZone`, which a caller may keep in place of the days and turn back into them
with `toRelativeRange(word, new Date())`; `isRelativePeriod` and
`RELATIVE_PERIODS` check one read back.

**Your own strips.** `QueryBar` alone is exported, never its strips. A strip only one site
has is a `QueryStrip` or `QueryMenuTree` of its own, given as `ownStrips`. Group takes a `hint`, its
opener's tooltip, `locked` facets, and `canCollapse` and `canExpand`; Filter leads with `date`.
Settings takes `settingsRows`: `facets.before` and `facets.after`, and `items`, rows appended to
its opener's menu; only the catalog's picks reach the query. It
ticks the rows in `picked` and hands `onPick` every one a menu change toggles. A
strip of your own does the same by giving `QueryStrip` those three as `caller`.
The settings strip ticks its picks in its menu alone, with no facet of its own. Beside
a page's `items` the catalog's displays are a section named Display, so give `items` as sections too,
each a branch; without `items` they are plain rows. Keep to three columns: a branch in a section holds leaves.
With `isOpen` its menu, or the sheet at Settings, opens from outside until `onClose`,
as for a link that leads there; a row's `defaultOpen` then says which branch.

The layout, settings and view strips take `menus`, over `STRIP_MENUS`: a search `placeholder`,
`revealPicks` (open the branches leading to a pick), `noteBranches` (tell apart
matches sharing a name) and `pickOnEnter`. A `QueryMenuTree` also takes
`focusSearch` for its search box where nothing else focuses it, and `listClassName`
for its rows, which scroll by themselves unless what holds them does, as the sheet.

With `columns`, a `QueryMenuTree` draws an open branch's rows in a column beside it,
as the attribute menu does. At most one branch is open in each column: those
leading to the one pick at first, else one with `defaultOpen`, else the first with rows,
whatever `revealPicks` says. Until something is typed, Down goes from the search box into the
open row, where the arrows move between rows and columns; a search lists its matches
in one list, with the keys below. The Layout strip sets it when a layout has `children`,
in its opener's menu and its facet's, and the Settings strip when any of its rows does;
the sheet, one column wide, never does, and opens a branch's rows beneath it. A popover is as wide
as the columns open, up to three, which share its width where the window is narrower, so it never scrolls sideways.

Neighbors sharing a `header` (a `QueryMenuNode`'s or an option's) are listed under it, drawn by
`QueryMenuHeading` as in the attribute menu: text and no row, so the arrows pass over it and a
row's name leaves it out. A search matches it too, and lists its matches without it. Put rows
without one first, as any after would read as beneath the last.

A menu's search box is a combobox: Up and Down highlight a row while typing goes
on, skipping disabled rows. Enter picks a row that can be picked, a branch with
a box included, and opens any other branch. Right opens with the caret at the
end, and Left closes while nothing is typed; else they move the caret. Tab
enters the tree. `pickOnEnter` highlights the first match as it is typed.

**Menu rows** (`QueryMenuNode`) may hold an `input` (buttons, color, slider or `content` of the caller's), an
`icon`, `trailing` text, a `render` element (a router's link), `radio`,
`disabled`, `defaultOpen`, and may sit under several branches. A leaf with `onPress`
is an action: a press runs it, and it has no box, is never picked and counts toward
no branch. A `checkable`
branch picks itself, or with `"leaves"` every leaf beneath. A branch's
`picked/total` counts the leaves and picked-by-itself branches beneath, each value
once. A `QueryMenuLimit` is asked about every value a change would add at once.

**Facets** (`QueryFacetModel`) can be locked with a `lockedReason`, icon-only, or
a plain button with `onPress`. With `actions`, the name opens the facet's
`FacetActions`.

**Attribute menu.** `AttributeMenu` opens with every column showing, on `opensOn`,
else the first pick, else the first attribute offered. Its value inputs write only comparisons the
attribute's `operators` list (absent: between for numbers and days, is for
text), negatives by `negated`, either end of a between open. A number, text or
date that lists `ANY` also offers any value and no value, which take no input.
Give `renderRowEnd` a `RowActions` for the "⋮" of a picked row, which Tab reaches
from the active row. A row of several filters (typed and ticked, or two
steps' ranges) draws none; each facet keeps its own. A date filter is `BETWEEN` two `YYYY-MM-DD` days, which the
link keeps as it does two numbers, never one of each. Its columns are `tree`s
with one tab stop each. `ValuePanel` and `AttributeResults` assume no columns,
for a sheet to draw. A typed attribute's inputs are not drawn inside: the caller's
`renderValuePanel` draws a `ValuePanel`, with the time zone, so `QueryBar` and
whoever else holds the menu stay within a page's component-depth limit.

Callable depth is 3, so a function that calls helpers, such as `useFacetToggle`'s
`toggleFacet`, `useAttributePicks`' `toggleFilter`, `pickedSlugs` or `toPlaces`,
or `useAttributeIndex`'s `indexAttributes`, is called by a component directly, and
its helpers are leaves that loop rather than take callbacks, as a row's are.
`AttributeRow` tries each tick itself to say why a limit refuses it. Whoever draws
`FacetActions`, `FacetOperator` or `RowActions` calls `indexAttributes` once and
passes the index.

The menu's columns have a fixed width, so whatever stands beside a row's note
narrows it and makes it wrap. Only the box, the "⋮" and the arrow do, centered on
the row; the icon, the facts and `PickedCount` go on the name's line. Judge a change
to the row by the row heights with values picked, a number filter set and a "⋮" shown.

**Facet actions.** `useFacetEdits` gives what each action does (`moveFacet`,
`keepOnly`, `removeFacet`, `reverseFacet`, `joinWithOr`), which gives the query
itself where it can do nothing; `useOperatorChoices`' `listChoices` lists the
operators or grouping steps, drawn by `FacetOperator`, and `useFacetName`'s
`toFacetName` words a facet for strips, menus and sheets. `onOr(either, field)`
asks the caller to open `AttributeMenu` with that `either`, on that attribute; as
it closes, run `useFacetEdits`' `tidyFilters`, which makes an `either` of one part
plain.

**Query sheet.** `QuerySheet` is a phone's layout at every width; the caller measures
the screen and says `isPhone`. The bar floats and leaves room
where it is mounted, so mount it after the page's content. A phone's sheet covers the
page. A wider screen's pops up from the bar and leaves the page in use: a press in the
page, or Tab into it, closes it, and one on the bar turns it. Escape closes the
innermost thing first, and leaving an "or" runs `tidyFilters`. Editing an "or"
ends once no rule carries it, and a drawer keeps the Escapes of its page.
`AttributeState` works out what `AttributeMenu` and the sheet draw from, and
writes their ticks.

**The sheet's order.** `STRIP_ORDER` is the strips' order and the sheet reverses it,
in the bar and in the list alike (`useSheetRows`), so Filter and Sort come before the
rest. The buttons show an icon in place of the name, or the name with `icons={false}`.
A phone's share the width; Select and Page are listed alone there (`isListedOnly`),
behind an ellipsis that lists every strip, as the bar has
no room for more. A wider screen has a button for each strip, so neither an ellipsis
nor a way back to its list. An entry with `keepsPage` leaves the page in view and in use
beside it, with a Close button in its corner.

**A sheet's spacing.** A site's own sheet content matches the shared ones: rows
and controls 8 pixels apart (`gap-2`), and text with no border inset 10
(`pl-2.5`), in line with a button's icon. A native `<select>` draws its arrow
against the border, so hide it (`appearance-none`) and inset an icon instead.
Look at it beside another sheet, at 390 and 320 pixels wide.

**Values and ranges under the inputs.** A typed attribute that lists values of
its own (its children in the index) has them ticked under its inputs, headed
Values (`ValuePanel`, so the sheet too). Their ticks are the tree's: one `IS`
rule on the attribute, never read as `ANY` when all are ticked. A typed filter of
the same attribute stands beside it (`useAttributeIndex`'s
`isPickedRule` tells them apart): the inputs
never show or edit the one, nor the ticks the other, and any value is the
inputs', so a ticked filter's facet offers none. A catalog that wants no such list leaves the values out. A
`groupingSteps` item may carry `buckets`, which are ticked after the values. A
step's ticks are one `IS` rule whose `field` is the step's slug, apart from any
rule of the attribute. Bucket slugs repeat across steps, so find one through its
step, never in the index.

### Query Client

`querying/query-client/` is how a web application reads a GraphQL API:
`createApiReader({ name?, url })` makes `queryApi(document, variables, {
schema?, signal? })`, which throws an `ApiError` with `message`, `code` and
`status`; `name` is what a reader is told is unavailable.

A read whose `variables` hold `paths` with one opened path, `[]` for the top
level, waits a few milliseconds for others. Those alike in document, path depth
and every other variable go as one operation listing all their paths, up to 32
paths, 90 KB or 25,000 rows (the paths times the page's size, as the APIs count it),
and each gets the data with every root list cut to its own path's element. Each keeps
its own cancellation. When the API answers the operation with an error, a refusal or
an `INTERNAL_SERVER_ERROR`, each path is read once alone, so one outdated or
crashing heading fails alone; a network failure or a status of 500 or above fails
every read, for the caller to retry. Everything else goes at once, as its own request.

`createQueryClient` makes a TanStack Query client that keeps each read and sends a
network failure, a status of 500 or above, or an `INTERNAL_SERVER_ERROR` twice
more, never what the API refuses. `isPassingFailure(error)` is that rule, for code
that reads the API outside the query client. Make one per router, so that no two server
requests share a client.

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
