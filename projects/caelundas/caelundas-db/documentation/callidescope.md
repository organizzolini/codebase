<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/caelundas/caelundas-db`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 21 |
| Files | 22 |
| Calls traced | 1 |
| Call stacks | 1 |
| Deepest stack | 2 |
| Stacks through recursion | 0 |
| Unfollowable calls | 0 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 2 |
| `maximumCallableBreadth` | 1 |

### Call stacks (depth)

**1. `DatabaseService.refreshViews`** — depth 2 · exported

```text
🚀 DatabaseService.refreshViews(manager: EntityManager): Promise<void> [projects/caelundas/caelundas-db/src/modules/database/database.service.ts:33]
   ↳ Refreshes the attribute trees through `manager`, without locking readers out; in the caller's transaction when it has…
  └─> PostgresqlConnectionService.refreshMaterializedViews(manager: EntityManager, views: readonly EntityTarget<object>[]): Promise<void> [projects/common/persistence/src/modules/postgresql/modules/postgresql-connection/postgresql-connection.service.ts:57]
     ↳ Refreshes each materialized `ViewEntity` in `views` in order, without locking readers; the one statement TypeORM cannot…
```

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `DatabaseService.refreshViews` | 1 | `PostgresqlConnectionService.refreshMaterializedViews` | `projects/caelundas/caelundas-db/src/modules/database/database.service.ts:33` |
<!-- callidescope:end -->
