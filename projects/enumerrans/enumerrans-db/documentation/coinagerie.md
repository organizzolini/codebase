<!-- coinagerie:start -->

## 🪙 Coinagerie

The words this project uses, regenerated with this project's `coinagerie-check:write` Nx target.

- **abundancy**: sigma(n) / n, how abundant a number is, stored as a double for sorting and as a reduced fraction.
- **acyclic**: Having no cycle: the divisor edges and tag edges form a directed acyclic graph.
- **admin**: The superuser login of the test container, on the cron database, which can switch the ingest job off.
- **aliquot**: Of the sequence n, s(n), s(s(n)), where s sums the proper divisors; a quasi-aliquot sequence subtracts one more.
- **analytical**: Of the `enumerrans_analytical` schema and its DuckLake copies, which the ingest keeps for DuckDB to read.
- **bi**: Prefix of bi-unitary, the divisors whose only common unitary divisor with the cofactor is 1.
- **cardinality**: The number of integers a roaringbitmap holds, as `rb_cardinality` returns it. Persistence's `cardinality` is the unrelated ERD relation category.
- **coarser**: A group a finer group rolls up into, such as hundreds over tens.
- **db**: Suffix of the enumerrans-db library, which owns the enumerrans entities, migrations and data source.
- **deferrable**: A constraint trigger that runs at commit, as the root-name guard on tags does.
- **definer**: Part of SECURITY DEFINER: the function marking a change runs as its owner, so any writer can mark one.
- **denominator**: The bottom of the abundancy fraction in lowest terms.
- **divisor**: A number that divides another with no remainder.
- **ducklake**: The lakehouse format `pg_ducklake` stores the analytical copies in.
- **filterable**: Whether the Filter menu offers the tag or group.
- **finer**: A group that rolls up into a coarser one, such as tens under hundreds.
- **groupable**: Whether the Group menu offers the tag or group.
- **infinitary**: Of the divisors whose prime-power parts are binary-digit subsets of the number's own.
- **ingest**: The analytical ingest, the pg_cron job and procedure that copy the tagged tables into DuckLake; not the `ingest` command, which computes the numbers.
- **initially**: Part of INITIALLY DEFERRED: the constraint trigger waits for commit by default.
- **migrator**: A data source built over the migrations, to run the latest one down and up again.
- **numerator**: The top of the abundancy fraction in lowest terms.
- **oei**: The On-Line Encyclopedia of Integer Sequences, which gives each tag, group and field its A-number links.
- **plpgsql**: The Postgres procedural language the guard triggers are written in.
- **regclass**: The Postgres type naming a relation, which the ingest and the DuckLake calls take.
- **roaringbitmap**: A compressed bitmap of integers, the `pg_roaringbitmap` extension's type that enumerrans stores its sets of numbers in.
- **rolsuper**: The `rolsuper` column of `pg_roles`, true when the role is a superuser.
- **smallint**: The two-byte integer column type for counts and lengths.
- **subscriber**: A TypeORM event listener; the cron connection takes none.
- **unitary**: Of the divisors d of n with gcd(d, n / d) = 1.
- **updatable**: A base entity that also records when and by whom a row was last updated.

<!-- coinagerie:end -->
