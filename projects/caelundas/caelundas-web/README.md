## Develop

```bash
nx run caelundas-web:start
```

The app holds no data of its own: every event, attribute, filter collection,
calendar window and skyfield star comes from the `caelundas-api` GraphQL
API, which reads the Caelundas Postgres. Bring those up first, then the app:

```bash
# 1. Start the local Postgres (docker compose) and create the schema
nx run caelundas-db:migration:run

# 2. Fill it with events and the skyfield, as caelundas-cli's README describes
nx run caelundas-cli:download-ephemeris
cp projects/caelundas/caelundas-cli/.env.default projects/caelundas/caelundas-cli/.env
nx run caelundas-cli:start

# 3. Serve the API on port 6173, then the app
cp projects/caelundas/caelundas-api/.env.default projects/caelundas/caelundas-api/.env
nx run caelundas-api:start
```

The dev and preview servers listen on port 8967, which integration's
`project-ports` synchronization module derives from the project name, as for
every `*-api` and `*-web` project, and `nx run caelundas-web:stop` frees it.

The API's address is the `VITE_CAELUNDAS_API_URL` variable, read when the app
is built or served, `http://localhost:6173/graphql` when unset. Point it at
another API before a build:

```bash
VITE_CAELUNDAS_API_URL=https://api.example.test/graphql nx run caelundas-web:build
```

The browser calls the API directly, so the API must allow this app's origin.

## Generate the API client

`src/graphql/generated/` is committed output of GraphQL Code Generator, from
the documents in `src/graphql/operations/` and the committed schema
`caelundas-api/src/schema.gql`. Neither generating nor building
needs the API running. After changing the API's resolvers or types, regenerate
the schema with `nx run caelundas-api:graphql-schema:write`.

The metrics the Charts and Totals measure are not listed here: their names,
icons, notes, units and defaults are loaded from the API's `metrics`
query when the page opens, and each metric is written by its unit.

```bash
nx run caelundas-web:codegen          # Regenerate from the API's schema
nx run caelundas-web:codegen:check    # Fail when a committed file is stale
nx run caelundas-web:codegen-watch    # Regenerate on change
```

## Test

```bash
nx run caelundas-web:vitest
```

## Image

```bash
IMAGE_TAG=local nx run caelundas-web:docker:build   # loads the image into the local Docker
nx run caelundas-web:docker:push                  # tags it with package.json version, skips a tag the registry has
```

The image is `ghcr.io/organizzolini/caelundas-web:<IMAGE_TAG>` for `linux/amd64`, built from the workspace root with the [application/web.Dockerfile](../../../infrastructure/docker/application/web.Dockerfile), through this project's own [docker-compose.yml](infrastructure/docker-compose.yml), which the shared `docker` target in `nx.json` runs. Its Helm values live beside it in [helm-values.yaml](infrastructure/helm-values.yaml), layered over the shared chart's base values. It serves the single-page app, built with its shell rendered ahead of time, from `dist/client` with `nginxinc/nginx-unprivileged` on port 8080 as UID 101, using the nginx server block shared under `infrastructure/docker/nginx/`. Client-side routes fall back to `index.html`, which is never cached, and hashed files under `/assets/` are cached as immutable. The API address is baked in at build time from `VITE_CAELUNDAS_API_URL`, default `https://caelundas.organizzolini.net/graphql`; set it in the environment to build against another API. Set `IMAGE_CA_BUNDLE` to a PEM file to trust a TLS-inspecting proxy during the build.

Size: 92.3 MB (92,269,231 bytes), on `nginxinc/nginx-unprivileged:1.30.6-alpine3.24`.

The public host `caelundas.organizzolini.net`, its DNS record and tunnel routes, come from [infrastructure/terraform/address](infrastructure/terraform/address/main.tf), which the one Terraform root in [infrastructure](../../../infrastructure/README.md) calls.

## Link parameters

The page link holds the query and the layout. One key drives each query strip:
`layout`, `display`, `filtering`, `grouping`, `sorting`, `selecting` (columns and
attributes, apart from metrics) and `pagination` (a page, and a size of 100, 250, 500 or 1000).
The API sorts, selects and pages. The link is read strictly: an unknown key or a
value that does not parse shows an error screen with "Open the calendar" and
reads no events. Old links are not translated. An attribute is
named by its key: a field (`sign`) or one of its values (`sign-aries`). An attribute, column or metric the API
does not know shows its refusal.

`filtering` is `{"rules":[…]}`, each rule `{"field","operator","values"}`, and
`"negated":true` where it excludes. Events must match every rule, save that rules
sharing an `"either"` name need only one of them. A link with no rule on `body`
is given one on the Sun, Moon and planets, once the page has read the attributes. The fields are an attribute or
its root (`ALL_OF`, `ANY`, `IS`), `weekday` (`ANY` or `IS`, `weekday-0` to
`weekday-6`), `text` (`CONTAINS`, one value), `hour` (`ANY`, `IS` or a comparison),
`duration` (`ALL_OF`, `ANY` or `IS` of its units, or a comparison of minutes) and
`date` (`BETWEEN`). The comparisons are `AT_LEAST`, `AT_MOST`, `BETWEEN`,
`GREATER_THAN` and `LESS_THAN`; `BETWEEN` takes two values, one end of a number's
left `""` where open, and each other one value. At most one
rule is the date rule, never an alternative, and it alone names the days shown; with none, the layout
opens on today. Its `values` are two days, or one word, `this-week`, `this-month`
or `this-year`, which always means the current one by your own clock and time
zone (weeks start on Sunday). The date picker's This week, This month and This year
write the word where the layout draws that whole period, else two days, as an arrow
or any other pick does. A rule with empty `values` is unfinished and not sent. A link
with a value that fails these shows the error screen, as does a filter of more than
45 rules and values, or a `grouping` facet naming an attribute another facet does.
`grouping` is `{"facets":["sign","body"]}`: one field or time step a facet, which
only says how events nest; `filtering` alone narrows them. `sorting` is
`{"facets":[{"field","order"}]}`, and `selecting` is `{"attributes":[],"metrics":[]}`.

`notifications=open` opens the Settings menu at Notifications.

## Exporting events

Settings, then Export events, opens a column of formats, each saving every event
of the days and filters shown: ICS, for a calendar app, CSV or JSON. The download
is always one ZIP, to be opened first, of numbered files that hold up to 1,000
events each and open or import on their own.
It is a copy of the events at that moment, not a subscription, and nothing about
it is stored on the server.

## Skyfield link parameters

The backdrop reads these from the page link; a value that does not parse shows
the error screen. The toolbar's Settings menu sets those the layout
draws by, reading the link and writing it back as a control moves, and
removes a key set back to its default. Its Default skyfield row removes them all
but `skyfield.debug`. Colors are text of three or six hexadecimal digits,
with or without the `#`. Write the `#` as `%23`, for example `skyfield.top=%23102040`:
the router reads an all-digit value such as `123456` or `1e5` as a number,
which cannot be told from the color it was meant to be, so a number is refused.

- `skyfield=off` removes the backdrop.
- `skyfield.projection` names the map the sky is drawn as, `stereographic` by
  default. The Layout menu lists all nine beside
  Skyfield, and the Settings menu under Skyfield, then Projection:

  | Header    | Menu                        | Link                   | Also known as                | Family      | Shows                                |
  | --------- | --------------------------- | ---------------------- | ---------------------------- | ----------- | ------------------------------------ |
  | Circle    | Conformal azimuthal         | `stereographic`        | Stereographic                | polar       | shapes kept true                     |
  | Circle    | Equidistant azimuthal       | `azimuthalEquidistant` | Azimuthal equidistant        | polar       | distances from the pole true         |
  | Circle    | Equiareal azimuthal         | `lambertEqualArea`     | Lambert azimuthal equal-area | polar       | areas kept true                      |
  | Circle    | Orthographic azimuthal      | `orthographic`         | Orthographic                 | polar       | half the sky, a globe                |
  | Circle    | Gnomonic azimuthal          | `gnomonic`             | Gnomonic                     | polar       | half the sky, great circles straight |
  | Rectangle | Equidistant cylindrical     | `equirectangular`      | Equirectangular              | cylindrical | an even grid                         |
  | Rectangle | Conformal cylindrical       | `mercator`             | Mercator                     | cylindrical | shapes kept true                     |
  | Oval      | Equiareal pseudocylindrical | `mollweide`            | Mollweide                    | ellipse     | areas kept true, straight parallels  |
  | Oval      | Equiareal pseudoazimuthal   | `hammer`               | Hammer                       | ellipse     | areas kept true, curved parallels    |

  Each is named by what it keeps true, or for the orthographic and gnomonic by where it
  is seen from, then by its class: azimuthal onto a plane,
  cylindrical onto a cylinder, and pseudo- for one whose meridians curve. The header
  is the outline of its whole map, and a search finds each by its other name too.
  Picking one of another family removes `skyfield.altBottom`, which means
  something else there.

- `skyfield.pole`, `north` by default or `south`, is the pole a polar map opens on and
  keeps up. In the Skyfield layout a drag, scroll or step draws the map about whatever point
  is then in the middle, either pole included. Behind a layout it is the ecliptic's own, and
  changes only the equidistant and equiareal azimuthal maps.
- `skyfield.standardParallel`, from 0 to 80 and 0 by default, is how far from
  its middle line, the ecliptic behind a layout, `equirectangular` keeps shapes true. A higher
  one draws a map taller for its width: narrower in the Skyfield layout, while behind a
  layout it still covers the window.
- Behind a layout the sky follows the link's filter, as the Skyfield layout does: its
  bodies, signs, aspects and eclipses, on the first day of the date rule, or of the
  layout's period without one. Every map keeps to the ecliptic and opens on the Sun, or on
  the first body kept when the filter leaves the Sun out, then drifts along it:

  | Menu                                | Behind a layout                                               |
  | ----------------------------------- | ------------------------------------------------------------- |
  | Conformal azimuthal                 | a close-up of the ecliptic, 30 degrees tall                   |
  | Equidistant and Equiareal azimuthal | a zodiac wheel turning in place, the Sun starting at its foot |
  | Orthographic azimuthal              | a globe spinning on the ecliptic's axis                       |
  | Gnomonic azimuthal                  | a view 75 degrees tall, gliding along the ecliptic            |
  | Both cylindrical                    | the ecliptic across the middle, the sky scrolling past        |
  | Both ellipses (Oval)                | the whole sky, its stars streaming from one edge to the other |

- `skyfield.lon` turns the sky about its pole, or along the ecliptic behind a layout, -74
  (New York's longitude) by default, which leaves the backdrop on its opening point.
- `skyfield.vFov` sets how much sky is shown, 90 by default, which draws each backdrop at
  the size above; half of it draws the sky twice as close.
  `skyfield.altBottom`, 0 by default, sets what is in the middle of the Skyfield layout
  alone. On a polar map it is 45 less than the altitude there, counted from the celestial
  equator up to `skyfield.pole`: 45 is that pole, -135 the other, and up to 225 goes on past
  the first and down to the other again. On a cylindrical map it is the declination, from
  -90 to 90, and an ellipse has none.
- `skyfield.pixelsPerSecond` sets the drift speed in on-screen pixels per second,
  3 by default.
- `skyfield.maxMag` sets the faintest magnitude drawn, and `skyfield.starScale`
  multiplies the dot size.
- `skyfield.top` and `skyfield.bottom` set the colors at the top and bottom of the
  background, `04060f` and `0d1533` by default.
- `skyfield.constellations` draws constellation figures beneath the stars: a
  comma-separated list of full names, lower case with spaces or hyphens as
  underscores, such as `ursa_major` or `canis_major`, and the words `all` and
  `zodiac` (the twelve zodiac constellations), combined as in
  `skyfield.constellations=zodiac,ursa_major`. Absent, it draws the zodiac's; `all`
  draws all 88, and `none`,
  or an empty value (`skyfield.constellations=`), draws none. A name it does not know
  is left out, with one console warning.
- `skyfield.lineColor`, `skyfield.lineOpacity` and `skyfield.lineWidth` stroke the figures:
  a color like `skyfield.top`'s, `ffffff` by default; an opacity from 0 to 1,
  `0.24` by default; and a width in on-screen pixels from 0 to 10, `0.8` by
  default. A number out of range is clamped, and a value that does not parse
  falls back to the default with one console warning.
- `skyfield.lines=false` hides the constellation lines, drawn by default, and
  the link writes `false` when they are hidden. `skyfield.boundaries=false` does
  the same for the IAU constellation borders, drawn beneath the stars.
  `skyfield.boundaryColor`, `skyfield.boundaryOpacity` and `skyfield.boundaryWidth`
  stroke them like the figures' keys, `ffffff`, `0.24` and `0.8` by default.
- The ecliptic, the Sun's yearly path and the line the zodiac lies along, is
  drawn as a dashed path beneath the stars; `skyfield.ecliptic=false` hides it.
  `skyfield.eclipticColor`, `skyfield.eclipticOpacity` and `skyfield.eclipticWidth` stroke it
  like the figures' keys, `ffffff`, `0.12` and `1` by default.
- Filtering by Sign Portion draws each decan or half the filter names in every sign
  shown: its glyph (its emoji under Emojis) and the ticks of its kind.
- In the Skyfield layout the nine named Pleiades stars are tinted and outlined.
  Those fainter than `skyfield.maxMag` are not drawn, nor any with `skyfield.stars=false`;
  hovering any star shows its card, unless `skyfield.starCards=false`.
- `skyfield.focus` names what the Skyfield layout's view centers on:
  `body:mars`, `sign:leo`, `constellation:ursa_major`, `star:32349` (a Hipparcos
  number), `aspect:trine:mars:venus` or a compound pattern such as
  `aspect:grand_trine:jupiter:mars:venus`, `eclipse:solar` or `eclipse:lunar`,
  `division:beltane` (`division:spring` is the Vernal Equinox),
  `season:spring`, `apsis:perihelion` or `apsis:aphelion`, and `sky:whole`. A
  value that names none of these is ignored. A change to `skyfield.altBottom`
  or `skyfield.lon` releases it, keeping the view.
- Changing to the Skyfield layout focuses `sky:whole`, and changing to another
  goes back to the default drift, dropping the focus: both clear
  `skyfield.altBottom`, `skyfield.lon` and `skyfield.vFov`. The view glides between the two, unless
  the reader prefers reduced motion. A link opened in either draws as written.
- `skyfield.debug=true` draws the backdrop's zoomed-out tuning view for the conformal
  azimuthal map, and changes
  nothing for the other maps, which already show how they fit the window.

## Stars and constellations

The API builds the skyfield from its `stars`, `constellations` and
`constellation_edges` tables, which `caelundas-cli`'s `skyfield` command fills,
and this app draws on a canvas the coordinates its `skyfield` query returns.
The list of all 88 constellations in the Settings menu is a constant in
`skyfield.constants.ts`.

The stars are the [HYG star database](https://github.com/astronexus/HYG-Database)
v4.1, stored from pole to pole to magnitude 6.5, plus any
fainter star a figure joins. HYG is licensed
[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) and the stored
catalog is a derived work, so it carries the same license and credit to David
Nash and the HYG contributors. The constellations, their figures and their borders come from
[d3-celestial](https://github.com/ofrohn/d3-celestial), BSD-3-Clause, Olaf
Frohn, after the IAU's constellation charts.

## 👔 Conformetry

This project was generated from the [tanstack-application](/configuration/conformetry-templates/tanstack-application) conformetry template.
