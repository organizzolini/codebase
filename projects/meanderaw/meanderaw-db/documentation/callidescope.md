<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/meanderaw/meanderaw-db`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 50 |
| Files | 22 |
| Calls traced | 62 |
| Call stacks | 0 |
| Deepest stack | 0 |
| Stacks through recursion | 0 |
| Unfollowable calls | 1 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 17 |
| `maximumCallableBreadth` | none |

### Call stacks (depth)

None.

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `DatabaseService.writeCharacteristics` | 8 | `DatabaseService.map(…)`, `DatabaseService.flatMap(…)`, `DatabaseService.find(…)`, `UnknownCharacteristicError.constructor`, `DatabaseService.table`, `DatabaseService.map(…)`, `DatabaseService.map(…)`, `DatabaseService.map(…)` | `projects/meanderaw/meanderaw-db/src/modules/database/database.service.ts:108` |
| `DatabaseService.patternRows` | 4 | `DatabaseService.table`, `DatabaseService.heldBooleans`, `DatabaseService.map(…)`, `DatabaseService.map(…)` | `projects/meanderaw/meanderaw-db/src/modules/database/database.service.ts:181` |
| `DatabaseService.saveAll` | 4 | `DatabaseService.filter(…)`, `DatabaseService.table`, `DatabaseService.map(…)`, `DatabaseService.transaction(…)` | `projects/meanderaw/meanderaw-db/src/modules/database/database.service.ts:281` |

<details>
<summary>19 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `DatabaseService.transaction(…)` | 4 | `DatabaseService.flatMap(…)`, `DatabaseService.map(…)`, `DatabaseService.writeCharacteristics`, `DatabaseService.invalidateAggregates` | `projects/meanderaw/meanderaw-db/src/modules/database/database.service.ts:291` |
| `DatabaseService.transaction(…)` | 4 | `DatabaseService.map(…)`, `DatabaseService.filter(…)`, `DatabaseService.filter(…)`, `DatabaseService.invalidateAggregates` | `projects/meanderaw/meanderaw-db/src/modules/database/database.service.ts:328` |
| `MeanderawDatabaseAggregatesService.swap` | 3 | `MeanderawDatabaseAggregatesService.table`, `MeanderawDatabaseAggregatesService.map(…)`, `MeanderawDatabaseAggregatesService.map(…)` | `projects/meanderaw/meanderaw-db/src/modules/database/modules/aggregate/meanderaw-database-aggregates.service.ts:35` |
| `DatabaseService.patternShapeCounts` | 2 | `DatabaseService.table`, `DatabaseService.map(…)` | `projects/meanderaw/meanderaw-db/src/modules/database/database.service.ts:233` |
| `DatabaseService.transaction(…)` | 2 | `DatabaseService.writeCharacteristics`, `DatabaseService.invalidateAggregates` | `projects/meanderaw/meanderaw-db/src/modules/database/database.service.ts:268` |
| `DatabaseService.syncCharacteristics` | 2 | `DatabaseService.map(…)`, `DatabaseService.transaction(…)` | `projects/meanderaw/meanderaw-db/src/modules/database/database.service.ts:323` |
| `MeanderawDatabaseAggregatesService.rebuild` | 2 | `MeanderawDatabaseAggregatesService.table`, `MeanderawDatabaseAggregatesService.transaction(…)` | `projects/meanderaw/meanderaw-db/src/modules/database/modules/aggregate/meanderaw-database-aggregates.service.ts:80` |
| `MeanderawDatabaseAggregatesService.transaction(…)` | 2 | `MeanderawDatabaseAggregatesService.swap`, `MeanderawDatabaseAggregatesService.table` | `projects/meanderaw/meanderaw-db/src/modules/database/modules/aggregate/meanderaw-database-aggregates.service.ts:85` |
| `DatabaseService.heldBooleans` | 1 | `DatabaseService.table` | `projects/meanderaw/meanderaw-db/src/modules/database/database.service.ts:50` |
| `DatabaseService.invalidateAggregates` | 1 | `DatabaseService.table` | `projects/meanderaw/meanderaw-db/src/modules/database/database.service.ts:71` |
| `DatabaseService.table` | 1 | `DatabaseService.map(…)` | `projects/meanderaw/meanderaw-db/src/modules/database/database.service.ts:96` |
| `DatabaseService.flatMap(…)` | 1 | `DatabaseService.map(…)` | `projects/meanderaw/meanderaw-db/src/modules/database/database.service.ts:116` |
| `DatabaseService.clear` | 1 | `DatabaseService.table` | `projects/meanderaw/meanderaw-db/src/modules/database/database.service.ts:154` |
| `DatabaseService.codes` | 1 | `DatabaseService.map(…)` | `projects/meanderaw/meanderaw-db/src/modules/database/database.service.ts:163` |
| `DatabaseService.save` | 1 | `DatabaseService.transaction(…)` | `projects/meanderaw/meanderaw-db/src/modules/database/database.service.ts:265` |
| `DatabaseService.flatMap(…)` | 1 | `DatabaseService.map(…)` | `projects/meanderaw/meanderaw-db/src/modules/database/database.service.ts:298` |
| `DatabaseService.map(…)` | 1 | `DatabaseService.persistentValue` | `projects/meanderaw/meanderaw-db/src/modules/database/database.service.ts:299` |
| `DatabaseService.map(…)` | 1 | `DatabaseService.map(…)` | `projects/meanderaw/meanderaw-db/src/modules/database/database.service.ts:302` |
| `MeanderawDatabaseAggregatesService.table` | 1 | `MeanderawDatabaseAggregatesService.map(…)` | `projects/meanderaw/meanderaw-db/src/modules/database/modules/aggregate/meanderaw-database-aggregates.service.ts:69` |

</details>
<!-- callidescope:end -->
