<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/enumerrans/enumerrans-db`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 25 |
| Files | 22 |
| Calls traced | 2 |
| Call stacks | 2 |
| Deepest stack | 2 |
| Stacks through recursion | 0 |
| Unfollowable calls | 0 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 17 |
| `maximumCallableBreadth` | 8 |

### Call stacks (depth)

**1. `Migration1798004906293.up`** — depth 2 · orphan-root

```text
🚀 Migration1798004906293.up(queryRunner: QueryRunner): Promise<void> [projects/enumerrans/enumerrans-db/migrations/1798004906293-migration.ts:42]
   ↳ Run the migrations.
  └─> Migration1798004906293.queryCronDatabase(queryRunner: QueryRunner, sql: string): Promise<void> [projects/enumerrans/enumerrans-db/migrations/1798004906293-migration.ts:14]
     ↳ Runs `sql` in pg_cron's database, with this database's name as `$1`.
```

**2. `Migration1798004906293.down`** — depth 2 · orphan-root

```text
🚀 Migration1798004906293.down(queryRunner: QueryRunner): Promise<void> [projects/enumerrans/enumerrans-db/migrations/1798004906293-migration.ts:394]
   ↳ Reverse the migrations.
  └─> Migration1798004906293.queryCronDatabase(queryRunner: QueryRunner, sql: string): Promise<void> [projects/enumerrans/enumerrans-db/migrations/1798004906293-migration.ts:14]
     ↳ Runs `sql` in pg_cron's database, with this database's name as `$1`.
```

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `Migration1798004906293.up` | 1 | `Migration1798004906293.queryCronDatabase` | `projects/enumerrans/enumerrans-db/migrations/1798004906293-migration.ts:42` |
| `Migration1798004906293.down` | 1 | `Migration1798004906293.queryCronDatabase` | `projects/enumerrans/enumerrans-db/migrations/1798004906293-migration.ts:394` |
<!-- callidescope:end -->
