<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/meanderaw/meanderaw-core`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 105 |
| Files | 35 |
| Calls traced | 124 |
| Call stacks | 8 |
| Deepest stack | 9 |
| Stacks through recursion | 0 |
| Unfollowable calls | 6 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 17 |
| `maximumCallableBreadth` | none |

### Call stacks (depth)

**1. `CodeService.spellCanonical`** — depth 9 · orphan-root

```text
🚀 CodeService.spellCanonical(tile: Tile, repeats?: number): string [projects/meanderaw/meanderaw-core/src/modules/code/code.service.ts:253]
   ↳ The Code every tile in a symmetry class shares: {@link spell} of the canonical member.
  └─> SymmetryService.canonicalTile(tile: Tile): Tile [projects/meanderaw/meanderaw-core/src/modules/symmetry/symmetry.service.ts:171]
     ↳ The one tile of a symmetry class the corpus draws. The choice is made by {@link rank}.
    └─> SymmetryService.orbit(tile: Tile): Tile[] [projects/meanderaw/meanderaw-core/src/modules/symmetry/symmetry.service.ts:85]
       ↳ Every tile the symmetry group maps `tile` to, itself included, with duplicates left in.
      └─> SymmetryService.map(…)(element: TransformChoice): Tile [projects/meanderaw/meanderaw-core/src/modules/symmetry/symmetry.service.ts:86]
        └─> SymmetryService.transform(tile: Tile, options: TransformChoice): Tile [projects/meanderaw/meanderaw-core/src/modules/symmetry/symmetry.service.ts:144]
           ↳ The tile one group element maps `tile` to.
          └─> TileService.blankEdges(shape: TileShape): EdgesDraft [projects/meanderaw/meanderaw-core/src/modules/tile/tile.service.ts:117]
             ↳ A tile's worth of unset edges, ready to be marked one at a time and handed to {@link build}.
            └─> TileService.grid(rowCount: number): boolean[][] [projects/meanderaw/meanderaw-core/src/modules/tile/tile.service.ts:119]
              └─> TileService.from(…)(): boolean[] [projects/meanderaw/meanderaw-core/src/modules/tile/tile.service.ts:120]
                └─> TileService.from(…)(): boolean [projects/meanderaw/meanderaw-core/src/modules/tile/tile.service.ts:121]
```

**2. `SymmetryService.variants`** — depth 8 · orphan-root

```text
🚀 SymmetryService.variants(tile: Tile): Tile[] [projects/meanderaw/meanderaw-core/src/modules/symmetry/symmetry.service.ts:225]
   ↳ Every distinct tile drawing the same pattern as `tile`, itself included.
  └─> SymmetryService.orbit(tile: Tile): Tile[] [projects/meanderaw/meanderaw-core/src/modules/symmetry/symmetry.service.ts:85]
     ↳ Every tile the symmetry group maps `tile` to, itself included, with duplicates left in.
    └─> SymmetryService.map(…)(element: TransformChoice): Tile [projects/meanderaw/meanderaw-core/src/modules/symmetry/symmetry.service.ts:86]
      └─> SymmetryService.transform(tile: Tile, options: TransformChoice): Tile [projects/meanderaw/meanderaw-core/src/modules/symmetry/symmetry.service.ts:144]
         ↳ The tile one group element maps `tile` to.
        └─> TileService.blankEdges(shape: TileShape): EdgesDraft [projects/meanderaw/meanderaw-core/src/modules/tile/tile.service.ts:117]
           ↳ A tile's worth of unset edges, ready to be marked one at a time and handed to {@link build}.
          └─> TileService.grid(rowCount: number): boolean[][] [projects/meanderaw/meanderaw-core/src/modules/tile/tile.service.ts:119]
            └─> TileService.from(…)(): boolean[] [projects/meanderaw/meanderaw-core/src/modules/tile/tile.service.ts:120]
              └─> TileService.from(…)(): boolean [projects/meanderaw/meanderaw-core/src/modules/tile/tile.service.ts:121]
```

**3. `TileService.assertWellFormed`** — depth ≥ 4 · orphan-root

```text
🚀 TileService.assertWellFormed(tile: Tile): void [projects/meanderaw/meanderaw-core/src/modules/tile/tile.service.ts:94]
   ↳ Refuses a grid of direction bits that is not a tile. Its east-west wrap makes a tile join with its next repeat.
  └─> TileService.assertPointAgrees(tile: Tile, row: number, column: number): void [projects/meanderaw/meanderaw-core/src/modules/tile/tile.service.ts:36]
     ↳ Refuses one point whose bits disagree with its neighbors'. Called only from {@link assertWellFormed}.
    └─> TileService.assertPointJoinsBelow(point: Directions, below: Directions | undefined, at: TilePoint): void [projects/meanderaw/meanderaw-core/src/modules/tile/tile.service.ts:58]
       ↳ Refuses one point whose southward bit the point below does not answer, or whose north is claimed where the cap tick…
      └─> MalformedTileError.constructor(reason: string): MalformedTileError [projects/meanderaw/meanderaw-core/src/modules/tile/tile.constants.ts:19]
```

<details>
<summary>5 more call stacks</summary>

**4. `CodeService.anonymous`** — depth 4 · orphan-root

```text
🚀 CodeService.anonymous(c: CodeObject): CodeObject[] [projects/meanderaw/meanderaw-core/src/modules/code/code.service.ts:121]
  └─> CodeService.from(…)(_: unknown, index: number): CodeObject [projects/meanderaw/meanderaw-core/src/modules/code/code.service.ts:122]
    └─> CodeService.rotate(code: CodeObject, shift: number): CodeObject [projects/meanderaw/meanderaw-core/src/modules/code/code.service.ts:223]
       ↳ The Code shifted `shift` columns west, wrapping each row. A shift rotates the repeat without changing the pattern.
      └─> CodeService.from(…)(_unused: unknown, row: number): string [projects/meanderaw/meanderaw-core/src/modules/code/code.service.ts:226]
```

**5. `MatrixService.submatrices`** — depth 4 · orphan-root

```text
🚀 MatrixService.submatrices(matrix: Matrix, height: number, width: number): Submatrix[] [projects/meanderaw/meanderaw-core/src/modules/matrix/matrix.service.ts:118]
   ↳ Extracts sliding submatrix kernels of size `height x width` over the matrix with horizontal column wrapping.
  └─> MatrixService.extractSubmatrix(…): MatrixPoint[][] [projects/meanderaw/meanderaw-core/src/modules/matrix/matrix.service.ts:33]
     ↳ Extracts a 2D submatrix kernel starting at the given origin with the specified size.
    └─> MatrixService.from(…)(_unusedRow: unknown, deltaRow: number): MatrixPoint[] [projects/meanderaw/meanderaw-core/src/modules/matrix/matrix.service.ts:42]
      └─> MatrixService.from(…)(_unusedColumn: unknown, deltaColumn: number): MatrixPoint [projects/meanderaw/meanderaw-core/src/modules/matrix/matrix.service.ts:47]
```

**6. `MatrixService.toCode`** — depth 3 · orphan-root

```text
🚀 MatrixService.toCode(matrix: Matrix, repeats?: number): Code [projects/meanderaw/meanderaw-core/src/modules/matrix/matrix.service.ts:156]
   ↳ Encodes a 2D Matrix back into a formatted meander Code string.
  └─> MatrixService.flatMap(…)(this: undefined, row: readonly MatrixPoint[]): string[] [projects/meanderaw/meanderaw-core/src/modules/matrix/matrix.service.ts:165]
    └─> MatrixService.map(…)(point: MatrixPoint): string [projects/meanderaw/meanderaw-core/src/modules/matrix/matrix.service.ts:166]
```

**7. `TileService.isBare`** — depth 2 · orphan-root

```text
🚀 TileService.isBare(directions: Directions): boolean [projects/meanderaw/meanderaw-core/src/modules/tile/tile.service.ts:188]
   ↳ Whether a point carries no ink at all, and so draws a dot.
  └─> TileService.degree(directions: Directions): number [projects/meanderaw/meanderaw-core/src/modules/tile/tile.service.ts:152]
     ↳ A point's degree: how many of its four direction bits are set. A dot is 0, a corner 2, a crossing 4.
```

**8. `MatrixService.rotate`** — depth 2 · orphan-root

```text
🚀 MatrixService.rotate(matrix: Matrix, step: number): Matrix [projects/meanderaw/meanderaw-core/src/modules/matrix/matrix.service.ts:100]
   ↳ Shifts/rotates columns of the matrix by `step` positions westward with cyclic column wrapping.
  └─> MatrixService.map(…)(row: readonly MatrixPoint[]): MatrixPoint[] [projects/meanderaw/meanderaw-core/src/modules/matrix/matrix.service.ts:112]
```

</details>

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `DrawingService.render` | 5 | `GeometryService.compute`, `DrawingService.codeInk`, `GeometryService.borderPath`, `SvgService.render`, `DrawingService.format` | `projects/meanderaw/meanderaw-core/src/modules/drawing/drawing.service.ts:120` |
| `SymmetryService.transform` | 4 | `TileService.edges`, `TileService.blankEdges`, `SymmetryService.place`, `TileService.build` | `projects/meanderaw/meanderaw-core/src/modules/symmetry/symmetry.service.ts:144` |
| `CodeService.symmetricalCodes` | 4 | `CodeService.format`, `CodeService.map(…)`, `SymmetryService.reflections`, `CodeService.tile` | `projects/meanderaw/meanderaw-core/src/modules/code/code.service.ts:280` |

<details>
<summary>66 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `DrawingService.codeInk` | 4 | `CodeService.directionsAt`, `DrawingService.isBare`, `DrawingService.dotSquare`, `DrawingService.pointSegments` | `projects/meanderaw/meanderaw-core/src/modules/drawing/drawing.service.ts:38` |
| `CodeService.parse` | 3 | `CodeService.parseFormatted`, `CodeService.parseBare`, `InvalidCodeFormatError.constructor` | `projects/meanderaw/meanderaw-core/src/modules/code/code.service.ts:176` |
| `CodeService.map(…)` | 3 | `CodeService.format`, `CodeService.canonicalRotation`, `CodeService.spellDigits` | `projects/meanderaw/meanderaw-core/src/modules/code/code.service.ts:288` |
| `TileService.assertPointAgrees` | 2 | `MalformedTileError.constructor`, `TileService.assertPointJoinsBelow` | `projects/meanderaw/meanderaw-core/src/modules/tile/tile.service.ts:36` |
| `TileService.assertWellFormed` | 2 | `MalformedTileError.constructor`, `TileService.assertPointAgrees` | `projects/meanderaw/meanderaw-core/src/modules/tile/tile.service.ts:94` |
| `TileService.from(…)` | 2 | `TileService.horizontal`, `TileService.vertical` | `projects/meanderaw/meanderaw-core/src/modules/tile/tile.service.ts:137` |
| `TileService.edges` | 2 | `TileService.map(…)`, `TileService.map(…)` | `projects/meanderaw/meanderaw-core/src/modules/tile/tile.service.ts:162` |
| `SymmetryService.edgePermutation` | 2 | `SymmetryService.from(…)`, `SymmetryService.from(…)` | `projects/meanderaw/meanderaw-core/src/modules/symmetry/symmetry.service.ts:30` |
| `SymmetryService.orbit` | 2 | `SymmetryService.map(…)`, `SymmetryService.elements` | `projects/meanderaw/meanderaw-core/src/modules/symmetry/symmetry.service.ts:85` |
| `SymmetryService.place` | 2 | `TileService.mark`, `SymmetryService.mapColumn` | `projects/meanderaw/meanderaw-core/src/modules/symmetry/symmetry.service.ts:95` |
| `SymmetryService.signature` | 2 | `SymmetryService.flatMap(…)`, `SymmetryService.edgeKey` | `projects/meanderaw/meanderaw-core/src/modules/symmetry/symmetry.service.ts:135` |
| `SymmetryService.canonicalTile` | 2 | `SymmetryService.signature`, `SymmetryService.orbit` | `projects/meanderaw/meanderaw-core/src/modules/symmetry/symmetry.service.ts:171` |
| `SymmetryService.edgeKey` | 2 | `TileService.edges`, `SymmetryService.flatMap(…)` | `projects/meanderaw/meanderaw-core/src/modules/symmetry/symmetry.service.ts:191` |
| `SymmetryService.edgePermutations` | 2 | `SymmetryService.map(…)`, `SymmetryService.elements` | `projects/meanderaw/meanderaw-core/src/modules/symmetry/symmetry.service.ts:203` |
| `SymmetryService.variants` | 2 | `SymmetryService.orbit`, `SymmetryService.edgeKey` | `projects/meanderaw/meanderaw-core/src/modules/symmetry/symmetry.service.ts:225` |
| `CodeService.validateDigits` | 2 | `InvalidCodeLengthError.constructor`, `InvalidCodeCharacterError.constructor` | `projects/meanderaw/meanderaw-core/src/modules/code/code.service.ts:100` |
| `CodeService.spell` | 2 | `CodeService.format`, `CodeService.spellDigits` | `projects/meanderaw/meanderaw-core/src/modules/code/code.service.ts:240` |
| `CodeService.spellCanonical` | 2 | `CodeService.spell`, `SymmetryService.canonicalTile` | `projects/meanderaw/meanderaw-core/src/modules/code/code.service.ts:253` |
| `MatrixService.fromCode` | 2 | `CodeService.parse`, `MatrixService.from(…)` | `projects/meanderaw/meanderaw-core/src/modules/matrix/matrix.service.ts:65` |
| `MatrixService.toCode` | 2 | `MatrixService.flatMap(…)`, `CodeService.format` | `projects/meanderaw/meanderaw-core/src/modules/matrix/matrix.service.ts:156` |
| `TileService.assertPointJoinsBelow` | 1 | `MalformedTileError.constructor` | `projects/meanderaw/meanderaw-core/src/modules/tile/tile.service.ts:58` |
| `TileService.blankEdges` | 1 | `TileService.grid` | `projects/meanderaw/meanderaw-core/src/modules/tile/tile.service.ts:117` |
| `TileService.grid` | 1 | `TileService.from(…)` | `projects/meanderaw/meanderaw-core/src/modules/tile/tile.service.ts:119` |
| `TileService.from(…)` | 1 | `TileService.from(…)` | `projects/meanderaw/meanderaw-core/src/modules/tile/tile.service.ts:120` |
| `TileService.build` | 1 | `TileService.from(…)` | `projects/meanderaw/meanderaw-core/src/modules/tile/tile.service.ts:131` |
| `TileService.from(…)` | 1 | `TileService.from(…)` | `projects/meanderaw/meanderaw-core/src/modules/tile/tile.service.ts:136` |
| `TileService.map(…)` | 1 | `TileService.map(…)` | `projects/meanderaw/meanderaw-core/src/modules/tile/tile.service.ts:164` |
| `TileService.map(…)` | 1 | `TileService.map(…)` | `projects/meanderaw/meanderaw-core/src/modules/tile/tile.service.ts:167` |
| `TileService.incidentEdges` | 1 | `TileService.degree` | `projects/meanderaw/meanderaw-core/src/modules/tile/tile.service.ts:175` |
| `TileService.isBare` | 1 | `TileService.degree` | `projects/meanderaw/meanderaw-core/src/modules/tile/tile.service.ts:188` |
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
| `CodeService.spellDigits` | 1 | `CodeService.flatMap(…)` | `projects/meanderaw/meanderaw-core/src/modules/code/code.service.ts:261` |
| `CodeService.flatMap(…)` | 1 | `CodeService.map(…)` | `projects/meanderaw/meanderaw-core/src/modules/code/code.service.ts:263` |
| `CodeService.tile` | 1 | `CodeService.from(…)` | `projects/meanderaw/meanderaw-core/src/modules/code/code.service.ts:307` |
| `CodeService.from(…)` | 1 | `CodeService.from(…)` | `projects/meanderaw/meanderaw-core/src/modules/code/code.service.ts:312` |
| `CodeService.from(…)` | 1 | `CodeService.directionsAt` | `projects/meanderaw/meanderaw-core/src/modules/code/code.service.ts:313` |
| `GeometryService.borderPath` | 1 | `GeometryService.formatCoordinate` | `projects/meanderaw/meanderaw-core/src/modules/geometry/geometry.service.ts:30` |
| `SvgService.render` | 1 | `SvgService.map(…)` | `projects/meanderaw/meanderaw-core/src/modules/svg/svg.service.ts:27` |
| `DrawingService.dotSquare` | 1 | `DrawingService.format` | `projects/meanderaw/meanderaw-core/src/modules/drawing/drawing.service.ts:75` |
| `DrawingService.format` | 1 | `GeometryService.formatCoordinate` | `projects/meanderaw/meanderaw-core/src/modules/drawing/drawing.service.ts:86` |
| `DrawingService.pointSegments` | 1 | `DrawingService.format` | `projects/meanderaw/meanderaw-core/src/modules/drawing/drawing.service.ts:96` |
| `MatrixService.extractSubmatrix` | 1 | `MatrixService.from(…)` | `projects/meanderaw/meanderaw-core/src/modules/matrix/matrix.service.ts:33` |
| `MatrixService.from(…)` | 1 | `MatrixService.from(…)` | `projects/meanderaw/meanderaw-core/src/modules/matrix/matrix.service.ts:42` |
| `MatrixService.from(…)` | 1 | `MatrixService.from(…)` | `projects/meanderaw/meanderaw-core/src/modules/matrix/matrix.service.ts:73` |
| `MatrixService.from(…)` | 1 | `CodeService.directionsAt` | `projects/meanderaw/meanderaw-core/src/modules/matrix/matrix.service.ts:74` |
| `MatrixService.rotate` | 1 | `MatrixService.map(…)` | `projects/meanderaw/meanderaw-core/src/modules/matrix/matrix.service.ts:100` |
| `MatrixService.submatrices` | 1 | `MatrixService.extractSubmatrix` | `projects/meanderaw/meanderaw-core/src/modules/matrix/matrix.service.ts:118` |
| `MatrixService.flatMap(…)` | 1 | `MatrixService.map(…)` | `projects/meanderaw/meanderaw-core/src/modules/matrix/matrix.service.ts:165` |

</details>
<!-- callidescope:end -->
