<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/lexico/lexico-db`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 43 |
| Files | 48 |
| Calls traced | 9 |
| Call stacks | 5 |
| Deepest stack | 3 |
| Stacks through recursion | 0 |
| Unfollowable calls | 1 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 17 |
| `maximumCallableBreadth` | 8 |

### Call stacks (depth)

**1. `Migration1796500000000.up`** — depth 3 · orphan-root

```text
🚀 Migration1796500000000.up(queryRunner: QueryRunner): Promise<void> [projects/lexico/lexico-db/migrations/1796500000000-migration.ts:19]
   ↳ Run the migrations.
  └─> duplicateCheck(table: string, index: string, columns: readonly string[]): string [projects/lexico/lexico-db/migrations/1796500000000-migration.ts:4]
     ↳ Fails the migration, naming the index, table, columns and group count, when rows would violate a unique index built…
    └─> map(…)(column: string): string [projects/lexico/lexico-db/migrations/1796500000000-migration.ts:9]
```

**2. `Migration1798200000000.up`** — depth 2 · orphan-root

```text
🚀 Migration1798200000000.up(queryRunner: QueryRunner): Promise<void> [projects/lexico/lexico-db/migrations/1798200000000-migration.ts:42]
   ↳ Run the migrations.
  └─> Migration1798200000000.queryCronDatabase(queryRunner: QueryRunner, sql: string): Promise<void> [projects/lexico/lexico-db/migrations/1798200000000-migration.ts:14]
     ↳ Runs `sql` in pg_cron's database, with this database's name as `$1`.
```

**3. `Migration1798200000000.down`** — depth 2 · orphan-root

```text
🚀 Migration1798200000000.down(queryRunner: QueryRunner): Promise<void> [projects/lexico/lexico-db/migrations/1798200000000-migration.ts:263]
   ↳ Reverse the migrations.
  └─> Migration1798200000000.queryCronDatabase(queryRunner: QueryRunner, sql: string): Promise<void> [projects/lexico/lexico-db/migrations/1798200000000-migration.ts:14]
     ↳ Runs `sql` in pg_cron's database, with this database's name as `$1`.
```

<details>
<summary>2 more call stacks</summary>

**4. `Migration1798300000000.up`** — depth 2 · orphan-root

```text
🚀 Migration1798300000000.up(queryRunner: QueryRunner): Promise<void> [projects/lexico/lexico-db/migrations/1798300000000-migration.ts:46]
   ↳ Run the migrations.
  └─> Migration1798300000000.scheduleIngest(queryRunner: QueryRunner, tables: string): Promise<void> [projects/lexico/lexico-db/migrations/1798300000000-migration.ts:12]
     ↳ Sets the ingest job, replacing the one of its name, to copy `tables`.
```

**5. `Migration1798300000000.down`** — depth 2 · orphan-root

```text
🚀 Migration1798300000000.down(queryRunner: QueryRunner): Promise<void> [projects/lexico/lexico-db/migrations/1798300000000-migration.ts:97]
   ↳ Reverse the migrations.
  └─> Migration1798300000000.scheduleIngest(queryRunner: QueryRunner, tables: string): Promise<void> [projects/lexico/lexico-db/migrations/1798300000000-migration.ts:12]
     ↳ Sets the ingest job, replacing the one of its name, to copy `tables`.
```

</details>

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `duplicateCheck` | 1 | `map(…)` | `projects/lexico/lexico-db/migrations/1796500000000-migration.ts:4` |
| `Migration1796500000000.up` | 1 | `duplicateCheck` | `projects/lexico/lexico-db/migrations/1796500000000-migration.ts:19` |
| `Migration1798200000000.up` | 1 | `Migration1798200000000.queryCronDatabase` | `projects/lexico/lexico-db/migrations/1798200000000-migration.ts:42` |

<details>
<summary>3 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `Migration1798200000000.down` | 1 | `Migration1798200000000.queryCronDatabase` | `projects/lexico/lexico-db/migrations/1798200000000-migration.ts:263` |
| `Migration1798300000000.up` | 1 | `Migration1798300000000.scheduleIngest` | `projects/lexico/lexico-db/migrations/1798300000000-migration.ts:46` |
| `Migration1798300000000.down` | 1 | `Migration1798300000000.scheduleIngest` | `projects/lexico/lexico-db/migrations/1798300000000-migration.ts:97` |

</details>
<!-- callidescope:end -->
