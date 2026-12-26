# ReUI registry structure

ReUI is a shadcn-compatible registry with four entity types. **Examples and blocks are built FROM components** - reuse them, don't rebuild.

- **component** - one of the ReUI components with a real API (`data-grid`, `kanban`, `filters`, `date-selector`, `tree`, ...). Install directly (`@reui/data-grid`) or let it come in as a dependency of an example/block. Free. Read its API with `get_component(name)`.
- **example** - a free `c-*` single-pattern use-case of a component (`c-kanban-1`, `c-data-grid-3`). Install one and read it to copy real composition. Find a component's examples with `get_examples(name)`.
- **block** - a premium, full-page section that composes several components (a full dashboard or settings page). Pro or Ultimate license at install. Its surfaces, text and borders use your theme tokens; its category accents (chart series, tags, avatars) are fixed palette colors paired for light and dark.
- **icon** - Motion Icons in 4 styles (outline, solid, duotone, filled), static (`@reui/icons/default/<style>/<name>`), plus a hover-animated variant (`@reui/icons/animated/<style>/<name>`) only for icons that carry `installAnimated`. Ultimate license at install. See [icons.md](./icons.md).

## The @reui registry

ReUI items install through the shadcn CLI as `npx shadcn@latest add @reui/<name> --yes`, with `<name>` exactly as a ReUI tool returned it (`search`, a getter, `get_install_command`). The CLI reads the `@reui` registry from the project's `components.json`. Free items need only the plain string form:

```json
{ "registries": { "@reui": "https://reui.io/r/{style}/{name}.json" } }
```

Premium installs need the authenticated form + `REUI_LICENSE_KEY` in `.env.local` - see [cli.md](./cli.md). The MCP `get_project_context` tool returns the right config.

## ReUI items vs shadcn/ui components

- **ReUI items** (the components, `c-*` examples, blocks, Motion Icons) install as `@reui/<name>`.
- **shadcn/ui components** that ReUI builds on (`button`, `dialog`, `select`, `card`, ...) are not ReUI items. They install from shadcn by bare name: `npx shadcn@latest add button --yes`.
- **`badge` and `alert` exist in both registries.** `@reui/badge` and `@reui/alert` are ReUI's components (the extra variants in [components.md](./components.md)); bare `badge` and `alert` are shadcn's.
- **In an item's `registryDependencies`**, a `@reui/<name>` entry is a ReUI item and a bare name is a shadcn/ui item. `add` installs both for you.
- **Templates are not registry items.** Download one from its page on reui.io (https://reui.io/templates?ref=skill); no `shadcn add` command installs a template.

## Know your base: base, radix or ui-sdk

ReUI ships every item in three builds with mirrored names: `base` (Base UI), `radix` (Radix UI) and `ui-sdk` (UI SDK). The CLI installs the build matching your project automatically, but **you must write code against the right base's API**. Detect it from `components.json` -> `style`: the base is the name the style starts with (`base-nova` -> Base UI, `radix-nova` -> Radix UI, `ui-sdk-nova` -> UI SDK; never cut at the first `-`, which reads `ui`). The installed files and `c-*` examples are already in your base - read them and adapt on that base. See [components.md](./components.md) for the API deltas.

**UI SDK** writes like Base UI (`render`, `items`, `multiple`), except:

- Popups render in the top layer: no `*Portal` parts, no `TooltipProvider`. `side="start" | "end"`, never `inline-*`; no `nativeButton`.
- Menu items act in `onSelect` (pointer, Enter and Space; native event), never `onClick`.
- Input inside a combobox popup: `anchor={trigger}` on `ComboboxContent`, `autoFocus` on the input.
- A selected tab has `data-selected` (Base UI: `data-active`), an open popup's trigger `data-open` (Base UI: `data-popup-open`). Tabs activate on arrow focus (`activation="manual"` opts out).
- Toasts: `toast` from `@/components/ui/toast`, not `sonner`: no `icon` or `classNames`, and `action` takes `onAction`.
- `ResizablePanel` number sizes are percent; pixels are strings (`"280px"`).
- No `date-fns`: `Calendar` values are ISO date strings; `event-calendar` and `gantt` take `locale` as a BCP 47 string and formats as `Intl` options.
- `data-grid` keeps `@tanstack/react-table`; UI SDK owns drag and drop, virtualization, trees, carousel and dates: never add dnd-kit, TanStack Virtual, Headless Tree, react-day-picker or Embla.

**So the MCP's own `docsUrl` and `previewUrl` match your base**, send your `style` to the MCP: add `?style=<your components.json style>` to the ReUI MCP server URL (or set an `X-Reui-Style` header) in your MCP client config - set once, applies to every call. The MCP then resolves docs/preview links to YOUR library (`/docs/components/radix/...`, `/preview/radix/...` for a radix project) instead of the default base, and a `ui-sdk` project also gets the UI SDK API and dependencies; `get_project_context` echoes the style it sees. Install commands are unaffected. If the MCP returns `base` links for a `radix` or `ui-sdk` project, tell the user to add `?style=` to the server URL.

## Free vs premium

- **Free, no license key:** the ReUI components, all `c-*` examples, and this skill. The MCP is free too but still needs a free ReUI account (the agent signs in on first use); a license key is only for premium installs.
- **Premium, license required at install:** blocks (Pro or Ultimate) and Motion Icons (Ultimate). Set `REUI_LICENSE_KEY` (see [cli.md](./cli.md)).
- **Templates** are downloads, not installs: free ones need only a ReUI account, and each template's page on reui.io says what the others need.

## Component API index

The canonical index of every component's API docs is **https://reui.io/llms.txt** (returned as `componentsApiUrl` in MCP results). Prefer the inline `api` from `get_component`; use the index/docs as the fallback.
