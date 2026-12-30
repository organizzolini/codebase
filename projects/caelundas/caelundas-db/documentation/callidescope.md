<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/caelundas/caelundas-db`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 21 |
| Files | 21 |
| Calls traced | 1 |
| Call stacks | 0 |
| Deepest stack | 0 |
| Stacks through recursion | 0 |
| Unfollowable calls | 0 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 2 |
| `maximumCallableBreadth` | 1 |

### Call stacks (depth)

None.

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `DatabaseService.refreshViews` | 1 | `PostgresqlConnectionService.refreshMaterializedViews` | `projects/caelundas/caelundas-db/src/modules/database/database.service.ts:33` |
<!-- callidescope:end -->
