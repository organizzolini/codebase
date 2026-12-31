<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/meanderaw/meanderaw-core`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 86 |
| Files | 33 |
| Calls traced | 103 |
| Call stacks | 20 |
| Deepest stack | 8 |
| Stacks through recursion | 0 |
| Unfollowable calls | 5 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 17 |
| `maximumCallableBreadth` | 8 |

### Call stacks (depth)

**1. `SymmetryService.canonicalTile`** — depth 8 · exported

```text
🚀 SymmetryService.canonicalTile(tile: Tile): Tile [projects/meanderaw/meanderaw-core/src/modules/symmetry/symmetry.service.ts:171]
   ↳ The one tile of a symmetry class the corpus draws. The choice is made by {@link rank}.
  └─> SymmetryService.orbit(tile: Tile): Tile[] [projects/meanderaw/meanderaw-core/src/modules/symmetry/symmetry.service.ts:85]
     ↳ Every tile the symmetry group maps `tile` to, itself included, with duplicates left in.
    └─> SymmetryService.map(…)(element: TransformChoice): Tile [projects/meanderaw/meanderaw-core/src/modules/symmetry/symmetry.service.ts:86]
      └─> SymmetryService.transform(tile: Tile, options: TransformChoice): Tile [projects/meanderaw/meanderaw-core/src/modules/symmetry/symmetry.service.ts:144]
         ↳ The tile one group element maps `tile` to.
        └─> TileService.blankEdges(shape: TileShape): EdgesDraft [projects/meanderaw/meanderaw-core/src/modules/tile/tile.service.ts:36]
           ↳ A tile's worth of unset edges, ready to be marked one at a time and handed to {@link build}.
          └─> TileService.grid(rowCount: number): boolean[][] [projects/meanderaw/meanderaw-core/src/modules/tile/tile.service.ts:38]
            └─> TileService.from(…)(): boolean[] [projects/meanderaw/meanderaw-core/src/modules/tile/tile.service.ts:39]
              └─> TileService.from(…)(): boolean [projects/meanderaw/meanderaw-core/src/modules/tile/tile.service.ts:40]
```

**2. `CodeService.symmetricalCodes`** — depth ≥ 7 · exported

```text
🚀 CodeService.symmetricalCodes(…): string[] [projects/meanderaw/meanderaw-core/src/modules/code/code.service.ts:272]
   ↳ The Codes of `code`'s other symmetry-class members, each at its canonical rotation, sorted.
  └─> SymmetryService.reflections(tile: Tile): Tile[] [projects/meanderaw/meanderaw-core/src/modules/symmetry/symmetry.service.ts:213]
     ↳ The tiles a mirror, a flip, and both map `tile` to, with no shift. Codes already fold shifts.
    └─> SymmetryService.transform(tile: Tile, options: TransformChoice): Tile [projects/meanderaw/meanderaw-core/src/modules/symmetry/symmetry.service.ts:144]
       ↳ The tile one group element maps `tile` to.
      └─> TileService.blankEdges(shape: TileShape): EdgesDraft [projects/meanderaw/meanderaw-core/src/modules/tile/tile.service.ts:36]
         ↳ A tile's worth of unset edges, ready to be marked one at a time and handed to {@link build}.
        └─> TileService.grid(rowCount: number): boolean[][] [projects/meanderaw/meanderaw-core/src/modules/tile/tile.service.ts:38]
          └─> TileService.from(…)(): boolean[] [projects/meanderaw/meanderaw-core/src/modules/tile/tile.service.ts:39]
            └─> TileService.from(…)(): boolean [projects/meanderaw/meanderaw-core/src/modules/tile/tile.service.ts:40]
```

**3. `SymmetryService.edgePermutations`** — depth 6 · exported

```text
🚀 SymmetryService.edgePermutations(shape: TileShape): number[][] [projects/meanderaw/meanderaw-core/src/modules/symmetry/symmetry.service.ts:203]
   ↳ Every group element as a permutation of a shape's edges in {@link edgeKey} order, so a bitmask needs no tile per…
  └─> SymmetryService.map(…)(element: TransformChoice): number[] [projects/meanderaw/meanderaw-core/src/modules/symmetry/symmetry.service.ts:204]
    └─> SymmetryService.edgePermutation(shape: TileShape, element: TransformChoice): number[] [projects/meanderaw/meanderaw-core/src/modules/symmetry/symmetry.service.ts:30]
       ↳ Where one group element sends each of a shape's edges, in {@link edgeKey} order.
      └─> SymmetryService.from(…)(_edge: unknown, ordinal: number): number [projects/meanderaw/meanderaw-core/src/modules/symmetry/symmetry.service.ts:50]
        └─> SymmetryService.image(ordinal: number, isHorizontal: boolean): number [projects/meanderaw/meanderaw-core/src/modules/symmetry/symmetry.service.ts:37]
          └─> SymmetryService.mapColumn(column: number, options: Transform): number [projects/meanderaw/meanderaw-core/src/modules/symmetry/symmetry.service.ts:75]
             ↳ Where an edge's column lands under one group element. A mirror moves an eastward edge one column back.
```

<details>
<summary>17 more call stacks</summary>

**4. `SymmetryService.reflections`** — depth 6 · exported

```text
🚀 SymmetryService.reflections(tile: Tile): Tile[] [projects/meanderaw/meanderaw-core/src/modules/symmetry/symmetry.service.ts:213]
   ↳ The tiles a mirror, a flip, and both map `tile` to, with no shift. Codes already fold shifts.
  └─> SymmetryService.transform(tile: Tile, options: TransformChoice): Tile [projects/meanderaw/meanderaw-core/src/modules/symmetry/symmetry.service.ts:144]
     ↳ The tile one group element maps `tile` to.
    └─> TileService.blankEdges(shape: TileShape): EdgesDraft [projects/meanderaw/meanderaw-core/src/modules/tile/tile.service.ts:36]
       ↳ A tile's worth of unset edges, ready to be marked one at a time and handed to {@link build}.
      └─> TileService.grid(rowCount: number): boolean[][] [projects/meanderaw/meanderaw-core/src/modules/tile/tile.service.ts:38]
        └─> TileService.from(…)(): boolean[] [projects/meanderaw/meanderaw-core/src/modules/tile/tile.service.ts:39]
          └─> TileService.from(…)(): boolean [projects/meanderaw/meanderaw-core/src/modules/tile/tile.service.ts:40]
```

**5. `CodeService.tile`** — depth 5 · exported

```text
🚀 CodeService.tile(code: CodeObject): Tile [projects/meanderaw/meanderaw-core/src/modules/code/code.service.ts:299]
   ↳ The tile a Code names: {@link spell} read backwards.
  └─> CodeService.from(…)(_row: unknown, row: number): Directions[] [projects/meanderaw/meanderaw-core/src/modules/code/code.service.ts:304]
    └─> CodeService.from(…)(_column: unknown, column: number): Directions [projects/meanderaw/meanderaw-core/src/modules/code/code.service.ts:305]
      └─> CodeService.directionsAt(code: CodeObject, row: number, column: number): Directions [projects/meanderaw/meanderaw-core/src/modules/code/code.service.ts:147]
         ↳ The four direction bits at `(row, column)`, read off the single character there.
        └─> CodeService.decode(value: number): Directions [projects/meanderaw/meanderaw-core/src/modules/code/code.service.ts:40]
           ↳ One digit's four direction bits, worth `8` north, `4` south, `2` east, `1` west.
```

**6. `DrawingService.render`** — depth 5 · exported

```text
🚀 DrawingService.render(code: CodeObject): string [projects/meanderaw/meanderaw-core/src/modules/drawing/drawing.service.ts:120]
   ↳ Renders a Code to a complete SVG document: `rows` units tall, `columns` units wide, with no repeat since a Code names…
  └─> DrawingService.codeInk(geometry: Geometry, code: CodeObject): { dots: string[]; edges: string; } [projects/meanderaw/meanderaw-core/src/modules/drawing/drawing.service.ts:38]
     ↳ The stroked edges and the filled dot squares every point of the Code draws, in reading order.
    └─> DrawingService.dotSquare(geometry: Geometry, origin: CanvasPoint): string [projects/meanderaw/meanderaw-core/src/modules/drawing/drawing.service.ts:75]
       ↳ The path data of a filled square of the stroke width, centered on a point.
      └─> DrawingService.format(value: number): string [projects/meanderaw/meanderaw-core/src/modules/drawing/drawing.service.ts:86]
         ↳ Rounds and trims one pixel coordinate for interpolation into path data.
        └─> GeometryService.formatCoordinate(value: number): string [projects/meanderaw/meanderaw-core/src/modules/geometry/geometry.service.ts:52]
           ↳ Rounds a coordinate to five decimal places and trims any trailing zeros.
```

**7. `MatrixService.fromCode`** — depth ≥ 5 · exported

```text
🚀 MatrixService.fromCode(code: Code | CodeObject, rows?: number, columns?: number): Matrix [projects/meanderaw/meanderaw-core/src/modules/matrix/matrix.service.ts:30]
   ↳ Converts a meander Code string (self-contained formatted or bare hexadecimal digits with dimensions) or a `CodeObject`…
  └─> CodeService.parse(code: Code, rows?: number, columns?: number): CodeObject [projects/meanderaw/meanderaw-core/src/modules/code/code.service.ts:176]
     ↳ Reads `code` as a self-contained string or bare hexadecimal digits at `rows` and `columns`, refusing a length or…
    └─> CodeService.parseFormatted(match: RegExpExecArray): CodeObject [projects/meanderaw/meanderaw-core/src/modules/code/code.service.ts:77]
       ↳ Parses a self-contained code string match into a `CodeObject`.
      └─> CodeService.validateDigits(digits: string, rows: number, columns: number): void [projects/meanderaw/meanderaw-core/src/modules/code/code.service.ts:100]
         ↳ Validates that digits match expected length for the shape and are valid hexadecimal.
        └─> InvalidCodeLengthError.constructor(code: string, rows: number, columns: number): InvalidCodeLengthError [projects/meanderaw/meanderaw-core/src/modules/code/code.constants.ts:49]
```

**8. `TileService.blankEdges`** — depth 4 · exported

```text
🚀 TileService.blankEdges(shape: TileShape): EdgesDraft [projects/meanderaw/meanderaw-core/src/modules/tile/tile.service.ts:36]
   ↳ A tile's worth of unset edges, ready to be marked one at a time and handed to {@link build}.
  └─> TileService.grid(rowCount: number): boolean[][] [projects/meanderaw/meanderaw-core/src/modules/tile/tile.service.ts:38]
    └─> TileService.from(…)(): boolean[] [projects/meanderaw/meanderaw-core/src/modules/tile/tile.service.ts:39]
      └─> TileService.from(…)(): boolean [projects/meanderaw/meanderaw-core/src/modules/tile/tile.service.ts:40]
```

**9. `TileService.build`** — depth 4 · exported

```text
🚀 TileService.build(shape: TileShape, edges: Edges): Tile [projects/meanderaw/meanderaw-core/src/modules/tile/tile.service.ts:50]
   ↳ The tile a set of edges draws, each point's four bits derived from its neighbors' edges.
  └─> TileService.from(…)(…): { east: boolean; north: boolean; south: boolean; west: boolean; }[] [projects/meanderaw/meanderaw-core/src/modules/tile/tile.service.ts:55]
    └─> TileService.from(…)(…): { east: boolean; north: boolean; south: boolean; west: boolean; } [projects/meanderaw/meanderaw-core/src/modules/tile/tile.service.ts:56]
      └─> TileService.horizontal(edges: Edges, row: number, column: number): boolean [projects/meanderaw/meanderaw-core/src/modules/tile/tile.service.ts:24]
         ↳ Whether the eastward edge leaving `(row, column)` is set, reading a row or column the tile does not have as unset.
```

**10. `SymmetryService.edgeKey`** — depth 4 · exported

```text
🚀 SymmetryService.edgeKey(tile: Tile): string [projects/meanderaw/meanderaw-core/src/modules/symmetry/symmetry.service.ts:191]
   ↳ A tile's edges as a bit string, eastward then southward, in reading order. Not how a drawing is named.
  └─> TileService.edges(tile: Tile): Edges [projects/meanderaw/meanderaw-core/src/modules/tile/tile.service.ts:68]
     ↳ A tile's edges, each held once, at the point that owns it.
    └─> TileService.map(…)(row: readonly Directions[]): boolean[] [projects/meanderaw/meanderaw-core/src/modules/tile/tile.service.ts:70]
      └─> TileService.map(…)({ east }: Directions): boolean [projects/meanderaw/meanderaw-core/src/modules/tile/tile.service.ts:70]
```

**11. `CodeService.parse`** — depth ≥ 4 · exported

```text
🚀 CodeService.parse(code: Code, rows?: number, columns?: number): CodeObject [projects/meanderaw/meanderaw-core/src/modules/code/code.service.ts:176]
   ↳ Reads `code` as a self-contained string or bare hexadecimal digits at `rows` and `columns`, refusing a length or…
  └─> CodeService.parseFormatted(match: RegExpExecArray): CodeObject [projects/meanderaw/meanderaw-core/src/modules/code/code.service.ts:77]
     ↳ Parses a self-contained code string match into a `CodeObject`.
    └─> CodeService.validateDigits(digits: string, rows: number, columns: number): void [projects/meanderaw/meanderaw-core/src/modules/code/code.service.ts:100]
       ↳ Validates that digits match expected length for the shape and are valid hexadecimal.
      └─> InvalidCodeLengthError.constructor(code: string, rows: number, columns: number): InvalidCodeLengthError [projects/meanderaw/meanderaw-core/src/modules/code/code.constants.ts:49]
```

**12. `CodeService.spell`** — depth 4 · exported

```text
🚀 CodeService.spell(tile: Tile, repeats?: number): string [projects/meanderaw/meanderaw-core/src/modules/code/code.service.ts:240]
   ↳ Names a tile as a self-contained Code string in the format `{columns}x{rows}y{digits}r{repeats}`: its {@link…
  └─> CodeService.spellDigits(tile: Tile): string [projects/meanderaw/meanderaw-core/src/modules/code/code.service.ts:253]
     ↳ The tile's digits: one lowercase hexadecimal character per point in reading order, worth 8 north, 4 south, 2 east and 1…
    └─> CodeService.flatMap(…)(this: undefined, row: readonly Directions[]): string[] [projects/meanderaw/meanderaw-core/src/modules/code/code.service.ts:255]
      └─> CodeService.map(…)(point: Directions): string [projects/meanderaw/meanderaw-core/src/modules/code/code.service.ts:256]
```

**13. `CodeService.anonymous`** — depth 4 · orphan-root

```text
🚀 CodeService.anonymous(c: CodeObject): CodeObject[] [projects/meanderaw/meanderaw-core/src/modules/code/code.service.ts:121]
  └─> CodeService.from(…)(_: unknown, index: number): CodeObject [projects/meanderaw/meanderaw-core/src/modules/code/code.service.ts:122]
    └─> CodeService.rotate(code: CodeObject, shift: number): CodeObject [projects/meanderaw/meanderaw-core/src/modules/code/code.service.ts:223]
       ↳ The Code shifted `shift` columns west, wrapping each row. A shift rotates the repeat without changing the pattern.
      └─> CodeService.from(…)(_unused: unknown, row: number): string [projects/meanderaw/meanderaw-core/src/modules/code/code.service.ts:226]
```

**14. `TileService.edges`** — depth 3 · exported

```text
🚀 TileService.edges(tile: Tile): Edges [projects/meanderaw/meanderaw-core/src/modules/tile/tile.service.ts:68]
   ↳ A tile's edges, each held once, at the point that owns it.
  └─> TileService.map(…)(row: readonly Directions[]): boolean[] [projects/meanderaw/meanderaw-core/src/modules/tile/tile.service.ts:70]
    └─> TileService.map(…)({ east }: Directions): boolean [projects/meanderaw/meanderaw-core/src/modules/tile/tile.service.ts:70]
```

**15. `CodeService.spellDigits`** — depth 3 · exported

```text
🚀 CodeService.spellDigits(tile: Tile): string [projects/meanderaw/meanderaw-core/src/modules/code/code.service.ts:253]
   ↳ The tile's digits: one lowercase hexadecimal character per point in reading order, worth 8 north, 4 south, 2 east and 1…
  └─> CodeService.flatMap(…)(this: undefined, row: readonly Directions[]): string[] [projects/meanderaw/meanderaw-core/src/modules/code/code.service.ts:255]
    └─> CodeService.map(…)(point: Directions): string [projects/meanderaw/meanderaw-core/src/modules/code/code.service.ts:256]
```

**16. `CodeService.directionsAt`** — depth 2 · exported

```text
🚀 CodeService.directionsAt(code: CodeObject, row: number, column: number): Directions [projects/meanderaw/meanderaw-core/src/modules/code/code.service.ts:147]
   ↳ The four direction bits at `(row, column)`, read off the single character there.
  └─> CodeService.decode(value: number): Directions [projects/meanderaw/meanderaw-core/src/modules/code/code.service.ts:40]
     ↳ One digit's four direction bits, worth `8` north, `4` south, `2` east, `1` west.
```

**17. `CodeService.reduceToUnit`** — depth 2 · exported

```text
🚀 CodeService.reduceToUnit(code: CodeObject): CodeObject [projects/meanderaw/meanderaw-core/src/modules/code/code.service.ts:193]
   ↳ Reduces a Code to its smallest repeating unit: the smallest column span that divides its columns and repeats to fill…
  └─> CodeService.isRepeatingUnit(code: CodeObject, width: number): boolean [projects/meanderaw/meanderaw-core/src/modules/code/code.service.ts:52]
     ↳ Checks if a column span repeats exactly to fill the Code.
```

**18. `CodeService.rotate`** — depth 2 · exported

```text
🚀 CodeService.rotate(code: CodeObject, shift: number): CodeObject [projects/meanderaw/meanderaw-core/src/modules/code/code.service.ts:223]
   ↳ The Code shifted `shift` columns west, wrapping each row. A shift rotates the repeat without changing the pattern.
  └─> CodeService.from(…)(_unused: unknown, row: number): string [projects/meanderaw/meanderaw-core/src/modules/code/code.service.ts:226]
```

**19. `GeometryService.borderPath`** — depth 2 · exported

```text
🚀 GeometryService.borderPath(geometry: Geometry, rightEdge: number): string [projects/meanderaw/meanderaw-core/src/modules/geometry/geometry.service.ts:30]
   ↳ Runs along a band's two border rows from `rightEdge`, once across the repeat. `cross` draws a third rail and composes…
  └─> GeometryService.formatCoordinate(value: number): string [projects/meanderaw/meanderaw-core/src/modules/geometry/geometry.service.ts:52]
     ↳ Rounds a coordinate to five decimal places and trims any trailing zeros.
```

**20. `SvgService.render`** — depth 2 · exported

```text
🚀 SvgService.render(options: RenderOptions): string [projects/meanderaw/meanderaw-core/src/modules/svg/svg.service.ts:27]
   ↳ Wraps pre-formatted path data in an SVG document with the given dimensions.
  └─> SvgService.map(…)(pathData: string): string [projects/meanderaw/meanderaw-core/src/modules/svg/svg.service.ts:31]
```

</details>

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
