# enumerrans-core

## Commands

- `nx run enumerrans-core:vitest` runs the unit and integration tests; the integration tests read the OEIS fixtures.

## Rules

- A number's answers come from computation. A hard-coded result belongs only in the `_ROOT_GAPS` lists, from Garambois's database, or `FRIENDLINESS_KNOWN_RESULTS`, from OEIS; each names its source.
- Check `MAX_NUMBER` in enumerrans-cli before raising a range.
- A range's tables are typed arrays, 26 MB at 1,000,000. Keep new ones typed.
- Keep each fixture a verbatim OEIS b-file or table with its source line.

## Modules

- `catalog`: the tags, buckets, fields, measures, metrics and OEIS sequences.
  A bucket is named by its set's slug and its start, a canonical integer, or
  `below-1`. A set narrower than 1 always spells a tenth after a dash (`1-0`,
  `1-5`).
  `TAGS` is a graph: `rank` orders siblings as the menus draw them, the flags
  come from `tag-flags.constants.ts`, and a branch such as `in-a-loop` is
  never returned by `classify`, so its numbers come through the graph.
  `TAG_ANCESTORS`, `childrenOf`, `isBelow` and `CARRIED_BRANCHES` answer what
  the graph holds.
- `classify`, `divisors`, `friendliness`, `sequences` and `sieves`: the number theory.
