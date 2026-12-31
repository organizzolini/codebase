<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/meanderaw/meanderaw-db`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 17 |
| Files | 16 |
| Calls traced | 5 |
| Call stacks | 2 |
| Deepest stack | 4 |
| Stacks through recursion | 0 |
| Unfollowable calls | 1 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 17 |
| `maximumCallableBreadth` | 8 |

### Call stacks (depth)

**1. `DatabaseService.clear`** — depth 4 · exported

```text
🚀 DatabaseService.clear(within?: EntityManager): Promise<void> [projects/meanderaw/meanderaw-db/src/modules/database/database.service.ts:41]
   ↳ Truncates the meanders and their links in one statement. The catalog stays.
  └─> DatabaseService.map(…)(relation: RelationMetadata): string [projects/meanderaw/meanderaw-db/src/modules/database/database.service.ts:45]
    └─> DatabaseService.quoted(tablePath?: string): string [projects/meanderaw/meanderaw-db/src/modules/database/database.service.ts:31]
       ↳ A table path's parts, quoted, for raw SQL.
      └─> DatabaseService.map(…)(part: string): string [projects/meanderaw/meanderaw-db/src/modules/database/database.service.ts:34]
```

**2. `DatabaseService.inWriteTransaction`** — depth ≥ 2 · exported

```text
🚀 DatabaseService.inWriteTransaction<Result>(work: (manager: EntityManager) => Promise<Result>): Promise<Result> [projects/meanderaw/meanderaw-db/src/modules/database/database.service.ts:56]
   ↳ Runs `work` in a transaction holding the meander writers' lock, so a second writer waits for the first rather than…
  └─> DatabaseService.transaction(…)(manager: EntityManager): Promise<Result> [projects/meanderaw/meanderaw-db/src/modules/database/database.service.ts:59]
```

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `DatabaseService.clear` | 2 | `DatabaseService.map(…)`, `DatabaseService.quoted` | `projects/meanderaw/meanderaw-db/src/modules/database/database.service.ts:41` |
| `DatabaseService.quoted` | 1 | `DatabaseService.map(…)` | `projects/meanderaw/meanderaw-db/src/modules/database/database.service.ts:31` |
| `DatabaseService.map(…)` | 1 | `DatabaseService.quoted` | `projects/meanderaw/meanderaw-db/src/modules/database/database.service.ts:45` |

<details>
<summary>1 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `DatabaseService.inWriteTransaction` | 1 | `DatabaseService.transaction(…)` | `projects/meanderaw/meanderaw-db/src/modules/database/database.service.ts:56` |

</details>
<!-- callidescope:end -->
