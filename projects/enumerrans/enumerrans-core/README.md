# 🧮 enumerrans-core

**The number theory and the catalog behind Enumerrans.**

A library, with no database and no server. It computes what is true of each number from
1 up (divisors and their sums, abundancy, aliquot sequences, untouchable and friendly
numbers, record holders) and holds the catalog the rest of Enumerrans names things by:
the tags, buckets, fields, measures, metrics and OEIS sequences.

## Modules

| Module         | Holds                                                           |
| -------------- | --------------------------------------------------------------- |
| `catalog`      | Tags, buckets, fields, measures, metrics, OEIS IDs              |
| `classify`     | The tags a number carries, and the range tables behind them     |
| `divisors`     | Divisor sums and counts, plain, unitary, bi-unitary, infinitary |
| `friendliness` | Friendly and solitary numbers                                   |
| `sequences`    | Aliquot and quasi-aliquot sequences and their fates             |
| `sieves`       | Divisor tables, semi-perfect numbers and the untouchable search |

## Cost

At 1,000,000 numbers, `createRangeContext` takes about 0.5 s and holds 26 MB of
typed arrays, and classifying every number takes about 0.9 s more.

## Exceptions and known results

Some answers cannot be computed within a range or a step cap, and the code states them
instead of guessing:

- `ALIQUOT_FATE_EXCEPTIONS` in `sequences/sequences.constants.ts` lists
  the sequences whose fate is known from the OEIS but out of reach under the default
  caps. Each entry names its source. They apply only under the default caps.
- `FRIENDLINESS_KNOWN_RESULTS` in `friendliness/friendliness.constants.ts`
  lists the friendliness the range cannot compute, from OEIS A074902 and A095739.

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
