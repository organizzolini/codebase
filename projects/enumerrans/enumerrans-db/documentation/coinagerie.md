<!-- coinagerie:start -->

## 🪙 Coinagerie

The words this project uses, regenerated with this project's `coinagerie-check:write` Nx target.

- **abundance**: Whether s(n) is below, equal to or above n: the deficient, perfect or abundant classification. Not `abundancy`, the ratio.
- **abundancy**: sigma(n) / n, how abundant a number is, stored as a double for sorting and as a reduced fraction.
- **abundant**: An abundance tag: a number with s(n) > n, or sigma(n) > 2n.
- **acyclic**: Having no cycle: the divisor edges and tag edges form a directed acyclic graph.
- **admin**: The superuser login of the test container, on the cron database, which can switch the ingest job off.
- **aliquot**: Of the sequence n, s(n), s(s(n)), where s sums the proper divisors; a quasi-aliquot sequence subtracts one more.
- **almost**: Only in almost perfect: a number with s(n) = n - 1, as every power of 2 has.
- **amicable**: An aliquot fate: n and another number are each other's aliquot sum, such as 220 and 284.
- **analytical**: Of the `enumerrans_analytical` schema and its DuckLake copy, which the ingest keeps for DuckDB to read.
- **aspire**: In aspiring, the fate of a number not itself perfect whose aliquot sequence ends at a perfect number.
- **average**: Only in divisor averages: the branch over harmonic and sublime numbers, identities on the mean and sum of a number's divisors.
- **betroth**: In betrothed, the quasi-aliquot fate of a number in a pair whose quasi-aliquot sums are each other, such as 48 and 75.
- **bi**: Prefix of bi-unitary, the divisors whose only common unitary divisor with the cofactor is 1.
- **cardinality**: The number of integers a roaringbitmap holds, as `rb_cardinality` returns it. Persistence's `cardinality` is the unrelated ERD relation category.
- **coarser**: A group a finer group rolls up into, such as hundreds over tens.
- **colossally**: Only in colossally abundant: a number that maximizes sigma(n) / n^(1+e) for some e > 0 (OEIS A004490).
- **db**: Suffix of the enumerrans-db library, which owns the enumerrans entities, migrations and data source.
- **deferrable**: A constraint trigger that runs at commit, as the root-name guard on tags does.
- **deficient**: An abundance tag: a number with s(n) < n, or sigma(n) < 2n.
- **definer**: Part of SECURITY DEFINER: the function marking a change runs as its owner, so any writer can mark one.
- **denominator**: The bottom of the abundancy fraction in lowest terms.
- **divisor**: A number that divides another with no remainder.
- **ducklake**: The lakehouse format `pg_ducklake` stores the analytical copies in.
- **fate**: Where an aliquot or quasi-aliquot sequence ends: at 0, in a cycle, or unresolved at a cap. Each number gets one fate tag per sequence.
- **filterable**: Whether the Filter menu offers the tag or group.
- **finer**: A group that rolls up into a coarser one, such as tens under hundreds.
- **friendliness**: Whether a number shares its abundancy with another: friendly, solitary or unknown.
- **friendly**: A number whose abundancy another number shares, such as 6 and 28.
- **groupable**: Whether the Group menu offers the tag or group.
- **harmonic**: A number whose divisors have an integer harmonic mean, so sigma(n) divides n times d(n) (OEIS A001599).
- **hemi**: Only in hemi-perfect: a number whose abundancy is an integer and a half (OEIS A159907).
- **highly**: Only in highly composite: a number with more divisors than any smaller number (OEIS A002182).
- **infinitary**: Of the divisors whose prime-power parts are binary-digit subsets of the number's own.
- **ingest**: The analytical ingest, the pg_cron job and procedure that copy the numbers and their tags into DuckLake; not the `ingest` command, which computes the numbers.
- **initially**: Part of INITIALLY DEFERRED: the constraint trigger waits for commit by default.
- **magnitude**: The tag for how large a number is: one of six ranges ending at powers of ten up to 1,000,000, from `MAGNITUDE_TAGS`.
- **mersenne**: Only in Mersenne prime: a prime one less than a power of two (OEIS A000668).
- **migrator**: A data source built over the migrations, to run the latest one down and up again.
- **numerator**: The top of the abundancy fraction in lowest terms.
- **oei**: The On-Line Encyclopedia of Integer Sequences, which gives each tag, group and field its A-number links.
- **perfect**: A number equal to its aliquot sum, such as 6 and 28; qualified names apply the idea to other divisor sums or multiples.
- **perfection**: Only in Perfection family: perfect numbers and their variants and relatives.
- **pgoption**: In `PGOPTIONS`, the libpq variable of server settings for each connection, which the `sync` target uses to set the schema search path.
- **plpgsql**: The Postgres procedural language the guard triggers are written in.
- **primality**: Whether a number is prime, composite or the unit 1; the root tag and group over those three.
- **prime**: A number greater than 1 with no factors but 1 and itself.
- **quad**: Only in quad-perfect: a number whose abundancy is exactly 4.
- **regclass**: The Postgres type naming a relation, which the ingest and the DuckLake calls take.
- **rich**: Only in divisor-rich: the branch over numbers with unusually many or large divisors, such as highly composite ones.
- **roaringbitmap**: A compressed bitmap of integers, the `pg_roaringbitmap` extension's type that enumerrans stores its sets of numbers in.
- **robin**: In Robin violator: Robin's inequality sigma(n) < e^gamma n ln ln n, whose failure above 5040 would disprove the Riemann Hypothesis.
- **rolsuper**: The `rolsuper` column of `pg_roles`, true when the role is a superuser.
- **smallint**: The two-byte integer column type for counts and lengths.
- **sociable**: An aliquot fate: a number in a cycle of more than two numbers under the aliquot sum.
- **socially**: Only in socially aspiring: an aliquot sequence that ends in an amicable or sociable cycle it did not start in.
- **solitary**: A number whose abundancy no other number shares.
- **sublime**: A number whose count and sum of divisors are both perfect, such as 12.
- **subscriber**: A TypeORM event listener; the cron connection takes none.
- **superabundant**: A number with a higher abundancy than every smaller number (OEIS A004394).
- **touchability**: Whether a number is the aliquot sum of some number; also the quasi form for the quasi-aliquot sum.
- **touchable**: A number that is the aliquot sum of at least one number; the opposite of untouchable.
- **tri**: Only in tri-perfect: a number whose abundancy is exactly 3.
- **unitary**: Of the divisors d of n with gcd(d, n / d) = 1.
- **untouchable**: A number that is never the aliquot sum of any number (OEIS A005114).
- **updatable**: A base entity that also records when and by whom a row was last updated.
- **violator**: Only in Robin violator: a number n >= 3 with sigma(n) >= e^gamma n ln ln n (OEIS A067698).
- **weird**: An abundant number that is not semi-perfect, such as 70 (OEIS A006037).

<!-- coinagerie:end -->
