# 🐺 Lexico

**A Latin–English dictionary, rebuilt.**

> ⚠️ **Work in progress.** The old application is being replaced one page at
> a time. The dictionary, library and reader answer from the
> [lexico-api](../lexico-api/README.md) GraphQL endpoint. Bookmarks, grammar, and accounts are gone until their replacements land.

Lexico is a static single-page application built with TanStack Start and
React 19, with no server of its own. It is the front end of a small suite: the dictionary's shape lives in
[lexico-db](../lexico-db/README.md), the data that
fills it is gathered by
[lexico-cli](../lexico-cli/README.md), and the interface is built
from [presentation](../../common/presentation/README.md).

The public host `lexico.organizzolini.net`, its DNS record and tunnel routes, come from [infrastructure/terraform/address](infrastructure/terraform/address/main.tf), which the one Terraform root in [infrastructure](../../../infrastructure/README.md) calls.

## Projects

| Project                                                | Role                                                                     |
| ------------------------------------------------------ | ------------------------------------------------------------------------ |
| 🐺 [lexico-web](README.md)                             | The single-page web application — routes and pages                       |
| 🎨 [presentation](../../common/presentation/README.md) | Shared React component library on shadcn/ui and Base UI primitives       |
| 📖 [lexico-db](../lexico-db/README.md)                 | TypeORM entities and migrations for the dictionary and literature schema |
| 🚰 [lexico-cli](../lexico-cli/README.md)               | CLI that scrapes and loads dictionary, literature, and etymology sources |

## Quick Start

```bash
pnpm install
nx run lexico-web:start     # http://localhost:7797
```

| Target                    | Does                                                                       |
| ------------------------- | -------------------------------------------------------------------------- |
| `start`                   | Vite dev server with hot reload, once the API is ready                     |
| `stop`                    | Free port 7797; `nx stop lexico-api` stops this and then the API           |
| `build`                   | Static single-page app, in `dist/client`                                   |
| `codegen`                 | Generate typed GraphQL operations and Zod schemas                          |
| `codegen-watch`           | Regenerate GraphQL artifacts as operations or schema change                |
| `preview`                 | Build, then serve the production build locally                             |
| `codometer-measure-build` | Measure the entry, route, and CSS bundles and gate the limit each declares |
| `vitest`                  | Tests — `:unit`, `:integration`, `:end-to-end`                             |
| `lint-code`               | All static analysis; `--configuration=write` to auto-fix                   |

## Structure

```text
src/
├── routes/              # File-based routing (TanStack Router)
│   ├── __root.tsx       # Root layout and sidebar
│   ├── index.tsx        # / (redirects to /dictionary)
│   ├── dictionary/route.tsx # /dictionary — every lemma, queried
│   ├── history/route.tsx
│   ├── library/route.tsx
│   ├── search/route.tsx # /search?query=… (redirects to its search in /dictionary)
│   └── texts/$slug.tsx  # /texts/$slug — reader page
├── routeTree.gen.ts     # Generated route tree, never edited
├── components/          # One component and its test per file
├── styles/              # Lexico's accent color over the shadcn tokens
├── client.tsx           # Client entry
└── router.tsx           # Router construction
```

Routes are defined by file structure: `src/routes/library/route.tsx` serves `/library`.

Every page calls the API from the browser, so the API's
`LEXICO_API_CORS_ORIGINS` must list the site's origin. Set `VITE_LEXICO_API_URL`
when building or starting the site to point it somewhere other than
`http://localhost:5003/graphql`; a build keeps the address it was given, and
fails on one that is not http or https. To serve a build, serve `dist/client` and
answer every unknown path with its `index.html`, as
[the nginx configuration](../../../infrastructure/docker/nginx/default.conf) does.

`nx run lexico-web:docker` builds that as an image, from
[infrastructure/docker-compose.yml](infrastructure/docker-compose.yml), with the
API at `https://lexico.organizzolini.net/graphql`; export `VITE_LEXICO_API_URL`
to build for another address. A release pushes the image and writes its tag into
[infrastructure/helm-values.yaml](infrastructure/helm-values.yaml); until then
the tag is empty and nothing is deployed.

GraphQL documents live in `src/graphql/operations/*.graphql` and are compiled
into `src/graphql/generated/` by GraphQL Code Generator, which emits operation
types and Zod validators. Tests answer GraphQL through a typed `graphql.link`
in `testing/`.

## The dictionary

`/dictionary` lists every lemma, as a table or as cards in a list or a grid, with the query strips of
`@codebase/presentation` to group, filter, sort, select and search. A table row is
one line, which opens into the sections its card shows. A search
shows in the Filter strip as each way it looks, joined by "or": today lemmas that
start with the text, translations that contain it, forms that are it, and any
text similar to it. Each can be changed or removed alone, and the history keeps
the text. Those ways, the default columns and the default sort all come from the
API's `attributes`. The link
holds the whole query (the grouping, the filter rules with the search among
them, the sorts, the selected parts, the layout, the page, and which headings
are open and on what page), so it can be shared, and Back undoes a change. The
default layout is left out. The route's loader reads only the API's
`attributes`, which the query bar lists as they are, each under its root with its
values beneath; a root may be picked for all of its attributes, and "no value"
finds the lemmas without one. The page reads what the link opens. Links elsewhere on the
site name a search as `/search?query=…`, which reads the attributes and
redirects here.

## The library

`/library` lists every text with the same query strips and results as the
dictionary. A text is the record: its author and its work are headings to group
by, and its title opens it in the reader. The API's `libraryAttributes` name
the defaults, which group the texts by author and then by work. The link holds
the whole query, as the dictionary's does. A link from before the query strips
names nothing the page knows, so it opens the default page. Link to a search
with `toLibrarySearch`, as the reader does for an author's name.

## Technology

- **React 19** with TanStack Router for file-based routing
- **TanStack Start** in SPA mode, which builds one HTML shell ahead
- **Tailwind CSS** with shadcn/ui components from
  [presentation](../../common/presentation/README.md)
- **Vite 7** for the build
- **TypeScript 5.9**, strict mode throughout

## Documentation

- [AGENTS.md](AGENTS.md) — architecture and development patterns
- [Codebase AGENTS.md](../../../AGENTS.md) — workspace conventions and Nx workflows
- [TanStack Start](https://tanstack.com/router/latest/docs/framework/react/start/overview)

## Develop

```bash
nx run lexico-web:start
```

## Test

```bash
nx run lexico-web:vitest
```

## 👔 Conformetry

This project was generated from the [tanstack-application](/configuration/conformetry-templates/tanstack-application) conformetry template.

## License

MIT — see [LICENSE](../../../LICENSE).
