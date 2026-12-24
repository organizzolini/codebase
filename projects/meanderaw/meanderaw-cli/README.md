## Start

```bash
nx run persistence:postgres:up
nx run meanderaw-cli:start
```

Meanderaw follows the workspace's shared Postgres convention, from
[`@codebase/persistence`](../../common/persistence/README.md): the `meanderaw_development`
database holds a `meanderaw` schema, both owned by the `meanderaw_username` role. The local
Postgres container creates all three the first time its volume starts empty; on a volume that
predates that, the [infrastructure README](../../../infrastructure/README.md)
describes how to add them without discarding what the volume holds.

The `meanders` table is built by a migration, never by synchronizing. Each command applies
the pending migrations as it starts; to run or write one by hand:

```bash
nx run meanderaw-db:migration:run        # Build or update the meanders table
nx run meanderaw-db:migration:generate   # After editing the Meander entity, write the next migration
```

The connection is the `MEANDERAW_POSTGRES_HOST`, `MEANDERAW_POSTGRES_PORT`,
`MEANDERAW_POSTGRES_USERNAME`, `MEANDERAW_POSTGRES_PASSWORD`, `MEANDERAW_POSTGRES_DATABASE`, and
`MEANDERAW_POSTGRES_SCHEMA` variables, set in this project's `.env` (copied from
`.env.default`) and defaulting to the local container's `meanderaw_username` role, its
`meanderaw_development` database, and its `meanderaw` schema. The `MEANDERAW_` prefix keeps
them apart from the unprefixed `POSTGRES_*` variables the workspace root's `.env` sets as the
container's admin login, which Nx also loads into every task and which meanderaw never reads.

## 🖌️ One Command

Meanderaw draws with one command, `draw`, and it is the default — so `nx run meanderaw-cli:start` runs it.
Both of its modes write the Postgres database `MEANDERAW_POSTGRES_DATABASE` names, and which one runs is
decided by whether a Code was named:

| Invocation                                                                   | What it does                                                                                                                                                |
| ---------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `nx run meanderaw-cli:start`                                                 | Regenerates every meander the application can draw, as rows in that database — clearing the rows already there first, so it runs against the database as-is |
| `nx run meanderaw-cli:start --args="--rows <n> --columns <n> --code <code>"` | That one, as a single row in the same database, with its tags and pattern links                                                                             |

The three flags of the single-drawing mode go together: `--code` is what
selects that mode over the draw run, and it is refused without both `--rows` and
`--columns`, since passing none of the three is how the draw run is asked for.

A single drawing is one transaction: the row and its tags, or nothing. A Code already stored keeps
its row and number; only its links are written again. It rewrites every meander's pattern links, as
`patterns` does, so at full size it takes minutes.

`patterns` (`--args="patterns"`) draws nothing: it rewrites the named patterns' links and their
saved views from the tags already stored, in one transaction, so a changed definition needs no redraw.
`PATTERN_DEFINITIONS` in `@codebase/meanderaw-db` holds each pattern once, as a list of tags a meander
must or must not hold. Running it twice changes no row, but it
still marks the tables changed, so the next refresh copies them to DuckLake again.

**There is nothing else to pass.** `--type`, `--modifier` and the parameters it carried
(`--strands`, `--branches`, `--direction`, `--flip`, `--offset`), `--sub-family`,
`--repeat-count`, and `--output-directory` are all retired with the procedural
generation they named a drawing in. A meander is addressed by its lattice address — its
Code, its rows, and its columns — and by nothing else.

## Test

```bash
nx run meanderaw-cli:vitest
```

## 🗂️ Output

A draw writes only to Postgres; it commits nothing and writes no file.

**Every row is reproducible from its own Code.** No drawing is stored: the generic
renderer draws a meander from its `code`, `rows`, and `columns`, so a row holds the Code
and what was measured off it.

A full draw is one transaction on one connection:

1. Delete every meander, tag link and characteristic row, and the count tables' marker.
2. Bring `tags` up to date, then write the meanders and their links a batch at a time.
3. Drop the value tags nothing holds, then write the pattern links and views.
4. After the commit, `VACUUM ANALYZE` the written tables.

Until the commit everyone else reads the old rows, and any failure leaves them as they
were. Worker threads (`DRAW_WORKERS`) only spell and measure, at most two batches each
ahead of the writer, so memory does not grow with the corpus. `DRAW_EDGE_BUDGET` chooses
fewer than the default 24 edges.

### What a row holds

A `meanders` row has one column per fact about the row itself. What was measured off it
lives in two further tables, a catalog of characteristics and a bridge to the meanders that
hold them.

| Column         | Type    | Holds                                                                                        |
| -------------- | ------- | -------------------------------------------------------------------------------------------- |
| `id`           | uuid    | A uuidv7 the database assigns on insert, so ids sort by when their rows were written         |
| `code`         | text    | The formatted Code, such as `02x02y4488` — unique across the table                           |
| `rows`         | integer | The band's row count                                                                         |
| `columns`      | integer | The repeat's column count                                                                    |
| `lattice`      | text    | The Code's bare hexadecimal digits                                                           |
| `repeats`      | integer | How many times the filed Code repeats its unit                                               |
| `number`       | bigint  | What `meander_tags` joins by: a draw numbers from 1 in order of `rows`, `columns`, then Code |
| `is_hardcoded` | boolean | True for a historical-corpus row or a `--code` drawing, false for an enumerated one          |

Columns are snake case, so raw SQL never quotes one.

**A full draw no longer fills the two characteristic tables**; only `--code` does, until
they are dropped. What a drawn meander holds is its tags, in `tags` and `meander_tags`.

**`characteristics` is the catalog.** One row per characteristic: its `key`, `name`,
`description`, `category`, `value_type`, whether it `is_pattern`, and an optional `formula`
and `documentation_url`. Each `--code` drawing registers one row per evaluator, and `isReducible`,
which is stored beside them, and deletes any row whose evaluator is gone.

**`meander_characteristics` is the bridge, and it leaves out every zero and every
`false`.** A row holds a meander, a characteristic and a `value`: a number above 0, or 1 for
a boolean that holds. Two dots in a two-row band, `01x02y00`, store `bettiNumber0Count` 2,
`dotCount` 2 and `isDots` 1, and nothing else. A check constraint refuses a value of 0 or less.

So **a missing row means zero or `false`**. A filter on zero or less-than has to count a
meander with no row, which an anti-join does:

```sql
SELECT meander.code FROM meanderaw.meanders meander -- the default MEANDERAW_POSTGRES_SCHEMA
WHERE NOT EXISTS (
  SELECT 1
  FROM meanderaw.meander_characteristics bridge
  JOIN meanderaw.characteristics catalog ON catalog.id = bridge.characteristic_id
  WHERE bridge.meander_id = meander.id AND catalog.key = 'crossCount'
);
```

A Characteristic added, renamed, or removed needs no schema change: the next `--code`
drawing rewrites the catalog, and a removed one takes its bridge rows with it.

**Nothing checks the database against a fresh draw run.** A drift check used to
run on every commit, and a `drawingHash` column fed it; both are gone, for now. The one
property the schema enforces is that a Code is unique, so after changing the renderer, the
enumerator, or a Characteristic, regenerate the database with `nx run meanderaw-cli:start`.

**Two halves fill the table, told apart by `isHardcoded`, and they partition the corpus
rather than overlapping.**

- **Enumerated** — every structurally distinct repeat the lattice's edge budget admits,
  with single columns stopping at eight rows: 1,484,759 meanders at 24 edges, found by
  walking the space rather than by drawing a named shape. Which patterns hold for a row is
  measured off its own structure, and most rows hold none.
- **Hardcoded** — the meanders of the historical corpus that lie _beyond_ sixteen edges,
  or shallower than the row floor, preserved as Codes extracted once from the retired file
  tree and measured exactly as an enumerated row is. See `CorpusService.isPreserved` for
  exactly where the boundary sits and why the filter is by shape rather than by Code.

The formatted Code spells out the lattice, rows, and columns, and a unique index covers
it. A historical meander whose Code is also enumerated is stored once, as hardcoded.

## 🏛️ Meander Charter

Every meander shares a set of properties that describe how it looks. The charter was
measured over the ten generator families this project once drew, which are retired, so the
family names below record where each measurement came from. Three of those properties — orthogonality, space-filling channels, and the band
model — are **guaranteed by construction**: no assignment of direction bits to a lattice
can violate them, so no family gates them and none ever could. The other two — branching
and crossing — are **demoted to measured characteristics**, `hasTJunctions` and
`hasXJunctions`, rather than kept as invariants with declared exceptions: whether a
family's ink branches or crosses is measured, never gated, and a family is free to do
either as much as its own structure earns.

The counts below were extracted from the ten families as they stand, by measuring every
committed SVG rather than by reading the code — the method a declared-invariant framework
once formalized and that this section keeps as the record of why each family's ink looks
the way it does. `cross` crosses, and `negative`, `branch`, and `parallel` all branch — in
different shapes. `negative` crosses too, in three of its ten modes, and that is not a
second family creeping in: a survey of the retired `mosaic` space found that 3,070 of the 3,179 `mosaic` tiles it measured have a
crossing negative, so a `negative` family that crossed nowhere was drawing the 3.3%
minority of its own source space.

`parallel` was the exception until this corpus was drawn: it branched nowhere. **That
changed.** Ruling both borders of its band — the same closing `branch` takes, though there
the rules stand a lattice row clear of the ink — meets each strand's rising end with west,
east, and south ink at one lattice point, so 642 of its 786 drawings fork. Not every
drawing forks: the other 144 are the `serpentine` drawings whose first and last strips are
each one lattice row deep, where the flat ribbon on such a strip _is_ the rule and nothing
rises to meet it — a **structural condition** rather than a blanket count.

`mosaic` branches and crosses too, and only in its **enumerated half alone** — which is now
the whole of it. Its unit space is every assignment of direction bits over a lattice, and
most of that space branches and crosses; the four named modes it once had, `plain`,
`split`, `alternated`, and `dot`, did neither, and they are gone. This is still recorded in
`meander-topology.service.integration.test.ts` with a `permutations` flag, measured from
committed output rather than from a generated drawing.

| #   | Invariant                                                                          | Status                                                                                                                                                                                                                                                                          |
| --- | ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | **Orthogonal only** — horizontal and vertical movement, no diagonals               | Guaranteed by construction                                                                                                                                                                                                                                                      |
| 2   | **Space-filling** — every interior white channel is exactly one stroke width       | Guaranteed by construction                                                                                                                                                                                                                                                      |
| 3   | **No branching** — ink contains no T-junctions                                     | Demoted to characteristic `hasTJunctions` — present in `branch` in every mode, in `negative` in every mode but `ruled-closed`, in `parallel` wherever a border strip has depth, in `mosaic` across its enumerated half, and in `chain` and `snake` under `edge` and `edge-flip` |
| 4   | **No crossing** — ink contains no X-junctions                                      | Demoted to characteristic `hasXJunctions` — present in `cross` except under `interrupted`, in `mosaic` across its enumerated half, and in `negative` under `brick-straight`, `brick-upright`, and `grid`                                                                        |
| 5   | **Band, not field** — fixed canvas height, `rows` is density, tiling is horizontal | Guaranteed by construction                                                                                                                                                                                                                                                      |
| 6   | **Flat path model** — unordered paths, no z-order, one stroke width per document   | May be relaxed only by an explicit design decision                                                                                                                                                                                                                              |
| 7   | Invariants hold within a band, not at its termination                              | See [#338](https://github.com/Organizzolini/codebase/issues/338)                                                                                                                                                                                                                |

What the measurements found. They were taken across the 114 named patterns and 3,179
enumerated `mosaic` tiles that existed before `cross`; every count below is restated
against the corpus as it now stands, 1,118 named patterns beside 8,759 enumerated tiles.
The named half was 174 until the draw run's row range was raised to the command line's own,
and it has moved with every family that gained a mode or a parameter since — and, when
closing both band borders left four names drawing what another name already drew, with the
four that were deleted, and again with `branch`'s six two-row drawings, which insetting
that family's figure from its own rules put below its structural minimum; the enumerated
half was 3,554 until `mosaic` was capped at 6 rows, 449 after that, and 8,759 once that
family's matching rule was replaced by an edge budget over a lattice. Most of these counts
have moved several times for those reasons alone — see the note under "Meander Charter"
above:

- **Every interior white channel is exactly one stroke width**, in all 9,877 files. The
  channel width equals the stroke width equals half a grid unit, and that single number
  is the same in every document the project has ever written — the stroke is `unit / 2`
  at every row count, in every family, at every ply of `parallel`. #340 and #413 both
  inferred from this that drawing `N` strands would mean `strokeWidth = unit / (2N)`;
  that inference is wrong and is discarded, for the reasons under "The Parallel Family"
  below.
- **Ink never crosses itself, except where a family was added to make it.** Zero
  X-junctions across all 138 named drawings the six original families produce — a stronger
  statement than "non-self-intersecting", and the sharpest single characterization of what
  those six have in common. The `cross` family relaxes it deliberately: 12 X-junctions in
  each of the seven solid documents it commits. `negative` relaxes it too, in three of its
  ten modes and 30 of its 100 documents — `brick-straight` is stack bond, whose mortar runs
  unbroken both ways where running bond's does not, `grid` inverts the `dots` sub-family,
  and `brick-upright` inverts `diamond` — for 705 X-junctions between them. Its permutation
  half crosses in 136 of its 208 drawings, which is the same finding at the scale of a
  whole space rather than of three named modes. Nowhere else in the 9,877-file corpus.
  `cross` carries twelve at every one of its row counts, 6 through 12, so its count is a
  property of the repeat count rather than of `rows`.
- **Ink branches in four places, and only there.** 22,918 T-junctions across 848 of the
  1,118 named patterns. 360 of them, across 36 patterns, are `chain` and `snake` under
  `edge` and `edge-flip`, ten per document at every row count: the `edge` family widens the
  repeat unit past the zigzag it contains, so the zigzag's terminating vertical lands in
  the _interior_ of the band border rather than at its end, and the border runs on either
  side of it — five such junctions along the top border, five along the bottom. An earlier
  reading of this measurement reported zero everywhere; the reference assets are
  hand-verified ground truth for what these patterns should look like, so the geometry is
  right and the count was wrong. The other 22,558 are the point of three families rather
  than a side effect of anything: 3,054 across the `negative` family's 90 branching
  documents, 2,130 across all 80 of `branch`'s, and 17,374 across 642 of `parallel`'s 786
  — see "The Negative Space Family", "The Branching Family", and "The Parallel Family"
  below.
- **The corpus was a forest with a few trees in it, and now it has none.** Read as a
  graph, a document's ink is lattice points joined by one-pitch steps, and a **tree** is
  the case where those points form one connected piece with `edges = nodes − 1`. Until
  both border rules were closed the corpus held 110 of them — `branch`'s 88, which were
  spanning trees of the band's lattice, and the 22 one-strand `serpentine` drawings, each
  a single ribbon that simply did not end before the band did. Both routes ran through an
  open border, and ruling both borders closed both — but not the same way, which is the
  part worth keeping. A ribbon that meets a rule at each end closes a loop, so it leaves
  the tree set by gaining an edge. `branch` briefly left it that way too, and now leaves
  it by falling apart instead: its figure is inset by a lattice row from every rule beside
  it, so each rule is a piece of its own and the drawing is a forest of two or three. By
  either route, **not one of the 9,877 committed documents is a tree**. 5,817 of the
  9,877 are forests of many components and 4,060 carry a loop, where before the two halves
  stood at 6,390 and 3,418. What was measured is still the
  interesting thing — a corpus this large containing exactly two shapes of ink graph — and
  the trees turn out to have been an artifact of two families having a border left open.
- **The negative space branches and crosses freely.** It branches in every family, and it
  genuinely crosses in 203 of the 1,118 named drawings — every one of them `parallel`
  under `serpentine` — and in the `diamond` sub-family, which is the shape the `mosaic
  split` modifier drew before that family stopped drawing motifs. Crossing patterns
  are already generated here; they have only ever been white, never ink.

Invariant 1 is not merely local convention. Fréart's rule for the classical meander is
that returns and intersections "do always fall into right angles", quoted in the
[ICAA's article on the complex Greek meander](https://www.classicist.org/articles/classical-comments-the-complex-greek-meander/).

Invariant 5 is fixed because the intended use is **borders**. Two-dimensional field
ornament is excluded for that reason, not because it is uninteresting.

Wider-than-one-stroke gaps occur only where a band terminates, which is
[#338](https://github.com/Organizzolini/codebase/issues/338) and is not a family
property.

**The named half of the draw run runs to each family's own `FAMILY_MAXIMUM_ROWS`**, which is
the same record the command line validates against — so every drawing the command line can
be asked for is also a drawing this repository commits and the charter gates: 1,118
combinations, each family from its own structural minimum through its own ceiling. That
ceiling is the shared `MAXIMUM_VALUE` of 12 for nine of the ten families, and 6 for
`mosaic`, whose reasons are below.

It stopped at 8 until [#507](https://github.com/Organizzolini/codebase/issues/507), and that
issue lived in the four row counts between — `chain` and `snake` drew self-retracing ink at
9 through 12 rows, reachable from the command line by anybody and covered by nothing,
because the corpus stopped at 8 and the charter swept the corpus. Raising the draw run's range
to the command line's own closed the gap for both at once, which is why neither has a
maximum of its own any more. Most of the counts below moved by that change and nothing else.

**Neither permutation half followed, and `mosaic` as a whole did not either.** Both halves
stop at 6 rows, at 8,551 tiles and 208 sources. They enumerate their spaces exhaustively
rather than sampling them, and `mosaic`'s count grows about 3.4× per row — 23, 68 and 199
at rows 4 through 6, then 660, 2,229, 7,977, 29,002, 108,089 and 406,934 — so following the
other nine families to 12 would mean committing 554,891 more files. `negative`'s own growth
is about 2.4× per row — 8, 18, 40 and 93, then 216, 513, 1,218, 2,920, 7,000 and 16,850.

That cap is why the `mosaic` family stops at 6 rows everywhere rather than only in its
permutation half. A budget that applied to the enumeration alone would leave `mosaic` at 7
through 12 rows reachable from the command line and committed nowhere — which is exactly
the shape of #507. So the cap is `FAMILY_MAXIMUM_ROWS.mosaic`, the named half reads it, and
`--type mosaic --rows 7` is refused rather than drawn outside the corpus the charter gates.
`negative` keeps its ceiling of 12 as a named family; only its enumerated half stops at 6,
and its deepest row count there inverts a seven-row source that is enumerable but no longer
committed — so the corridor-identity gate covers rows 3 through 5 of that half and the
charter sweep covers the rest, exactly as it already does for the named `negative` drawings
above 6 rows.

## 👔 Conformetry

This project was generated from the [nestjs-command-project](../../../configuration/ic-suite/conformetry-templates/nestjs-command-project) conformetry template.
