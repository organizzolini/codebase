# 🧮 enumerrans-core

**The number theory and the catalog behind Enumerrans.**

A library, with no database and no server. It computes what is true of each number from
1 up (divisors and their sums, abundancy, aliquot sequences, untouchable and friendly
numbers, record holders) and holds the catalog the rest of Enumerrans names things by:
the roots, attributes, tags, buckets, fields, measures, metrics and OEIS sequences.

## Modules

| Module         | Holds                                                                 |
| -------------- | --------------------------------------------------------------------- |
| `catalog`      | Roots, attributes, tags, buckets, fields, measures, metrics, OEIS IDs |
| `classify`     | The tags a number carries, and the range tables behind them           |
| `divisors`     | Divisor sums and counts, plain, unitary, bi-unitary, infinitary       |
| `friendliness` | Friendly and solitary numbers                                         |
| `sequences`    | Aliquot and quasi-aliquot sequences and their fates                   |
| `sieves`       | Divisor tables, semi-perfect numbers and the untouchable search       |

## Cost

At 1,000,000 numbers, `createRangeContext` takes about 0.5 s and holds 26 MB of
typed arrays, and classifying every number takes about 0.9 s more.
`sequenceFates` settles both kinds of sequence in about 7 s, in 6 MB of typed
arrays.

## Exceptions and known results

Some answers cannot be computed within a range or a search limit, and the code
states them instead of guessing:

- The aliquot roots in `sequences/sequences.constants.ts`, described below.
- `FRIENDLINESS_KNOWN_RESULTS` in `friendliness/friendliness.constants.ts`
  lists the friendliness the range cannot compute, from OEIS A074902 and A095739.

## Published aliquot fates

A sequence is walked no further than 10^12. For aliquot sequences, what happens
past that comes from [Jean-Luc Garambois's aliquot database](https://www.aliquotes.com/aliquote_base.htm),
file dated 2026-02-16, which covers 2 to 30,000,000 and stops above 10^50. The
maintainer has confirmed it may be used. The walk of n takes the fate of the first
listed root it meets, n included. One that passes 10^12 without meeting a root
terminates. Those fates have no length, since we did not walk to their end.
`sequenceFates` refuses a range above 1,000,000, which the roots do not cover.

No such data exists for quasi-aliquot sequences, so one that passes 10^12 is
quasi unresolved. None up to 1,000,000 does.

"Unresolved" means the sequence passes 50 digits, where the database stops, so it
differs from OEIS A115350, which follows some sequences further:

- 57 numbers up to 12,572 end at a prime there but are unresolved here, such as
  1248, 3556, 4170, 6160, 8262 and 11670: they pass 10^50 on the way.
- 2850 is open there, and has since ended.

A131884 agrees for every term it lists.

### Regenerating the roots

The database's file has one row per number: the number, then 0 if its sequence is
open, -k if it ends in a loop of length k, or a positive value if it terminates.
From the rows up to 1,000,000:

1. Take the open numbers, and the looping ones whose own walk passes 10^12.
2. Keep as roots those whose walk, up to 10^12, meets no term up to 1,000,000.
3. Split them into open, aspiring (k = 1) and socially aspiring (k > 1).
4. Write each list ascending, as the gap from the root before it (the first from
   0), separated by spaces, into its `_ROOT_GAPS` constant.

The integration test pins how many numbers up to 1,000,000 carry each fate of
both kinds, such as 178,634 unresolved for this file, and that none is quasi
unresolved.

## OEIS fixtures

The tests check the code against the On-Line Encyclopedia of Integer Sequences. Each
folder under `testing/fixtures/`, named for its module, holds plain text copied from the OEIS b-files, one
file per sequence (`a000005.txt` is A000005, the divisor count, for n = 1 to 10,000),
with a header naming its source. `testing/fixtures/catalog/discussion-oeis-ids.txt` lists the
OEIS IDs the design discussion cited, which the catalog's unit test reads. To add one, copy the b-file with its
source line on top.

## Test

```bash
nx run enumerrans-core:vitest
```

## 👔 Conformetry

This project was generated from the [nestjs-service-project](../../../configuration/ic-suite/conformetry-templates/nestjs-service-project) conformetry template.
