<!-- coinagerie:start -->

## 🪙 Coinagerie

The words this project uses, regenerated with this project's `coinagerie-measure:write` Nx target.

- **abundancy**: The ratio sigma(n) / n, how abundant a number is, stored as a double for sorting and as a reduced fraction.
- **admin**: The superuser login of the test container, on the cron database, which can switch the ingest job off.
- **aliquot**: Relating to s(n), the sum of the proper divisors of n, as in the aliquot sum and the aliquot sequence n, s(n), s(s(n)).
- **analytical**: Of the DuckLake copies: a test database asks for it so the migrations that create them can run.
- **bi**: Prefix of bi-unitary: a divisor d of n counts when d and n / d have no common unitary divisor but 1.
- **db**: Suffix of the enumerrans-db library, which owns the enumerrans entities, migrations and data source.
- **denominator**: The bottom of the abundancy fraction in lowest terms.
- **divisor**: A number that divides another with no remainder.
- **fate**: Where an aliquot or quasi-aliquot sequence ends: at 0, in a cycle, or unresolved where that is open. Each number gets one fate tag per sequence.
- **filterable**: Whether the Filter menu offers the tag.
- **friendliness**: Whether a number shares its abundancy with another: friendly, solitary or unknown.
- **gcd**: The greatest common divisor of two numbers, which reduces the abundancy fraction to lowest terms.
- **groupable**: Whether the Group menu offers the tag, grouping by its children.
- **infinitary**: Of the divisors whose prime exponents have binary digits that are subsets of those in the number's own exponents.
- **ingest**: The command that computes numbers 1 to `--max` and brings the database up to date with them in one transaction.
- **numerator**: The top of the abundancy fraction in lowest terms.
- **oei**: The On-Line Encyclopedia of Integer Sequences, whose A-number sequences the ingest links to tags.
- **pause**: Deactivating a pg_cron job, which cancels its current run, before a test runs the job's command; `pauseCronJob` does it.
- **prime**: A number greater than 1 with no factors but 1 and itself.
- **provenance**: The build attestation BuildKit attaches to a pushed image, which these images leave off so each tag stays one GHCR version.
- **sieve**: A pass that marks a whole range at once: primes by Eratosthenes, the divisor tables, the semi-perfect numbers and the values some s(m) takes.
- **transactional**: In `transactionalDataSource`, the test's mocked data source whose transaction runs its work with a mocked manager.
- **unitary**: Of the divisors d of n with gcd(d, n / d) = 1.

<!-- coinagerie:end -->
