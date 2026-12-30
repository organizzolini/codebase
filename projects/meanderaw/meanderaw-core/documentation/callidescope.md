<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/meanderaw/meanderaw-core`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 86 |
| Files | 33 |
| Calls traced | 103 |
| Call stacks | 1 |
| Deepest stack | 4 |
| Stacks through recursion | 0 |
| Unfollowable calls | 5 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 17 |
| `maximumCallableBreadth` | 8 |

### Call stacks (depth)

**1. `CodeService.anonymous`** — depth 4 · orphan-root

```text
🚀 CodeService.anonymous(c: CodeObject): CodeObject[] [projects/meanderaw/meanderaw-core/src/modules/code/code.service.ts:121]
  └─> CodeService.from(…)(_: unknown, index: number): CodeObject [projects/meanderaw/meanderaw-core/src/modules/code/code.service.ts:122]
    └─> CodeService.rotate(code: CodeObject, shift: number): CodeObject [projects/meanderaw/meanderaw-core/src/modules/code/code.service.ts:223]
       ↳ The Code shifted `shift` columns west, wrapping each row. A shift rotates the repeat without changing the pattern.
      └─> CodeService.from(…)(_unused: unknown, row: number): string [projects/meanderaw/meanderaw-core/src/modules/code/code.service.ts:226]
```

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `DrawingService.render` | 5 | `GeometryService.compute`, `DrawingService.codeInk`, `GeometryService.borderPath`, `SvgService.render`, `DrawingService.format` | `projects/meanderaw/meanderaw-core/src/modules/drawing/drawing.service.ts:120` |
| `SymmetryService.transform` | 4 | `TileService.edges`, `TileService.blankEdges`, `SymmetryService.place`, `TileService.build` | `projects/meanderaw/meanderaw-core/src/modules/symmetry/symmetry.service.ts:144` |
| `CodeService.symmetricalCodes` | 4 | `CodeService.format`, `CodeService.map(…)`, `SymmetryService.reflections`, `CodeService.tile` | `projects/meanderaw/meanderaw-core/src/modules/code/code.service.ts:272` |

<details>
<summary>53 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `DrawingService.codeInk` | 4 | `CodeService.directionsAt`, `DrawingService.isBare`, `DrawingService.dotSquare`, `DrawingService.pointSegments` | `projects/meanderaw/meanderaw-core/src/modules/drawing/drawing.service.ts:38` |
| `CodeService.parse` | 3 | `CodeService.parseFormatted`, `CodeService.parseBare`, `InvalidCodeFormatError.constructor` | `projects/meanderaw/meanderaw-core/src/modules/code/code.service.ts:176` |
| `CodeService.map(…)` | 3 | `CodeService.format`, `CodeService.canonicalRotation`, `CodeService.spellDigits` | `projects/meanderaw/meanderaw-core/src/modules/code/code.service.ts:280` |
| `TileService.from(…)` | 2 | `TileService.horizontal`, `TileService.vertical` | `projects/meanderaw/meanderaw-core/src/modules/tile/tile.service.ts:56` |
| `TileService.edges` | 2 | `TileService.map(…)`, `TileService.map(…)` | `projects/meanderaw/meanderaw-core/src/modules/tile/tile.service.ts:68` |
| `SymmetryService.edgePermutation` | 2 | `SymmetryService.from(…)`, `SymmetryService.from(…)` | `projects/meanderaw/meanderaw-core/src/modules/symmetry/symmetry.service.ts:30` |
| `SymmetryService.orbit` | 2 | `SymmetryService.map(…)`, `SymmetryService.elements` | `projects/meanderaw/meanderaw-core/src/modules/symmetry/symmetry.service.ts:85` |
| `SymmetryService.place` | 2 | `TileService.mark`, `SymmetryService.mapColumn` | `projects/meanderaw/meanderaw-core/src/modules/symmetry/symmetry.service.ts:95` |
| `SymmetryService.signature` | 2 | `SymmetryService.flatMap(…)`, `SymmetryService.edgeKey` | `projects/meanderaw/meanderaw-core/src/modules/symmetry/symmetry.service.ts:135` |
| `SymmetryService.canonicalTile` | 2 | `SymmetryService.signature`, `SymmetryService.orbit` | `projects/meanderaw/meanderaw-core/src/modules/symmetry/symmetry.service.ts:171` |
| `SymmetryService.edgeKey` | 2 | `TileService.edges`, `SymmetryService.flatMap(…)` | `projects/meanderaw/meanderaw-core/src/modules/symmetry/symmetry.service.ts:191` |
| `SymmetryService.edgePermutations` | 2 | `SymmetryService.map(…)`, `SymmetryService.elements` | `projects/meanderaw/meanderaw-core/src/modules/symmetry/symmetry.service.ts:203` |
| `CodeService.validateDigits` | 2 | `InvalidCodeLengthError.constructor`, `InvalidCodeCharacterError.constructor` | `projects/meanderaw/meanderaw-core/src/modules/code/code.service.ts:100` |
| `CodeService.spell` | 2 | `CodeService.format`, `CodeService.spellDigits` | `projects/meanderaw/meanderaw-core/src/modules/code/code.service.ts:240` |
| `MatrixService.fromCode` | 2 | `CodeService.parse`, `MatrixService.from(…)` | `projects/meanderaw/meanderaw-core/src/modules/matrix/matrix.service.ts:30` |
| `TileService.blankEdges` | 1 | `TileService.grid` | `projects/meanderaw/meanderaw-core/src/modules/tile/tile.service.ts:36` |
| `TileService.grid` | 1 | `TileService.from(…)` | `projects/meanderaw/meanderaw-core/src/modules/tile/tile.service.ts:38` |
| `TileService.from(…)` | 1 | `TileService.from(…)` | `projects/meanderaw/meanderaw-core/src/modules/tile/tile.service.ts:39` |
| `TileService.build` | 1 | `TileService.from(…)` | `projects/meanderaw/meanderaw-core/src/modules/tile/tile.service.ts:50` |
| `TileService.from(…)` | 1 | `TileService.from(…)` | `projects/meanderaw/meanderaw-core/src/modules/tile/tile.service.ts:55` |
| `TileService.map(…)` | 1 | `TileService.map(…)` | `projects/meanderaw/meanderaw-core/src/modules/tile/tile.service.ts:70` |
| `TileService.map(…)` | 1 | `TileService.map(…)` | `projects/meanderaw/meanderaw-core/src/modules/tile/tile.service.ts:73` |
| `SymmetryService.image` | 1 | `SymmetryService.mapColumn` | `projects/meanderaw/meanderaw-core/src/modules/symmetry/symmetry.service.ts:37` |
| `SymmetryService.from(…)` | 1 | `SymmetryService.image` | `projects/meanderaw/meanderaw-core/src/modules/symmetry/symmetry.service.ts:50` |
| `SymmetryService.from(…)` | 1 | `SymmetryService.image` | `projects/meanderaw/meanderaw-core/src/modules/symmetry/symmetry.service.ts:53` |
| `SymmetryService.elements` | 1 | `SymmetryService.from(…)` | `projects/meanderaw/meanderaw-core/src/modules/symmetry/symmetry.service.ts:63` |
| `SymmetryService.from(…)` | 1 | `SymmetryService.flatMap(…)` | `projects/meanderaw/meanderaw-core/src/modules/symmetry/symmetry.service.ts:64` |
| `SymmetryService.flatMap(…)` | 1 | `SymmetryService.map(…)` | `projects/meanderaw/meanderaw-core/src/modules/symmetry/symmetry.service.ts:65` |
| `SymmetryService.map(…)` | 1 | `SymmetryService.transform` | `projects/meanderaw/meanderaw-core/src/modules/symmetry/symmetry.service.ts:86` |
| `SymmetryService.flatMap(…)` | 1 | `SymmetryService.map(…)` | `projects/meanderaw/meanderaw-core/src/modules/symmetry/symmetry.service.ts:137` |
| `SymmetryService.map(…)` | 1 | `SymmetryService.rank` | `projects/meanderaw/meanderaw-core/src/modules/symmetry/symmetry.service.ts:137` |
| `SymmetryService.flatMap(…)` | 1 | `SymmetryService.map(…)` | `projects/meanderaw/meanderaw-core/src/modules/symmetry/symmetry.service.ts:195` |
| `SymmetryService.map(…)` | 1 | `SymmetryService.edgePermutation` | `projects/meanderaw/meanderaw-core/src/modules/symmetry/symmetry.service.ts:204` |
| `SymmetryService.reflections` | 1 | `SymmetryService.transform` | `projects/meanderaw/meanderaw-core/src/modules/symmetry/symmetry.service.ts:213` |
| `CodeService.parseBare` | 1 | `CodeService.validateDigits` | `projects/meanderaw/meanderaw-core/src/modules/code/code.service.ts:65` |
| `CodeService.parseFormatted` | 1 | `CodeService.validateDigits` | `projects/meanderaw/meanderaw-core/src/modules/code/code.service.ts:77` |
| `CodeService.anonymous` | 1 | `CodeService.from(…)` | `projects/meanderaw/meanderaw-core/src/modules/code/code.service.ts:121` |
| `CodeService.from(…)` | 1 | `CodeService.rotate` | `projects/meanderaw/meanderaw-core/src/modules/code/code.service.ts:122` |
| `CodeService.directionsAt` | 1 | `CodeService.decode` | `projects/meanderaw/meanderaw-core/src/modules/code/code.service.ts:147` |
| `CodeService.reduceToUnit` | 1 | `CodeService.isRepeatingUnit` | `projects/meanderaw/meanderaw-core/src/modules/code/code.service.ts:193` |
| `CodeService.rotate` | 1 | `CodeService.from(…)` | `projects/meanderaw/meanderaw-core/src/modules/code/code.service.ts:223` |
| `CodeService.spellDigits` | 1 | `CodeService.flatMap(…)` | `projects/meanderaw/meanderaw-core/src/modules/code/code.service.ts:253` |
| `CodeService.flatMap(…)` | 1 | `CodeService.map(…)` | `projects/meanderaw/meanderaw-core/src/modules/code/code.service.ts:255` |
| `CodeService.tile` | 1 | `CodeService.from(…)` | `projects/meanderaw/meanderaw-core/src/modules/code/code.service.ts:299` |
| `CodeService.from(…)` | 1 | `CodeService.from(…)` | `projects/meanderaw/meanderaw-core/src/modules/code/code.service.ts:304` |
| `CodeService.from(…)` | 1 | `CodeService.directionsAt` | `projects/meanderaw/meanderaw-core/src/modules/code/code.service.ts:305` |
| `GeometryService.borderPath` | 1 | `GeometryService.formatCoordinate` | `projects/meanderaw/meanderaw-core/src/modules/geometry/geometry.service.ts:30` |
| `SvgService.render` | 1 | `SvgService.map(…)` | `projects/meanderaw/meanderaw-core/src/modules/svg/svg.service.ts:27` |
| `DrawingService.dotSquare` | 1 | `DrawingService.format` | `projects/meanderaw/meanderaw-core/src/modules/drawing/drawing.service.ts:75` |
| `DrawingService.format` | 1 | `GeometryService.formatCoordinate` | `projects/meanderaw/meanderaw-core/src/modules/drawing/drawing.service.ts:86` |
| `DrawingService.pointSegments` | 1 | `DrawingService.format` | `projects/meanderaw/meanderaw-core/src/modules/drawing/drawing.service.ts:96` |
| `MatrixService.from(…)` | 1 | `MatrixService.from(…)` | `projects/meanderaw/meanderaw-core/src/modules/matrix/matrix.service.ts:38` |
| `MatrixService.from(…)` | 1 | `CodeService.directionsAt` | `projects/meanderaw/meanderaw-core/src/modules/matrix/matrix.service.ts:39` |

</details>
<!-- callidescope:end -->
