# 🎨 Components

**Shared React component library built on shadcn/ui and Base UI primitives.**

A collection of accessible, customizable UI components for the codebase, providing a consistent design system across applications. Built with Tailwind CSS, TypeScript, and shadcn/ui (New York style).

The interface half of the [Lexico](../lexico/lexico-web/README.md) suite:

| Project                                         | Role                                   |
| ----------------------------------------------- | -------------------------------------- |
| 🐺 [lexico-web](../lexico/lexico-web/README.md) | The static single-page web application |
| 🎨 [presentation](README.md)                    | This package — shared React components |
| 📖 [lexico-db](../lexico/lexico-db/README.md)   | TypeORM entities and migrations        |
| 🚰 [lexico-cli](../lexico/lexico-cli/README.md) | Dictionary and literature ingestion    |

## Features

- **50+ UI Components**: Buttons, cards, forms, dialogs, navigation, feedback, and more
- **Accessible**: WCAG 2.1 AA compliant, keyboard navigation, screen reader support
- **Themeable**: CSS variables for light/dark mode, customizable colors
- **Type-Safe**: Full TypeScript support with strict mode
- **Tree-Shakeable**: Only bundle components you actually use
- **Base UI Primitives**: Built on high-quality, unstyled component primitives

## Quick Start

### Installation

This package is already available in the codebase via workspace protocol. Import from consuming applications:

```tsx
// In projects/lexico/lexico-web/src/routes/example.tsx
import { Button, Card, Input } from "@codebase/presentation";
import "@codebase/presentation/styles/globals.css"; // Import once in root layout

function ExamplePage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Example Card</CardTitle>
      </CardHeader>
      <CardContent>
        <Input placeholder="Enter text..." />
        <Button>Submit</Button>
      </CardContent>
    </Card>
  );
}
```

### Import Styles

Add global CSS import to your root layout:

```tsx
// projects/lexico/lexico-web/src/routes/__root.tsx
import "@codebase/presentation/styles/globals.css";
```

## Component Categories

### Layout & Structure

- **Card**: Content containers with header, content, footer sections
- **Separator**: Divider lines for visual separation
- **Accordion**: Collapsible content sections
- **Tabs**: Tabbed navigation and content
- **Sidebar**: Navigation sidebar with collapsible sections
- **Resizable**: Resizable panel layouts

### Form Controls

- **Input**: Text input field
- **Textarea**: Multi-line text input
- **Select**: Dropdown selection menu
- **Checkbox**: Boolean selection control
- **Radio Group**: Single selection from multiple options
- **Switch**: Toggle control for binary states
- **Slider**: Range selection control
- **Label**: Form field labels with accessibility

### Buttons & Navigation

- **Button**: Primary action buttons with variants
- **Button Group**: Grouped button controls
- **Navigation Menu**: Multi-level navigation menus
- **Breadcrumb**: Hierarchical path display
- **Dropdown Menu**: Context menus with actions
- **Command**: Cmd+K style command palette

### Feedback & Status

- **Badge**: Status indicators and labels
- **Spinner**: Loading indicator
- **Skeleton**: Loading placeholder animation
- **Progress**: Progress bar indicator
- **Alert**: Informational messages
- **Toast (Sonner)**: Temporary notification messages

### Overlays & Dialogs

- **Dialog**: Modal dialogs
- **Sheet**: Slide-over panels
- **Drawer**: Mobile-friendly bottom sheets
- **Popover**: Floating content containers
- **Tooltip**: Hover hints and descriptions
- **Hover Card**: Rich hover previews

## Query bar

`QueryBar` edits a `QueryState` (grouping, filtering, sorting, selecting, display,
layout and pagination) against a `QueryCatalog`, and `toQueryInput` turns the state
into the API's query input. Its page strip shows the current page and, when given
the `total` of rows, the last page too, and bounds the next button by it. A query
with no pagination reads pages of `DEFAULT_PAGE_SIZE` rows (50). The page sizes offered
are the catalog's `pageSizes`, else 25, 50 and 100; without 50 among them the first is
the default, in the page strip and in the results' reads and heading pagers.

Menu searches read each option's label, note and hidden `keywords`; every word typed must
be in one of them. The search box keeps the focus while Up and Down highlight a row,
which Enter presses; Tab moves into the tree.

The catalog's `attributes` are the roots, attributes and values as every API
returns them (`Attribute`), each saying what it can do: `isFilterable`,
`isGroupable`, `isSortable`, `isSelectable` and the `operators` it takes.
`parents` places an attribute under its root and a value under its attribute.
A category's values may arrive later, asked for by `onLoadOptions`.

An attribute with `isFilteringRequired` requires its filter, which starts as its
`defaultFilter`. `useQuerySlices` gives
`withRequiredFilters(state, catalog, findOption)`, with `findOption` from
`useQueryCatalog`, which adds each missing default
ahead of the other rules, else returns `state` itself. A link that names a view
and no filter starts from the view's rules, since a query's own filter replaces
its view's. Call it on the query read from the link, before anything reads by it:
`useResults`, `QueryResults` and the bar. Where no hook runs,
`listMissingRules(rules, attributes)` gives the defaults alone, and
`listChosenRules(rules, attributes)` the rules without them.

A rule meets the requirement when it is on the attribute, is finished and names no
`either`, so it holds for every result; `negated` or not. While only one rule does, its
facet has no Remove and no Or…, and no edit, tick, clearing or
other facet's "Only" takes it away. Picking a view keeps these rules and replaces the
rest, and a view stays shown while the query differs from it only by them.

A filter rule is a `field`, an `operator` and `values`, `negated` for "is none of":
`IS` takes option slugs, or exact text on an attribute with no options, and `BETWEEN` a start and an end, both included, either
`""` when open. `toQueryInput` writes each finished rule as a `condition`: one with a
value, blank text being none, or an `ANY` rule, finished with none. `STARTS_WITH` and `CONTAINS` can be `negated`. A `negated`
`BETWEEN` keeps what is outside the range, records with no value included.

`ANY` matches any value but those in `values`, which are value slugs, never
attributes; with none it is still sent, and `negated` it is "no value". `ALL_OF` takes value slugs. `GREATER_THAN`, `AT_LEAST`, `LESS_THAN` and
`AT_MOST` take exactly one finite number. A link keeps all six, dropping a number
comparison that holds anything else.

Results match every rule, except that rules sharing an `either` name are
alternatives: a facet's Or… joins them, they are drawn together, and
`toQueryInput` sends them as one `or`.

A catalog whose `search` lists ways to look, each an attribute and an operator, gets
a search box above the strips. It writes one rule for each way, alternatives of each
other, 300 ms after typing stops, or on Enter. Typing on changes the text of those the
reader has left, and emptying the box removes them all; while the filter is full, the
text waits for room. Where an attribute takes `MATCHES`, `SIMILAR_TO` or `MEANS`, the
sort strip offers `relevance` while such a rule that is not `negated`, or two
alternatives, are finished, and shows it as the default, best first, until any sort
replaces it. That default is not sent: the API must order rows by
relevance when a query with such a condition names no sort facet at all. With any
facet, `count` included, relevance applies only if named.

The sort strip offers the attributes that sort, and any extra `sorts` the catalog
lists, under one root named Results, for orders the API takes that are not
attributes. Of each set in the catalog's `exclusiveSorts`, picking one replaces
another. The strip shows the catalog's `defaultSort` until a sort replaces it:
one exclusive with it, or any when no set holds it. The default can only be
reversed, and is never written while it stands.

The select strip offers the selectable attributes and values, in the same columns as
group, sort and filter, and the `metrics` when there are any: they are worked out
for each group, so `toQueryInput` leaves them out for the caller to send. The
settings strip is for how results are presented, and is not drawn when nothing is
offered.

A catalog may set `requiresSelect`, keeping the last pick.

A grouping is `facets`, one attribute or grouping step each, and narrows nothing:
the filter alone does. `defaultGroup` is drawn while the query has no grouping.

The view strip says "Custom" while the query matches no preset view. Custom is not in the menu;
picking the picked view again clears it.

Each opener draws an icon. `icons` replaces some, by strip (`null` draws none), and
`icons={false}` draws none at all.

The catalog's `limits` cap what the API takes. A pick that would pass one is
disabled, saying why.

Each strip is one joined shape: its opener, then a button per facet. A select,
group, sort or filter facet's name opens its actions.

### Attribute menu

`AttributeMenu`, in `querying/query-bar/components/attribute-menu/`, draws the
attributes as columns (roots, attributes and, for Select and Filter, values, or for
Filter number, text and date inputs), with search, and writes the `QueryState`. A name opens, a box
picks, and a dash is partly picked. A pill at the end of a row's name counts what is
picked beneath it. Values that share a `section` sit under its
heading, here and in the query sheet. Arrows move within and between columns, Enter
opens or picks, Space ticks and Escape calls `onClose`.

`FacetActions`, beside it in `facet-actions/`, is the menu of one facet of Group,
Sort, Filter or Select, and `RowActions` puts it at the end of a menu's picked
rows.

### Layout menu

Layouts that hold others (`children`) open in columns too: the branches, then the
layouts of the open one, starting from the layout in use. The arrows, Enter and the
search box work as they do in the attribute menu. Layouts sharing a `header` are listed
under it. Layouts that hold none are a plain
list, and a sheet lists every branch in one tree.

### Query sheet

`QuerySheet`, in `querying/query-bar/components/query-sheet/`, is what the bar
draws on a phone, and with the Compact query controls display. Its
buttons open a sheet, and a phone's ellipsis lists every strip. Select, Group, Sort and Filter
show what is picked, then every attribute under its root's heading, with values as chips.
The buttons float at the bottom of the page at every width. On a phone (`isPhone`) the
sheet covers the page; on a wider screen it pops up from the bar, which has a button for every strip and so no
ellipsis. The `date` range is
the first row of Filter, and `entries` draw the rest.

### Reading

The results read through the TanStack Query client around them, so a page needs a
`QueryClientProvider`, such as over `createQueryClient()`. Keys start with the
`noun`, then `"facets"` or `"rows"`. Each read is given a `signal`, aborted once
nothing waits for its answer.

An answer already in the client is drawn while the page renders, on a server too.
`useResults(noun, value)` then counts the total from the first drawing.

A catalog that lists no views draws no View strip.

## Query results

`QueryResults` draws what the query finds, as cards or one table, under headings
when it is grouped. A heading says its name, its properties, its metrics and its
count. An application may draw the name (`renderName`) or the properties
(`renderProperties`) its own way, such as with a search in bold: both are given the
heading and its level, 0 the outermost, and give only text, since a heading is a
button. It may also lead the name with a picture (`renderIcon`, given the heading and
its path) and say something before what an open heading holds (`renderLead`). Counts and metrics have their digits grouped, as in 21,102; an attribute's
value, such as the year 1999, never does. A heading's `note`, which the API may
answer with, is drawn only through `renderProperties`, as Meanderaw does.

## Adding Components

### Add from shadcn Registry

```bash
# Navigate to package directory
cd projects/common/presentation

# Add component
pnpx shadcn@latest add <component-name>

# Examples
pnpx shadcn@latest add dropdown-menu
pnpx shadcn@latest add command
pnpx shadcn@latest add sonner
```

### Export in Index

After adding a component, export it in [src/index.ts](src/index.ts):

```typescript
export * from "./components/ui/dropdown-menu";
```

### Create Custom Components

For project-specific components, create in `src/components/` (not `ui/`):

```tsx
// src/components/word-card.tsx
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export interface WordCardProps {
  word: string;
  definition: string;
}

export function WordCard({ word, definition }: WordCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{word}</CardTitle>
      </CardHeader>
      <CardContent>
        <p>{definition}</p>
      </CardContent>
    </Card>
  );
}
```

**⚠️ Important**: Never modify files in `src/components/ui/` directly - they are managed by shadcn CLI and will be overwritten on updates.

## Theming

### CSS Variables

Customize colors by editing [src/styles/globals.css](src/styles/globals.css):

```css
:root {
  --background: 0 0% 100%;
  --foreground: 0 0% 3.9%;
  --primary: 0 0% 9%;
  --primary-foreground: 0 0% 98%;
  /* ... more colors */
}

[data-theme="dark"] {
  --background: 0 0% 3.9%;
  --foreground: 0 0% 98%;
  /* ... dark mode colors */
}
```

### Using Theme Colors

```tsx
<div className="bg-background text-foreground">
  <button className="bg-primary text-primary-foreground hover:bg-primary/90">
    Button
  </button>
</div>
```

### Dark Mode

Set `data-theme` attribute on root element:

```tsx
document.documentElement.setAttribute("data-theme", "dark");
```

Or use next-themes for automatic theme switching:

```tsx
import { ThemeProvider } from "next-themes";

<ThemeProvider
  attribute="data-theme"
  defaultTheme="system"
>
  {children}
</ThemeProvider>;
```

## Development

### Build Library

```bash
nx run components:build
```

### Type Checking

```bash
nx run components:typecheck
```

### Type Coverage

```bash
nx run components:type-coverage
# Target: 99.84%
```

### Bundle Size Analysis

```bash
nx run presentation:codometer-measure-build
# Limit: 512 KB gzipped, warning at 384 KB
```

The 512 KB limit is a ratchet against the measured size, not a design target — the Vite library build bundles React and Base UI into the output rather than externalizing them, even though React is a `peerDependency`. See `codometer.config.ts` for the full note.

## Usage Examples

### Button Variants

```tsx
<Button variant="default">Default</Button>
<Button variant="secondary">Secondary</Button>
<Button variant="destructive">Delete</Button>
<Button variant="ghost">Ghost</Button>
<Button variant="link">Link</Button>

<Button size="sm">Small</Button>
<Button size="default">Default</Button>
<Button size="lg">Large</Button>
```

### Form with Validation

```tsx
import { Input, Label, Button } from "@codebase/presentation";

function LoginForm() {
  return (
    <form>
      <div>
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          placeholder="you@example.com"
        />
      </div>
      <div>
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          type="password"
        />
      </div>
      <Button type="submit">Sign In</Button>
    </form>
  );
}
```

### Dialog

```tsx
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Button,
} from "@codebase/presentation";

function ConfirmDialog() {
  return (
    <Dialog>
      <DialogTrigger render={<Button />}>Open Dialog</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Are you sure?</DialogTitle>
        </DialogHeader>
        <p>This action cannot be undone.</p>
        <Button>Confirm</Button>
      </DialogContent>
    </Dialog>
  );
}
```

### Dropdown Menu

```tsx
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Button,
} from "@codebase/presentation";

function UserMenu() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="ghost" />}>
        Menu
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem>Profile</DropdownMenuItem>
        <DropdownMenuItem>Settings</DropdownMenuItem>
        <DropdownMenuItem>Sign Out</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
```

## Configuration

### shadcn Config ([components.json](components.json))

```json
{
  "style": "new-york",
  "tailwind": {
    "baseColor": "gray",
    "cssVariables": true
  },
  "iconLibrary": "lucide"
}
```

### Tailwind Config ([tailwind.config.cjs](configuration/tailwind.config.cjs))

The config holds the theme and plugins, not a list of files. Tailwind finds an application's own classes itself, and `@source` in [globals.css](src/styles/globals.css) adds this package's source, without its tests, fixtures and examples. An application leaves out a shared component it never draws with `@source not` in its own stylesheet, as Lexico's [application.css](../../lexico/lexico-web/src/styles/application.css) does.

## Accessibility

All components follow WCAG 2.1 Level AA standards:

- ✅ Keyboard navigation (Tab, Enter, Space, Arrow keys)
- ✅ Focus management (visible focus indicators)
- ✅ ARIA attributes (screen reader announcements)
- ✅ Color contrast (4.5:1 for text, 3:1 for UI)

Built on Base UI primitives which handle complex accessibility patterns automatically:

- Focus trapping in dialogs
- Roving focus in menus
- Screen reader announcements
- Keyboard shortcuts

## Troubleshooting

### Styles Not Applied

Import global CSS in your root layout:

```tsx
import "@codebase/presentation/styles/globals.css";
```

### Import Errors

Verify TypeScript path mapping in `configuration/tsconfig.json`:

```json
{
  "compilerOptions": {
    "paths": {
      "@codebase/presentation": ["../components/src/index.ts"]
    }
  }
}
```

### Dark Mode Not Working

Set `data-theme` attribute on `<html>` or use ThemeProvider.

## Documentation

For detailed architecture, component patterns, and development workflows:

- **[AGENTS.md](AGENTS.md)**: Complete architectural documentation
- **[Main AGENTS.md](../../AGENTS.md)**: Codebase architecture and Nx workflows
- **[lexico-web](../lexico/lexico-web/README.md)**: The application these components build

External resources:

- [shadcn/ui Documentation](https://ui.shadcn.com/docs): Component reference and CLI
- [Base UI Documentation](https://base-ui.com/react/overview/quick-start): Primitive APIs
- [Tailwind CSS Documentation](https://tailwindcss.com/docs): Utility classes

## License

See [LICENSE](../../LICENSE) for licensing information.
