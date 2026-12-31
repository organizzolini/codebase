<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/meanderaw/meanderaw-cli`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 441 |
| Files | 126 |
| Calls traced | 503 |
| Call stacks | 32 |
| Deepest stack | 16 |
| Stacks through recursion | 0 |
| Unfollowable calls | 21 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 16 |
| `maximumCallableBreadth` | 7 |

### Call stacks (depth)

**1. `DrawCommand.run`** — depth ≥ 16 · decorated-method

```text
🚀 DrawCommand.run(…): Promise<void> [projects/meanderaw/meanderaw-cli/src/modules/draw/draw.command.ts:83]
   ↳ Draws every meander, or the one `--code` names, which needs `--rows` and `--columns` unless the Code spells them.
  └─> DrawRunService.run(): Promise<void> [projects/meanderaw/meanderaw-cli/src/modules/draw/modules/draw-run/draw-run.service.ts:109]
     ↳ Replaces every meander, committing each batch. A failure leaves the batches before it, and the next draw starts over.
    └─> DrawRunService.inWriteTransaction(…)(…): Promise<{ enumerated: number; hardcoded: number; total: number; }> [projects/meanderaw/meanderaw-cli/src/modules/draw/modules/draw-run/draw-run.service.ts:114]
      └─> DrawEnumerationService.batches(): AsyncGenerator<readonly MeanderRecord[]> [projects/meanderaw/meanderaw-cli/src/modules/draw/modules/draw-run/modules/draw-enumeration/draw-enumeration.service.ts:107]
         ↳ The whole draw, a batch at a time, the same on every run and worker count.
        └─> DrawEnumerationService.items(…): Promise<{ code: string; isHardcoded: boolean; }[]> [projects/meanderaw/meanderaw-cli/src/modules/draw/modules/draw-run/modules/draw-enumeration/draw-enumeration.service.ts:47]
           ↳ One shape's Codes in order, each enumerated or hardcoded.
          └─> DrawPoolService.codes(shape: MeanderShape): AsyncGenerator<readonly string[]> [projects/meanderaw/meanderaw-cli/src/modules/draw/modules/draw-run/modules/draw-enumeration/modules/draw-pool/draw-pool.service.ts:182]
             ↳ The Codes of one shape's enumerated meanders, one per symmetry class.
            └─> DrawWorkerService.codes(shape: MeanderShape, masks: readonly number[]): string[] [projects/meanderaw/meanderaw-cli/src/modules/draw/modules/draw-run/modules/draw-enumeration/modules/draw-pool/modules/draw-worker/draw-worker.service.ts:40]
               ↳ Each mask's class representative, as the Code its row is stored under.
              └─> DrawWorkerService.map(…)(mask: number): string [projects/meanderaw/meanderaw-cli/src/modules/draw/modules/draw-run/modules/draw-enumeration/modules/draw-pool/modules/draw-worker/draw-worker.service.ts:41]
                └─> SymmetryService.canonicalTile(tile: Tile): Tile [projects/meanderaw/meanderaw-core/src/modules/symmetry/symmetry.service.ts:171]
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

**2. `LetterAttributesService.constructor`** — depth ≥ 13 · orphan-root

```text
🚀 LetterAttributesService.constructor(letterUtilitiesService: LetterUtilitiesService): LetterAttributesService [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/modules/letter-utilities/modules/letter-attributes/letter-attributes.service.ts:19]
  └─> LetterAttributesService.flatMap(…)(…): readonly AttributeEvaluator<number>[] [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/modules/letter-utilities/modules/letter-attributes/letter-attributes.service.ts:23]
    └─> LetterUtilitiesService.evaluators(definition: LetterDefinition): readonly AttributeEvaluator<number>[] [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/modules/letter-utilities/letter-utilities.service.ts:259]
       ↳ A letter's sixteen evaluators, one per orientation.
      └─> LetterUtilitiesService.orientations(…): readonly LetterOrientation[] [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/modules/letter-utilities/letter-utilities.service.ts:316]
         ↳ A base template drawn in all sixteen orientations, in `LETTER_ORIENTATION_NAMES` order.
        └─> LetterUtilitiesService.map(…)(…): LetterOrientation [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/modules/letter-utilities/letter-utilities.service.ts:321]
          └─> LetterUtilitiesService.orientation(…): LetterOrientation [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/modules/letter-utilities/letter-utilities.service.ts:189]
             ↳ A base template facing `base` drawn in the orientation `name`: flipped to its corner, then turned.
            └─> LetterUtilitiesService.turnClockwise(template: readonly string[], rotation: LetterRotation): readonly string[] [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/modules/letter-utilities/letter-utilities.service.ts:330]
               ↳ Turns a template clockwise by `rotation`, carrying each arm round with it; a quarter or three-quarter turn swaps its…
              └─> LetterUtilitiesService.reduce(…)(turned: readonly string[]): string[] [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/modules/letter-utilities/letter-utilities.service.ts:336]
                └─> LetterUtilitiesService.turnQuarter(template: readonly string[]): string[] [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/modules/letter-utilities/letter-utilities.service.ts:241]
                   ↳ Turns a template one quarter clockwise: the west column becomes the top row, and each arm moves a quarter round.
                  └─> LetterUtilitiesService.from(…)(_unused: unknown, column: number): string [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/modules/letter-utilities/letter-utilities.service.ts:244]
                    └─> LetterUtilitiesService.map(…)(line: string): string [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/modules/letter-utilities/letter-utilities.service.ts:246]
                      └─> LetterUtilitiesService.mapArms(character: string, arms: Readonly<Record<number, number>>): string [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/modules/letter-utilities/letter-utilities.service.ts:173]
                         ↳ Rewrites a digit's arms through `arms`, mapping each bit (north 8, south 4, east 2, west 1); a blank `.` stays blank.
                        └─> LetterUtilitiesService.reduce(…)(sum: number, arm: number): number [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/modules/letter-utilities/letter-utilities.service.ts:184]
```

**3. `bootstrap`** — depth ≥ 13 · orphan-root

```text
🚀 bootstrap(): Promise<void> [projects/meanderaw/meanderaw-cli/src/worker.ts:19]
   ↳ Entry point of one worker thread: boots `DrawWorkerModule`, then draws each batch sent to it.
  └─> on(…)(task: DrawWorkerTask): void [projects/meanderaw/meanderaw-cli/src/worker.ts:32]
    └─> DrawWorkerService.records(shape: MeanderShape, items: readonly DrawWorkerItem[]): MeanderRecord[] [projects/meanderaw/meanderaw-cli/src/modules/draw/modules/draw-run/modules/draw-enumeration/modules/draw-pool/modules/draw-worker/draw-worker.service.ts:54]
       ↳ Every item's meander as a row, in the order the items were given.
      └─> DrawWorkerService.map(…)({ code, isHardcoded }: DrawWorkerItem): MeanderRecord [projects/meanderaw/meanderaw-cli/src/modules/draw/modules/draw-run/modules/draw-enumeration/modules/draw-pool/modules/draw-worker/draw-worker.service.ts:58]
        └─> DrawRecordService.record(…): MeanderRecord [projects/meanderaw/meanderaw-cli/src/modules/draw/modules/draw-record/draw-record.service.ts:62]
           ↳ The row one Code describes at one shape, every field of it derived from that Code alone.
          └─> AttributesService.compute(code: Code | CodeObject): Attributes [projects/meanderaw/meanderaw-cli/src/modules/attributes/attributes.service.ts:215]
             ↳ Every attribute of a Code's repeating unit: measured from one shared context, then combined.
            └─> AttributeContextService.create(code: Code | CodeObject): AttributeContext [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-context/attribute-context.service.ts:60]
               ↳ Builds the context for the repeating unit of a formatted Code string or an already parsed Code.
              └─> AttributeContextService.build(code: CodeObject): AttributeContext [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-context/attribute-context.service.ts:33]
                 ↳ Builds the context for exactly the Code given, with its digits re-spelled from its decoded matrix.
                └─> MatrixService.fromCode(code: Code | CodeObject, rows?: number, columns?: number): Matrix [projects/meanderaw/meanderaw-core/src/modules/matrix/matrix.service.ts:30]
                   ↳ Converts a meander Code string (self-contained formatted or bare hexadecimal digits with dimensions) or a `CodeObject`…
                  └─> CodeService.parse(code: Code, rows?: number, columns?: number): CodeObject [projects/meanderaw/meanderaw-core/src/modules/code/code.service.ts:176]
                     ↳ Reads `code` as a self-contained string or bare hexadecimal digits at `rows` and `columns`, refusing a length or…
                    └─> CodeService.parseFormatted(match: RegExpExecArray): CodeObject [projects/meanderaw/meanderaw-core/src/modules/code/code.service.ts:77]
                       ↳ Parses a self-contained code string match into a `CodeObject`.
                      └─> CodeService.validateDigits(digits: string, rows: number, columns: number): void [projects/meanderaw/meanderaw-core/src/modules/code/code.service.ts:100]
                         ↳ Validates that digits match expected length for the shape and are valid hexadecimal.
                        └─> InvalidCodeLengthError.constructor(code: string, rows: number, columns: number): InvalidCodeLengthError [projects/meanderaw/meanderaw-core/src/modules/code/code.constants.ts:49]
```

<details>
<summary>29 more call stacks</summary>

**4. `PathCountAttributesService.compute`** — depth ≥ 10 · orphan-root

```text
🚀 PathCountAttributesService.compute({ matrix }: AttributeContext): number [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/path-utilities/modules/path-count-attributes/path-count-attributes.service.ts:41]
  └─> PathCountAttributesService.counts(matrix: Matrix): PathCounts [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/path-utilities/modules/path-count-attributes/path-count-attributes.service.ts:48]
     ↳ A matrix's counts, measured the first time it is asked for.
    └─> PathCountAttributesService.measure(matrix: Matrix): PathCounts [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/path-utilities/modules/path-count-attributes/path-count-attributes.service.ts:60]
       ↳ Measures every path count, reading the matrix as a cyclic band and as a lone tile.
      └─> ConnectivityService.runningPieces(matrix: Matrix): number [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/path-utilities/modules/connectivity/connectivity.service.ts:163]
         ↳ How many components run the length of the band, each joined to its own copy in the next repeat.
        └─> ConnectivityService.connectivity(matrix: Matrix, unwrapped?: boolean): Connectivity [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/path-utilities/modules/connectivity/connectivity.service.ts:100]
           ↳ How many pieces one repeat's ink falls into, how many independent loops it closes, and how many of its points terminate.
          └─> ConnectivityService.adjacency(matrix: Matrix, edges: readonly CodeEdge[]): InkAdjacency<string> [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/path-utilities/modules/connectivity/connectivity.service.ts:33]
             ↳ The Matrix's edges as an {@link InkAdjacency}, which is all {@link GraphService.components} needs of it.
            └─> ConnectivityService.nodes(matrix: Matrix): string[] [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/path-utilities/modules/connectivity/connectivity.service.ts:86]
               ↳ Every point the Matrix spells, inked dots included — a point on no edge at all is a component of its own.
              └─> ConnectivityService.from(…)(_unused: unknown, row: number): string[] [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/path-utilities/modules/connectivity/connectivity.service.ts:89]
                └─> ConnectivityService.from(…)(_column: unknown, column: number): string [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/path-utilities/modules/connectivity/connectivity.service.ts:90]
                  └─> ConnectivityService.key(row: number, column: number): string [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/path-utilities/modules/connectivity/connectivity.service.ts:81]
                     ↳ One point's identity in the graph, which is its position and nothing else.
```

**5. `DrawRecordService.scoreTileCrossing`** — depth ≥ 9 · orphan-root

```text
🚀 DrawRecordService.scoreTileCrossing(rotation: CodeObject): number [projects/meanderaw/meanderaw-cli/src/modules/draw/modules/draw-record/draw-record.service.ts:30]
   ↳ Scores a rotation for {@link CodeService.canonicalRotation}.
  └─> AttributesService.tileCrossingComponentDeltaCount(code: Code | CodeObject): number [projects/meanderaw/meanderaw-cli/src/modules/attributes/attributes.service.ts:300]
     ↳ Tile-crossing component delta of the Code as filed, not its repeating unit: the canonical-rotation scorer compares…
    └─> ConnectivityService.tileCrossingComponentDelta(matrix: Matrix): number [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/path-utilities/modules/connectivity/connectivity.service.ts:173]
       ↳ How many components the tile boundary merges: those of the lone tile, less those of the band.
      └─> ConnectivityService.connectivity(matrix: Matrix, unwrapped?: boolean): Connectivity [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/path-utilities/modules/connectivity/connectivity.service.ts:100]
         ↳ How many pieces one repeat's ink falls into, how many independent loops it closes, and how many of its points terminate.
        └─> ConnectivityService.adjacency(matrix: Matrix, edges: readonly CodeEdge[]): InkAdjacency<string> [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/path-utilities/modules/connectivity/connectivity.service.ts:33]
           ↳ The Matrix's edges as an {@link InkAdjacency}, which is all {@link GraphService.components} needs of it.
          └─> ConnectivityService.nodes(matrix: Matrix): string[] [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/path-utilities/modules/connectivity/connectivity.service.ts:86]
             ↳ Every point the Matrix spells, inked dots included — a point on no edge at all is a component of its own.
            └─> ConnectivityService.from(…)(_unused: unknown, row: number): string[] [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/path-utilities/modules/connectivity/connectivity.service.ts:89]
              └─> ConnectivityService.from(…)(_column: unknown, column: number): string [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/path-utilities/modules/connectivity/connectivity.service.ts:90]
                └─> ConnectivityService.key(row: number, column: number): string [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/path-utilities/modules/connectivity/connectivity.service.ts:81]
                   ↳ One point's identity in the graph, which is its position and nothing else.
```

**6. `LetterUtilitiesService.compute`** — depth 7 · orphan-root

```text
🚀 LetterUtilitiesService.compute(context: AttributeContext): number [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/modules/letter-utilities/letter-utilities.service.ts:129]
  └─> LetterUtilitiesService.count(context: AttributeContext, template: readonly string[], ink: string): number [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/modules/letter-utilities/letter-utilities.service.ts:74]
     ↳ The count of `template` glyphs in a context, scanned the first time any evaluator asks. `ink` is the template's rows…
    └─> SubmatrixUtilitiesService.countIsolatedGlyphs(matrix: Matrix, template: readonly string[]): number [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/submatrix-utilities.service.ts:86]
       ↳ Counts the isolated glyphs of a matrix drawn exactly as `template`, a hexadecimal-digit grid with `.` outside the glyph.
      └─> SubmatrixUtilitiesService.digitGrid(matrix: Matrix): readonly (readonly number[])[] [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/submatrix-utilities.service.ts:114]
         ↳ Every point's digit, row by row, as {@link SubmatrixUtilitiesService.pointDigitAt} spells it.
        └─> SubmatrixUtilitiesService.map(…)(points: readonly MatrixPoint[], row: number): number[] [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/submatrix-utilities.service.ts:120]
          └─> SubmatrixUtilitiesService.map(…)(_point: MatrixPoint, column: number): number [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/submatrix-utilities.service.ts:121]
            └─> SubmatrixUtilitiesService.pointDigitAt(matrix: Matrix, row: number, column: number): number [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/submatrix-utilities.service.ts:158]
               ↳ The hexadecimal Code digit at `(row, column)`, columns wrapping; -1 past the top or bottom row.
```

**7. `AttributesService.onApplicationBootstrap`** — depth ≥ 6 · lifecycle

```text
🚀 AttributesService.onApplicationBootstrap(): void [projects/meanderaw/meanderaw-cli/src/modules/attributes/attributes.service.ts:255]
   ↳ Discovers and checks every evaluator at boot, so a missing, unknown, doubly claimed or mistyped key stops startup…
  └─> AttributesService.evaluators(): readonly AttributeEvaluator[] [projects/meanderaw/meanderaw-cli/src/modules/attributes/attributes.service.ts:144]
     ↳ Every evaluator in key-list order, discovering them the first time only.
    └─> AttributesService.discover(): readonly AttributeEvaluator[] [projects/meanderaw/meanderaw-cli/src/modules/attributes/attributes.service.ts:101]
       ↳ Every discovered evaluator, lone or grouped, checked against the key lists and ordered by them.
      └─> AttributesService.candidates(instance: unknown): readonly CandidateEvaluator[] [projects/meanderaw/meanderaw-cli/src/modules/attributes/attributes.service.ts:91]
         ↳ The evaluator candidates a discovered provider holds: itself when evaluator-shaped, or each evaluator-shaped member of…
        └─> AttributesService.filter(…)(member: unknown): member is CandidateEvaluator [projects/meanderaw/meanderaw-cli/src/modules/attributes/attributes.service.ts:95]
          └─> AttributesService.isCandidateEvaluator(value: unknown): value is CandidateEvaluator [projects/meanderaw/meanderaw-cli/src/modules/attributes/attributes.service.ts:165]
             ↳ Whether a discovered provider has an evaluator's shape: a `compute` method and metadata naming a string key.
```

**8. `RectangleUtilitiesService.compute`** — depth ≥ 6 · orphan-root

```text
🚀 RectangleUtilitiesService.compute({ matrix }: AttributeContext): number [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/modules/rectangle-utilities/rectangle-utilities.service.ts:32]
  └─> RectangleUtilitiesService.countIsolatedRectangles(matrix: Matrix, isCounted: (width: number, height: number) => boolean): number [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/modules/rectangle-utilities/rectangle-utilities.service.ts:173]
     ↳ Counts the isolated rectangles of a matrix whose size `isCounted` accepts.
    └─> RectangleUtilitiesService.isIsolatedRectangleAt(…): boolean [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/modules/rectangle-utilities/rectangle-utilities.service.ts:66]
       ↳ Whether a rectangle with its north-west corner at `origin`, of a size `isCounted` accepts, closes its ring exactly.
      └─> RectangleUtilitiesService.ringCloses(…): boolean [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/modules/rectangle-utilities/rectangle-utilities.service.ts:105]
         ↳ Whether the bottom and right sides of a ring, with top and left at their corners, are straights meeting at a south-east…
        └─> RectangleUtilitiesService.from(…)(_unused: unknown, offset: number): number [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/modules/rectangle-utilities/rectangle-utilities.service.ts:112]
          └─> SubmatrixUtilitiesService.pointDigitAt(matrix: Matrix, row: number, column: number): number [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/submatrix-utilities.service.ts:158]
             ↳ The hexadecimal Code digit at `(row, column)`, columns wrapping; -1 past the top or bottom row.
```

**9. `RectangleUtilitiesService.compute`** — depth ≥ 6 · orphan-root

```text
🚀 RectangleUtilitiesService.compute({ matrix }: AttributeContext): number [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/modules/rectangle-utilities/rectangle-utilities.service.ts:46]
  └─> RectangleUtilitiesService.countIsolatedRectangles(matrix: Matrix, isCounted: (width: number, height: number) => boolean): number [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/modules/rectangle-utilities/rectangle-utilities.service.ts:173]
     ↳ Counts the isolated rectangles of a matrix whose size `isCounted` accepts.
    └─> RectangleUtilitiesService.isIsolatedRectangleAt(…): boolean [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/modules/rectangle-utilities/rectangle-utilities.service.ts:66]
       ↳ Whether a rectangle with its north-west corner at `origin`, of a size `isCounted` accepts, closes its ring exactly.
      └─> RectangleUtilitiesService.ringCloses(…): boolean [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/modules/rectangle-utilities/rectangle-utilities.service.ts:105]
         ↳ Whether the bottom and right sides of a ring, with top and left at their corners, are straights meeting at a south-east…
        └─> RectangleUtilitiesService.from(…)(_unused: unknown, offset: number): number [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/modules/rectangle-utilities/rectangle-utilities.service.ts:112]
          └─> SubmatrixUtilitiesService.pointDigitAt(matrix: Matrix, row: number, column: number): number [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/submatrix-utilities.service.ts:158]
             ↳ The hexadecimal Code digit at `(row, column)`, columns wrapping; -1 past the top or bottom row.
```

**10. `anyOf`** — depth 5 · orphan-root

```text
🚀 anyOf(...operands: readonly AttributeOperand[]): ExpressionTree [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-expressions/attribute-expressions.utilities.ts:19]
   ↳ At least one operand holds.
  └─> atLeast(left: AttributeOperand, right: AttributeOperand): ExpressionTree [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-expressions/attribute-expressions.utilities.ts:26]
     ↳ Whether `left` is `right` or more.
    └─> operation(…): ExpressionTree [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-expressions/attribute-expressions.utilities.ts:109]
       ↳ An operator node over its operands.
      └─> map(…)(operand: AttributeOperand): ExpressionTree [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-expressions/attribute-expressions.utilities.ts:114]
        └─> toExpression(operand: AttributeOperand): ExpressionTree [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-expressions/attribute-expressions.utilities.ts:121]
           ↳ The node an operand stands for.
```

**11. `allOf`** — depth 4 · orphan-root

```text
🚀 allOf(...operands: readonly AttributeOperand[]): ExpressionTree [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-expressions/attribute-expressions.utilities.ts:12]
   ↳ Every operand holds.
  └─> operation(…): ExpressionTree [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-expressions/attribute-expressions.utilities.ts:109]
     ↳ An operator node over its operands.
    └─> map(…)(operand: AttributeOperand): ExpressionTree [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-expressions/attribute-expressions.utilities.ts:114]
      └─> toExpression(operand: AttributeOperand): ExpressionTree [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-expressions/attribute-expressions.utilities.ts:121]
         ↳ The node an operand stands for.
```

**12. `atMost`** — depth 4 · orphan-root

```text
🚀 atMost(left: AttributeOperand, right: AttributeOperand): ExpressionTree [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-expressions/attribute-expressions.utilities.ts:34]
   ↳ Whether `left` is `right` or less.
  └─> operation(…): ExpressionTree [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-expressions/attribute-expressions.utilities.ts:109]
     ↳ An operator node over its operands.
    └─> map(…)(operand: AttributeOperand): ExpressionTree [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-expressions/attribute-expressions.utilities.ts:114]
      └─> toExpression(operand: AttributeOperand): ExpressionTree [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-expressions/attribute-expressions.utilities.ts:121]
         ↳ The node an operand stands for.
```

**13. `difference`** — depth 4 · orphan-root

```text
🚀 difference(left: AttributeOperand, right: AttributeOperand): ExpressionTree [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-expressions/attribute-expressions.utilities.ts:50]
   ↳ `left` less `right`.
  └─> operation(…): ExpressionTree [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-expressions/attribute-expressions.utilities.ts:109]
     ↳ An operator node over its operands.
    └─> map(…)(operand: AttributeOperand): ExpressionTree [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-expressions/attribute-expressions.utilities.ts:114]
      └─> toExpression(operand: AttributeOperand): ExpressionTree [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-expressions/attribute-expressions.utilities.ts:121]
         ↳ The node an operand stands for.
```

**14. `equals`** — depth 4 · orphan-root

```text
🚀 equals(left: AttributeOperand, right: AttributeOperand): ExpressionTree [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-expressions/attribute-expressions.utilities.ts:58]
   ↳ Whether `left` and `right` are the same.
  └─> operation(…): ExpressionTree [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-expressions/attribute-expressions.utilities.ts:109]
     ↳ An operator node over its operands.
    └─> map(…)(operand: AttributeOperand): ExpressionTree [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-expressions/attribute-expressions.utilities.ts:114]
      └─> toExpression(operand: AttributeOperand): ExpressionTree [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-expressions/attribute-expressions.utilities.ts:121]
         ↳ The node an operand stands for.
```

**15. `negation`** — depth 4 · orphan-root

```text
🚀 negation(operand: AttributeOperand): ExpressionTree [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-expressions/attribute-expressions.utilities.ts:66]
   ↳ Whether the operand does not hold.
  └─> operation(…): ExpressionTree [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-expressions/attribute-expressions.utilities.ts:109]
     ↳ An operator node over its operands.
    └─> map(…)(operand: AttributeOperand): ExpressionTree [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-expressions/attribute-expressions.utilities.ts:114]
      └─> toExpression(operand: AttributeOperand): ExpressionTree [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-expressions/attribute-expressions.utilities.ts:121]
         ↳ The node an operand stands for.
```

**16. `product`** — depth 4 · orphan-root

```text
🚀 product(...operands: readonly AttributeOperand[]): ExpressionTree [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-expressions/attribute-expressions.utilities.ts:87]
   ↳ The operands multiplied together.
  └─> operation(…): ExpressionTree [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-expressions/attribute-expressions.utilities.ts:109]
     ↳ An operator node over its operands.
    └─> map(…)(operand: AttributeOperand): ExpressionTree [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-expressions/attribute-expressions.utilities.ts:114]
      └─> toExpression(operand: AttributeOperand): ExpressionTree [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-expressions/attribute-expressions.utilities.ts:121]
         ↳ The node an operand stands for.
```

**17. `quotient`** — depth 4 · orphan-root

```text
🚀 quotient(left: AttributeOperand, right: AttributeOperand): ExpressionTree [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-expressions/attribute-expressions.utilities.ts:94]
   ↳ `left` divided by `right`.
  └─> operation(…): ExpressionTree [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-expressions/attribute-expressions.utilities.ts:109]
     ↳ An operator node over its operands.
    └─> map(…)(operand: AttributeOperand): ExpressionTree [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-expressions/attribute-expressions.utilities.ts:114]
      └─> toExpression(operand: AttributeOperand): ExpressionTree [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-expressions/attribute-expressions.utilities.ts:121]
         ↳ The node an operand stands for.
```

**18. `AttributesService.constructor`** — depth 4 · orphan-root

```text
🚀 AttributesService.constructor(…): AttributesService [projects/meanderaw/meanderaw-cli/src/modules/attributes/attributes.service.ts:43]
  └─> AttributeExpressionsService.metadata(): readonly AttributeMetadata[] [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-expressions/attribute-expressions.service.ts:113]
     ↳ Each combined attribute's catalog entry.
    └─> CombinedAttributesService.definitions(): readonly CombinedAttribute[] [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-expressions/modules/combined-attributes/combined-attributes.service.ts:30]
       ↳ Every combined attribute: sums, then comparisons, then the patterns that read them.
      └─> PatternAttributesService.definitions(): readonly CombinedAttribute[] [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-expressions/modules/combined-attributes/modules/pattern-attributes/pattern-attributes.service.ts:36]
         ↳ Every pattern.
```

**19. `RunUtilitiesService.compute`** — depth 4 · orphan-root

```text
🚀 RunUtilitiesService.compute({ matrix }: AttributeContext): number [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/modules/run-utilities/run-utilities.service.ts:28]
  └─> RunUtilitiesService.longestHorizontalRunLength(matrix: Matrix): number [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/modules/run-utilities/run-utilities.service.ts:99]
     ↳ The longest horizontal run of ink, wrapping across the tile seam.
    └─> RunUtilitiesService.map(…)(row: readonly MatrixPoint[]): number [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/modules/run-utilities/run-utilities.service.ts:106]
      └─> RunUtilitiesService.longestRowRunLength(row: Matrix[number], columns: number): number [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/modules/run-utilities/run-utilities.service.ts:76]
         ↳ The longest straight run of ink in one row, reading its east arm around the row's own column span twice and capping at…
```

**20. `RunUtilitiesService.compute`** — depth 4 · orphan-root

```text
🚀 RunUtilitiesService.compute({ matrix }: AttributeContext): number [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/modules/run-utilities/run-utilities.service.ts:41]
  └─> RunUtilitiesService.longestVerticalRunLength(matrix: Matrix): number [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/modules/run-utilities/run-utilities.service.ts:114]
     ↳ The longest vertical run of ink in the Code. Rows do not wrap; the first and last sit against the border rules.
    └─> RunUtilitiesService.from(…)(_unused: unknown, column: number): number [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/modules/run-utilities/run-utilities.service.ts:121]
      └─> RunUtilitiesService.longestColumnRunLength(matrix: Matrix, column: number): number [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/modules/run-utilities/run-utilities.service.ts:58]
         ↳ The longest straight run of ink in `column`, reading each row's south arm directly and never wrapping across rows.
```

**21. `DrawPoolService.onModuleDestroy`** — depth 3 · lifecycle

```text
🚀 DrawPoolService.onModuleDestroy(): Promise<void> [projects/meanderaw/meanderaw-cli/src/modules/draw/modules/draw-run/modules/draw-enumeration/modules/draw-pool/draw-pool.service.ts:209]
   ↳ Ends the pool's threads with the application, so none outlives it.
  └─> DrawPoolService.close(): Promise<void> [projects/meanderaw/meanderaw-cli/src/modules/draw/modules/draw-run/modules/draw-enumeration/modules/draw-pool/draw-pool.service.ts:174]
     ↳ Ends every thread the pool spawned; the next batch spawns fresh ones.
    └─> DrawPoolService.map(…)({ worker }: DrawPoolThread): Promise<number> [projects/meanderaw/meanderaw-cli/src/modules/draw/modules/draw-run/modules/draw-enumeration/modules/draw-pool/draw-pool.service.ts:178]
```

**22. `pattern`** — depth 3 · orphan-root

```text
🚀 pattern(…): CombinedAttribute [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-expressions/attribute-expressions.utilities.ts:71]
   ↳ A named pattern: a yes-or-no value of the `pattern` field.
  └─> combined(metadata: AttributeMetadata, expression: AttributeOperand): CombinedAttribute [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-expressions/attribute-expressions.utilities.ts:42]
     ↳ A combined attribute: its catalog entry and the tree that defines it.
    └─> toExpression(operand: AttributeOperand): ExpressionTree [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-expressions/attribute-expressions.utilities.ts:121]
       ↳ The node an operand stands for.
```

**23. `HistoricalCorpusService.constructor`** — depth 3 · orphan-root

```text
🚀 HistoricalCorpusService.constructor(): HistoricalCorpusService [projects/meanderaw/meanderaw-cli/src/modules/corpus/modules/historical-corpus/historical-corpus.service.ts:17]
  └─> HistoricalCorpusService.map(…)(line: string): CorpusEntry [projects/meanderaw/meanderaw-cli/src/modules/corpus/modules/historical-corpus/historical-corpus.service.ts:22]
    └─> HistoricalCorpusService.parse(line: string): CorpusEntry [projects/meanderaw/meanderaw-cli/src/modules/corpus/modules/historical-corpus/historical-corpus.service.ts:35]
       ↳ Reads one `<rows>x<columns> <code>` line, throwing on any other shape.
```

**24. `main`** — depth 2 · module-bootstrap

```text
🚀 main(): Promise<void> [projects/meanderaw/meanderaw-cli/src/meanderaw-cli.main.ts:9]
   ↳ Bootstraps the NestJS CLI application via `nest-commander`, wiring up pino logging before the module initializes.
  └─> createCommandFactoryOptions(options?: CommandLoggingOptions): CommandFactoryOptions [projects/common/observability/src/modules/logger/logger.utilities.ts:15]
     ↳ Builds the options a command line's main file gives `CommandFactory.run`.
```

**25. `inScript`** — depth 2 · orphan-root

```text
🚀 inScript(…): readonly (LetterFacts & { readonly key: (name: LetterOrientationName) => `${Letter["prefix"]}${LetterOrientationName}${Script}Count`; readonly script: Script; })[] [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/modules/letter-utilities/modules/letter-attributes/letter-attributes.constants.ts:21]
   ↳ Adds each letter's script, and the key of each orientation.
  └─> map(…)(…): Letter & { key: (name: LetterOrientationName) => `${string}Northeast${Script}Count` | `${string}NortheastHalf${Script}Count` | `${string}NortheastQuarter${Script}Count` | `${string}NortheastThreeQuarter${Script}Count` | `${string}Northwest${Script}Count` | ... 10 more ... | `${string}SouthwestThreeQuarter${Script}Co... [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/modules/letter-utilities/modules/letter-attributes/letter-attributes.constants.ts:33]
```

**26. `flatMap(…)`** — depth ≥ 2 · orphan-root

```text
🚀 flatMap(…)(…): ("aNortheastHalfLatinCount" | "aNortheastLatinCount" | "aNortheastQuarterLatinCount" | "aNortheastThreeQuarterLatinCount" | "aNorthwestHalfLatinCount" | "aNorthwestLatinCount" | ... 1641 more ... | "zSouthwestThreeQuarterLatinCount")[] [projects/meanderaw/meanderaw-cli/src/modules/attributes/attributes.constants.ts:9]
  └─> map(…)(…): "aNortheastHalfLatinCount" | "aNortheastLatinCount" | "aNortheastQuarterLatinCount" | "aNortheastThreeQuarterLatinCount" | "aNorthwestHalfLatinCount" | "aNorthwestLatinCount" | ... 1641 more ... | "zSouthwestThreeQuarterLatinCount" [projects/meanderaw/meanderaw-cli/src/modules/attributes/attributes.constants.ts:10]
```

**27. `add`** — depth 2 · orphan-root

```text
🚀 add(values: readonly number[]): number [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-expressions/attribute-expressions.constants.ts:11]
  └─> reduce(…)(total: number, value: number): number [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-expressions/attribute-expressions.constants.ts:11]
```

**28. `and`** — depth 2 · orphan-root

```text
🚀 and(values: readonly number[]): number [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-expressions/attribute-expressions.constants.ts:12]
  └─> every(…)(value: number): boolean [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-expressions/attribute-expressions.constants.ts:12]
```

**29. `multiply`** — depth 2 · orphan-root

```text
🚀 multiply(values: readonly number[]): number [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-expressions/attribute-expressions.constants.ts:17]
  └─> reduce(…)(total: number, value: number): number [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-expressions/attribute-expressions.constants.ts:17]
```

**30. `carrying`** — depth 2 · orphan-root

```text
🚀 carrying(arm: MatrixPointArm): PointCondition [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/modules/point-utilities/point-count-attributes.constants.ts:17]
   ↳ Counts the points carrying `arm`, whatever their other arms.
  └─> pointsWhere(condition: string): string [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/modules/point-utilities/point-count-attributes.constants.ts:13]
     ↳ The count of points in M meeting `condition`, in LaTeX.
```

**31. `exactly`** — depth 2 · orphan-root

```text
🚀 exactly(...arms: MatrixPointArm[]): PointCondition [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/modules/point-utilities/point-count-attributes.constants.ts:23]
   ↳ Counts the points carrying exactly `arms`, spelled in that order.
  └─> pointsWhere(condition: string): string [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/modules/point-utilities/point-count-attributes.constants.ts:13]
     ↳ The count of points in M meeting `condition`, in LaTeX.
```

**32. `PointCountAttributesService.map(…)`** — depth 2 · orphan-root

```text
🚀 PointCountAttributesService.map(…)(count: PointCount): AttributeEvaluator<number> [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/modules/point-utilities/point-count-attributes.service.ts:24]
  └─> PointCountAttributesService.evaluator({ isCounted, ...metadata }: PointCount): AttributeEvaluator<number> [projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/modules/point-utilities/point-count-attributes.service.ts:29]
     ↳ Evaluates `count` over a matrix's points.
```

</details>

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `AttributeDefinitionsService.built` | 7 | `AttributeDefinitionsService.map(…)`, `AttributeDefinitionsService.map(…)`, `AttributeDefinitionsService.map(…)`, `AttributesService.metadata`, `AttributeDefinitionsService.map(…)`, `AttributeDefinitionsService.placed`, `AttributeDefinitionsService.forms` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-catalog/modules/attribute-definitions/attribute-definitions.service.ts:86` |
| `AttributeCatalogService.syncExpressions` | 7 | `AttributeCatalogService.map(…)`, `AttributeCatalogService.groupBy(…)`, `AttributeCatalogService.sortBy(…)`, `AttributeCatalogService.map(…)`, `AttributeCatalogService.syncTree`, `AttributeCatalogService.removeRoots`, `AttributeCatalogService.filter(…)` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-catalog/attribute-catalog.service.ts:246` |
| `PathCountAttributesService.measure` | 7 | `ConnectivityService.connectivity`, `ConnectivityService.edges`, `PathUtilitiesService.rowTouchCount`, `ConnectivityService.runningPieces`, `ConnectivityService.tileCrossingComponentDelta`, `PathCountAttributesService.turnCounts`, `PathUtilitiesService.strands` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/path-utilities/modules/path-count-attributes/path-count-attributes.service.ts:60` |

<details>
<summary>244 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `AttributesService.stored` | 6 | `AttributesService.find(…)`, `AttributeRegistryError.constructor`, `AttributesService.map(…)`, `AttributesService.filter(…)`, `AttributesService.map(…)`, `AttributesService.filter(…)` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/attributes.service.ts:262` |
| `DrawRecordService.record` | 6 | `DrawRecordService.canonical`, `AttributesService.compute`, `AttributesService.isReducible`, `AttributesService.stored`, `CodeService.format`, `CodeService.symmetricalCodes` | `projects/meanderaw/meanderaw-cli/src/modules/draw/modules/draw-record/draw-record.service.ts:62` |
| `TileEnumerationService.orbitMinima` | 6 | `TileEnumerationService.edges`, `TileEnumerationService.isAdmitted`, `OversizedTileError.constructor`, `TileEnumerationService.map(…)`, `SymmetryService.edgePermutations`, `TileEnumerationService.every(…)` | `projects/meanderaw/meanderaw-cli/src/modules/enumeration/tile-enumeration.service.ts:162` |
| `DrawPoolService.codes` | 6 | `TileEnumerationService.orbitMinima`, `DrawPoolService.batchesOf`, `DrawWorkerService.codes`, `DrawPoolService.map(…)`, `DrawPoolService.stream`, `DrawWorkerError.constructor` | `projects/meanderaw/meanderaw-cli/src/modules/draw/modules/draw-run/modules/draw-enumeration/modules/draw-pool/draw-pool.service.ts:182` |
| `DrawRunService.inWriteTransaction(…)` | 6 | `DrawRunService.commit(…)`, `DrawRunService.commit`, `DrawEnumerationService.batches`, `DrawRunService.write`, `DrawRunService.logProgress`, `DrawWriteService.dropUnusedValues` | `projects/meanderaw/meanderaw-cli/src/modules/draw/modules/draw-run/draw-run.service.ts:114` |
| `AttributesService.compute` | 5 | `AttributeContextService.create`, `AttributesService.map(…)`, `AttributesService.evaluators`, `AttributeExpressionsService.evaluate`, `AttributesService.assertAttributes` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/attributes.service.ts:215` |
| `AttributesService.map(…)` | 5 | `UnitColumnsAttributeService.compute`, `EndsAreLatticeNeighborsAttributeService.compute`, `EndsOnBorderRulesAttributeService.compute`, `ReversesAtItsTightestTurnAttributeService.compute`, `EmbeddedUCountAttributeService.compute` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/attributes.service.ts:218` |
| `AttributeCatalogService.syncAttributes` | 5 | `AttributeCatalogService.map(…)`, `AttributeCatalogService.map(…)`, `AttributeCatalogService.insert`, `AttributeCatalogService.filter(…)`, `AttributeCatalogService.fields` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-catalog/attribute-catalog.service.ts:216` |
| `AttributeCatalogService.sync` | 5 | `AttributeCatalogService.wantedDefinitions`, `AttributeCatalogService.syncAttributes`, `AttributeCatalogService.flatMap(…)`, `AttributeCatalogService.syncExpressions`, `AttributeCatalogService.removeGone` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-catalog/attribute-catalog.service.ts:364` |
| `DrawPoolService.records` | 5 | `DrawPoolService.batchesOf`, `DrawWorkerService.records`, `DrawPoolService.map(…)`, `DrawPoolService.stream`, `DrawWorkerError.constructor` | `projects/meanderaw/meanderaw-cli/src/modules/draw/modules/draw-run/modules/draw-enumeration/modules/draw-pool/draw-pool.service.ts:214` |
| `DrawEnumerationService.shapes` | 5 | `DrawEnumerationService.map(…)`, `EnumerationService.shapes`, `CorpusService.preserved`, `HistoricalCorpusService.entries`, `DrawEnumerationService.toSorted(…)` | `projects/meanderaw/meanderaw-cli/src/modules/draw/modules/draw-run/modules/draw-enumeration/draw-enumeration.service.ts:69` |
| `PathCountAttributesService.turnCounts` | 5 | `PathUtilitiesService.signedTurns`, `PathCountAttributesService.filter(…)`, `PathUtilitiesService.neighborPairs`, `PathUtilitiesService.longestRun`, `PathCountAttributesService.filter(…)` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/path-utilities/modules/path-count-attributes/path-count-attributes.service.ts:88` |
| `LetterUtilitiesService.orientation` | 5 | `LetterUtilitiesService.parse`, `LetterUtilitiesService.flips`, `LetterUtilitiesService.reduce(…)`, `LetterUtilitiesService.turnClockwise`, `SubmatrixUtilitiesService.glyphWindow` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/modules/letter-utilities/letter-utilities.service.ts:189` |
| `RectangleUtilitiesService.ringCloses` | 5 | `RectangleUtilitiesService.from(…)`, `RectangleUtilitiesService.from(…)`, `SubmatrixUtilitiesService.pointDigitAt`, `RectangleUtilitiesService.every(…)`, `RectangleUtilitiesService.every(…)` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/modules/rectangle-utilities/rectangle-utilities.service.ts:105` |
| `ConnectivityService.connectivity` | 4 | `ConnectivityService.edges`, `ConnectivityService.adjacency`, `GraphService.components`, `ConnectivityService.freeEnds` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/path-utilities/modules/connectivity/connectivity.service.ts:100` |
| `AttributesService.discover` | 4 | `AttributesService.candidates`, `AttributesService.verify`, `AttributeRegistryError.constructor`, `AttributesService.flatMap(…)` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/attributes.service.ts:101` |
| `AttributesService.verify` | 4 | `AttributesService.isAttributeEvaluator`, `AttributesService.isAttributeKey`, `AttributeRegistryError.constructor`, `AttributesService.valueTypeOf` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/attributes.service.ts:197` |
| `AttributeDefinitionsService.forms` | 4 | `AttributeDefinitionsService.flatMap(…)`, `AttributeDefinitionsService.sortBy(…)`, `AttributeDefinitionsService.map(…)`, `AttributeDefinitionsService.uniqBy(…)` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-catalog/modules/attribute-definitions/attribute-definitions.service.ts:171` |
| `DrawWriteService.insertMeanders` | 4 | `DrawWriteService.map(…)`, `DrawWriteService.table`, `DrawWriteService.from(…)`, `DrawWriteService.map(…)` | `projects/meanderaw/meanderaw-cli/src/modules/draw/modules/draw-write/draw-write.service.ts:56` |
| `DrawCodeService.link` | 4 | `AttributeCatalogService.sync`, `AttributeCatalogService.toSlugs`, `AttributeCatalogService.addValues`, `DrawCodeService.map(…)` | `projects/meanderaw/meanderaw-cli/src/modules/draw/modules/draw-code/draw-code.service.ts:39` |
| `TileEnumerationService.tile` | 4 | `TileService.blankEdges`, `TileEnumerationService.edges`, `TileEnumerationService.set`, `TileService.build` | `projects/meanderaw/meanderaw-cli/src/modules/enumeration/tile-enumeration.service.ts:190` |
| `DrawWorkerService.map(…)` | 4 | `DrawRecordService.canonicalCode`, `CodeService.spell`, `SymmetryService.canonicalTile`, `TileEnumerationService.tile` | `projects/meanderaw/meanderaw-cli/src/modules/draw/modules/draw-run/modules/draw-enumeration/modules/draw-pool/modules/draw-worker/draw-worker.service.ts:41` |
| `DrawEnumerationService.batches` | 4 | `DrawEnumerationService.shapes`, `DrawEnumerationService.items`, `DrawPoolService.records`, `DrawPoolService.close` | `projects/meanderaw/meanderaw-cli/src/modules/draw/modules/draw-run/modules/draw-enumeration/draw-enumeration.service.ts:107` |
| `DrawRunService.write` | 4 | `DrawRunService.map(…)`, `DrawRunService.commit(…)`, `DrawRunService.commit`, `DrawRunService.filter(…)` | `projects/meanderaw/meanderaw-cli/src/modules/draw/modules/draw-run/draw-run.service.ts:74` |
| `DrawRunService.commit(…)` | 4 | `AttributeCatalogService.addValues`, `DrawRunService.flatMap(…)`, `DrawWriteService.insert`, `DrawRunService.map(…)` | `projects/meanderaw/meanderaw-cli/src/modules/draw/modules/draw-run/draw-run.service.ts:83` |
| `DrawRunService.run` | 4 | `DrawEnumerationService.estimate`, `DrawRunService.inWriteTransaction(…)`, `DatabaseService.inWriteTransaction`, `DrawWriteService.vacuum` | `projects/meanderaw/meanderaw-cli/src/modules/draw/modules/draw-run/draw-run.service.ts:109` |
| `ReversesAtItsTightestTurnAttributeService.traceSinglePath` | 4 | `ReversesAtItsTightestTurnAttributeService.findStartNode`, `ReversesAtItsTightestTurnAttributeService.findNextNode`, `ReversesAtItsTightestTurnAttributeService.advancePath`, `ReversesAtItsTightestTurnAttributeService.checkFinalLoopTurn` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/path-utilities/modules/reverses-at-its-tightest-turn-attribute/reverses-at-its-tightest-turn-attribute.service.ts:258` |
| `ReversesAtItsTightestTurnAttributeService.compute` | 4 | `ReversesAtItsTightestTurnAttributeService.isJunctionFree`, `ConnectivityService.edges`, `ReversesAtItsTightestTurnAttributeService.buildAdjacencyGraph`, `ReversesAtItsTightestTurnAttributeService.tracePaths` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/path-utilities/modules/reverses-at-its-tightest-turn-attribute/reverses-at-its-tightest-turn-attribute.service.ts:310` |
| `SubmatrixUtilitiesService.countIsolatedGlyphs` | 4 | `SubmatrixUtilitiesService.glyphCells`, `SubmatrixUtilitiesService.map(…)`, `SubmatrixUtilitiesService.digitGrid`, `SubmatrixUtilitiesService.matchesAt` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/submatrix-utilities.service.ts:86` |
| `AttributeContextService.create` | 3 | `AttributeContextService.build`, `CodeService.reduceToUnit`, `AttributeContextService.parse` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-context/attribute-context.service.ts:60` |
| `AttributeExpressionsService.read` | 3 | `UnknownAttributeReferenceError.constructor`, `CyclicAttributeError.constructor`, `AttributeExpressionsService.evaluateNode` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-expressions/attribute-expressions.service.ts:60` |
| `ConnectivityService.edges` | 3 | `ConnectivityService.key`, `ConnectivityService.joinsEast`, `ConnectivityService.joinsSouth` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/path-utilities/modules/connectivity/connectivity.service.ts:115` |
| `AttributesService.assertAttributes` | 3 | `AttributesService.find(…)`, `AttributeRegistryError.constructor`, `AttributesService.valueTypeOf` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/attributes.service.ts:73` |
| `AttributesService.candidates` | 3 | `AttributesService.isCandidateEvaluator`, `AttributesService.isCandidateGroup`, `AttributesService.filter(…)` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/attributes.service.ts:91` |
| `AttributesService.metadata` | 3 | `AttributesService.map(…)`, `AttributesService.evaluators`, `AttributesService.flatMap(…)` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/attributes.service.ts:242` |
| `AttributeDefinitionsService.attribute` | 3 | `AttributeDefinitionsService.turning`, `AttributeExpressionsService.expression`, `AttributeDefinitionsService.fieldOf` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-catalog/modules/attribute-definitions/attribute-definitions.service.ts:57` |
| `AttributeDefinitionsService.indexed` | 3 | `AttributeDefinitionsService.built`, `AttributeDefinitionsService.flatMap(…)`, `AttributeDefinitionsService.map(…)` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-catalog/modules/attribute-definitions/attribute-definitions.service.ts:195` |
| `AttributeDefinitionsService.linkSlug` | 3 | `AttributeDefinitionsService.indexed`, `UnplacedAttributeError.constructor`, `AttributeDefinitionsService.valueSlug` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-catalog/modules/attribute-definitions/attribute-definitions.service.ts:308` |
| `AttributeDefinitionsService.valueDefinition` | 3 | `AttributeDefinitionsService.indexed`, `AttributeDefinitionsService.valueSlug`, `AttributeDefinitionsService.valueOf` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-catalog/modules/attribute-definitions/attribute-definitions.service.ts:319` |
| `AttributeCatalogService.removeGone` | 3 | `AttributeCatalogService.map(…)`, `AttributeCatalogService.filter(…)`, `AttributeCatalogService.map(…)` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-catalog/attribute-catalog.service.ts:139` |
| `AttributeCatalogService.addValues` | 3 | `AttributeCatalogService.map(…)`, `AttributeCatalogService.filter(…)`, `AttributeCatalogService.insert` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-catalog/attribute-catalog.service.ts:335` |
| `DrawWriteService.insertLinks` | 3 | `DrawWriteService.linkTable`, `DrawWriteService.flatMap(…)`, `DrawWriteService.flatMap(…)` | `projects/meanderaw/meanderaw-cli/src/modules/draw/modules/draw-write/draw-write.service.ts:39` |
| `DrawWriteService.insert` | 3 | `DrawWriteService.insertMeanders`, `DrawWriteService.insertLinks`, `DrawWriteService.map(…)` | `projects/meanderaw/meanderaw-cli/src/modules/draw/modules/draw-write/draw-write.service.ts:130` |
| `DrawCodeService.draw` | 3 | `DrawRecordService.record`, `DrawCodeService.inWriteTransaction(…)`, `DatabaseService.inWriteTransaction` | `projects/meanderaw/meanderaw-cli/src/modules/draw/modules/draw-code/draw-code.service.ts:72` |
| `DrawCodeService.inWriteTransaction(…)` | 3 | `DrawCodeService.store`, `DrawCodeService.link`, `DrawWriteService.dropUnusedValues` | `projects/meanderaw/meanderaw-cli/src/modules/draw/modules/draw-code/draw-code.service.ts:80` |
| `DrawRunService.commit(…)` | 3 | `DrawWriteService.lockIngest`, `DatabaseService.clear`, `AttributeCatalogService.sync` | `projects/meanderaw/meanderaw-cli/src/modules/draw/modules/draw-run/draw-run.service.ts:116` |
| `DrawCommand.run` | 3 | `DrawRunService.run`, `IncompleteCodeDrawingError.constructor`, `DrawCodeService.draw` | `projects/meanderaw/meanderaw-cli/src/modules/draw/draw.command.ts:83` |
| `EndsOnBorderRulesAttributeService.compute` | 3 | `EndUtilitiesService.freeEndPoints`, `ConnectivityService.edges`, `EndsOnBorderRulesAttributeService.every(…)` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/path-utilities/modules/end-utilities/ends-on-border-rules-attribute.service.ts:51` |
| `PathUtilitiesService.halfEdgeGraph` | 3 | `PathUtilitiesService.position`, `PathUtilitiesService.attach`, `PathUtilitiesService.opposite` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/path-utilities/path-utilities.service.ts:56` |
| `PathUtilitiesService.strands` | 3 | `PathUtilitiesService.halfEdgeGraph`, `PathUtilitiesService.flatMap(…)`, `PathUtilitiesService.walk` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/path-utilities/path-utilities.service.ts:195` |
| `ReversesAtItsTightestTurnAttributeService.advancePath` | 3 | `ReversesAtItsTightestTurnAttributeService.getDirection`, `ReversesAtItsTightestTurnAttributeService.applyTurn`, `ReversesAtItsTightestTurnAttributeService.findNextNode` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/path-utilities/modules/reverses-at-its-tightest-turn-attribute/reverses-at-its-tightest-turn-attribute.service.ts:49` |
| `ReversesAtItsTightestTurnAttributeService.findNextNode` | 3 | `ReversesAtItsTightestTurnAttributeService.getNeighbors`, `ReversesAtItsTightestTurnAttributeService.find(…)`, `ReversesAtItsTightestTurnAttributeService.find(…)` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/path-utilities/modules/reverses-at-its-tightest-turn-attribute/reverses-at-its-tightest-turn-attribute.service.ts:149` |
| `SubmatrixUtilitiesService.flatMap(…)` | 3 | `SubmatrixUtilitiesService.map(…)`, `SubmatrixUtilitiesService.filter(…)`, `SubmatrixUtilitiesService.from(…)` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/submatrix-utilities.service.ts:46` |
| `RectangleUtilitiesService.isIsolatedRectangleAt` | 3 | `SubmatrixUtilitiesService.pointDigitAt`, `RectangleUtilitiesService.sideLength`, `RectangleUtilitiesService.ringCloses` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/modules/rectangle-utilities/rectangle-utilities.service.ts:66` |
| `AttributeContextService.build` | 2 | `MatrixService.fromCode`, `CodeService.spellDigits` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-context/attribute-context.service.ts:33` |
| `AttributeContextService.createUnreduced` | 2 | `AttributeContextService.build`, `AttributeContextService.parse` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-context/attribute-context.service.ts:68` |
| `anyOf` | 2 | `atLeast`, `sum` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-expressions/attribute-expressions.utilities.ts:19` |
| `AttributeExpressionsService.definitions` | 2 | `AttributeExpressionsService.map(…)`, `CombinedAttributesService.definitions` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-expressions/attribute-expressions.service.ts:39` |
| `AttributeExpressionsService.evaluateNode` | 2 | `AttributeExpressionsService.read`, `AttributeExpressionsService.map(…)` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-expressions/attribute-expressions.service.ts:50` |
| `AttributeExpressionsService.evaluate` | 2 | `AttributeExpressionsService.definitions`, `AttributeExpressionsService.from(…)` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-expressions/attribute-expressions.service.ts:85` |
| `AttributeExpressionsService.metadata` | 2 | `AttributeExpressionsService.map(…)`, `CombinedAttributesService.definitions` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-expressions/attribute-expressions.service.ts:113` |
| `ConnectivityService.freeEnds` | 2 | `ConnectivityService.bump`, `ConnectivityService.filter(…)` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/path-utilities/modules/connectivity/connectivity.service.ts:52` |
| `ConnectivityService.runningPieces` | 2 | `ConnectivityService.map(…)`, `ConnectivityService.connectivity` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/path-utilities/modules/connectivity/connectivity.service.ts:163` |
| `AttributesService.constructor` | 2 | `AttributesService.map(…)`, `AttributeExpressionsService.metadata` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/attributes.service.ts:43` |
| `AttributesService.isAttributeEvaluator` | 2 | `AttributesService.isAttributeKey`, `AttributesService.valueTypeOf` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/attributes.service.ts:151` |
| `AttributesService.isReducible` | 2 | `CodeService.parse`, `CodeService.reduceToUnit` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/attributes.service.ts:234` |
| `AttributesService.tileCrossingComponentDeltaCount` | 2 | `ConnectivityService.tileCrossingComponentDelta`, `AttributeContextService.createUnreduced` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/attributes.service.ts:300` |
| `AttributeDefinitionsService.placed` | 2 | `AttributeDefinitionsService.flatMap(…)`, `AttributeDefinitionsService.map(…)` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-catalog/modules/attribute-definitions/attribute-definitions.service.ts:215` |
| `AttributeCatalogService.describeTree` | 2 | `AttributeCatalogService.attributeId`, `AttributeCatalogService.map(…)` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-catalog/attribute-catalog.service.ts:57` |
| `AttributeCatalogService.insert` | 2 | `AttributeCatalogService.groupBy(…)`, `AttributeCatalogService.map(…)` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-catalog/attribute-catalog.service.ts:96` |
| `AttributeCatalogService.isStored` | 2 | `AttributeCatalogService.describeStored`, `AttributeCatalogService.describeTree` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-catalog/attribute-catalog.service.ts:117` |
| `AttributeCatalogService.syncTree` | 2 | `AttributeCatalogService.isStored`, `AttributeCatalogService.saveNode` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-catalog/attribute-catalog.service.ts:290` |
| `AttributeCatalogService.wantedDefinitions` | 2 | `AttributeDefinitionsService.definitions`, `AttributeDefinitionsService.valueDefinition` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-catalog/attribute-catalog.service.ts:319` |
| `AttributeCatalogService.map(…)` | 2 | `AttributeDefinitionsService.valueDefinition`, `UnknownAttributeError.constructor` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-catalog/attribute-catalog.service.ts:342` |
| `DrawRecordService.canonical` | 2 | `CodeService.parse`, `CodeService.canonicalRotation` | `projects/meanderaw/meanderaw-cli/src/modules/draw/modules/draw-record/draw-record.service.ts:38` |
| `DrawRecordService.canonicalCode` | 2 | `CodeService.format`, `DrawRecordService.canonical` | `projects/meanderaw/meanderaw-cli/src/modules/draw/modules/draw-record/draw-record.service.ts:54` |
| `DrawWriteService.dropUnusedValues` | 2 | `DrawWriteService.table`, `DrawWriteService.linkTable` | `projects/meanderaw/meanderaw-cli/src/modules/draw/modules/draw-write/draw-write.service.ts:119` |
| `DrawWriteService.vacuum` | 2 | `DrawWriteService.table`, `DrawWriteService.linkTable` | `projects/meanderaw/meanderaw-cli/src/modules/draw/modules/draw-write/draw-write.service.ts:155` |
| `TileEnumerationService.set` | 2 | `TileEnumerationService.address`, `TileService.mark` | `projects/meanderaw/meanderaw-cli/src/modules/enumeration/tile-enumeration.service.ts:118` |
| `TileEnumerationService.count` | 2 | `SymmetryService.edgePermutations`, `TileEnumerationService.reduce(…)` | `projects/meanderaw/meanderaw-cli/src/modules/enumeration/tile-enumeration.service.ts:127` |
| `CorpusService.preserved` | 2 | `CorpusService.map(…)`, `CorpusService.filter(…)` | `projects/meanderaw/meanderaw-cli/src/modules/corpus/corpus.service.ts:51` |
| `EnumerationService.shapes` | 2 | `EnumerationService.isAdmitted`, `TileEnumerationService.maximumColumns` | `projects/meanderaw/meanderaw-cli/src/modules/enumeration/enumeration.service.ts:65` |
| `DrawPoolService.hire` | 2 | `DrawPoolService.on(…)`, `DrawPoolService.on(…)` | `projects/meanderaw/meanderaw-cli/src/modules/draw/modules/draw-run/modules/draw-enumeration/modules/draw-pool/draw-pool.service.ts:88` |
| `DrawPoolService.on(…)` | 2 | `DrawPoolService.fail`, `DrawWorkerError.constructor` | `projects/meanderaw/meanderaw-cli/src/modules/draw/modules/draw-run/modules/draw-enumeration/modules/draw-pool/draw-pool.service.ts:110` |
| `DrawPoolService.send` | 2 | `DrawPoolService.hire`, `DrawPoolService.anonymous` | `projects/meanderaw/meanderaw-cli/src/modules/draw/modules/draw-run/modules/draw-enumeration/modules/draw-pool/draw-pool.service.ts:121` |
| `DrawPoolService.stream` | 2 | `DrawPoolService.sendMore`, `DrawWorkerError.constructor` | `projects/meanderaw/meanderaw-cli/src/modules/draw/modules/draw-run/modules/draw-enumeration/modules/draw-pool/draw-pool.service.ts:139` |
| `DrawEnumerationService.items` | 2 | `DrawPoolService.codes`, `DrawEnumerationService.map(…)` | `projects/meanderaw/meanderaw-cli/src/modules/draw/modules/draw-run/modules/draw-enumeration/draw-enumeration.service.ts:47` |
| `DrawEnumerationService.estimate` | 2 | `DrawEnumerationService.reduce(…)`, `DrawEnumerationService.shapes` | `projects/meanderaw/meanderaw-cli/src/modules/draw/modules/draw-run/modules/draw-enumeration/draw-enumeration.service.ts:127` |
| `EndUtilitiesService.freeEndPoints` | 2 | `EndUtilitiesService.bump`, `EndUtilitiesService.position` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/path-utilities/modules/end-utilities/end-utilities.service.ts:41` |
| `EndsAreLatticeNeighborsAttributeService.compute` | 2 | `EndUtilitiesService.freeEndPoints`, `ConnectivityService.edges` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/path-utilities/modules/end-utilities/ends-are-lattice-neighbors-attribute.service.ts:50` |
| `PathUtilitiesService.walk` | 2 | `PathUtilitiesService.continuation`, `PathUtilitiesService.turnBetween` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/path-utilities/path-utilities.service.ts:101` |
| `PathUtilitiesService.longestRun` | 2 | `PathUtilitiesService.findIndex(…)`, `PathUtilitiesService.neighborPairs` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/path-utilities/path-utilities.service.ts:127` |
| `PathUtilitiesService.rowTouchCount` | 2 | `PathUtilitiesService.position`, `PathUtilitiesService.filter(…)` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/path-utilities/path-utilities.service.ts:168` |
| `exactly` | 2 | `pointsWhere`, `map(…)` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/modules/point-utilities/point-count-attributes.constants.ts:23` |
| `EmbeddedUCountAttributeService.compute` | 2 | `EmbeddedUCountAttributeService.isEmbeddedU`, `EmbeddedUCountAttributeService.windowDigits` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/modules/embedded-u-count-attribute/embedded-u-count-attribute.service.ts:88` |
| `LetterUtilitiesService.count` | 2 | `LetterUtilitiesService.track`, `SubmatrixUtilitiesService.countIsolatedGlyphs` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/modules/letter-utilities/letter-utilities.service.ts:74` |
| `LetterUtilitiesService.evaluator` | 2 | `LetterUtilitiesService.description`, `SubmatrixUtilitiesService.glyphFormula` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/modules/letter-utilities/letter-utilities.service.ts:119` |
| `LetterUtilitiesService.mapArms` | 2 | `LetterUtilitiesService.reduce(…)`, `LetterUtilitiesService.filter(…)` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/modules/letter-utilities/letter-utilities.service.ts:173` |
| `LetterUtilitiesService.reduce(…)` | 2 | `LetterUtilitiesService.flipHorizontally`, `LetterUtilitiesService.flipVertically` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/modules/letter-utilities/letter-utilities.service.ts:197` |
| `LetterUtilitiesService.rectangular` | 2 | `LetterUtilitiesService.map(…)`, `LetterUtilitiesService.map(…)` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/modules/letter-utilities/letter-utilities.service.ts:226` |
| `LetterUtilitiesService.turnQuarter` | 2 | `LetterUtilitiesService.rectangular`, `LetterUtilitiesService.from(…)` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/modules/letter-utilities/letter-utilities.service.ts:241` |
| `LetterUtilitiesService.evaluators` | 2 | `LetterUtilitiesService.orientations`, `LetterUtilitiesService.map(…)` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/modules/letter-utilities/letter-utilities.service.ts:259` |
| `LetterUtilitiesService.flipHorizontally` | 2 | `LetterUtilitiesService.map(…)`, `LetterUtilitiesService.rectangular` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/modules/letter-utilities/letter-utilities.service.ts:288` |
| `LetterUtilitiesService.map(…)` | 2 | `LetterUtilitiesService.map(…)`, `LetterUtilitiesService.characters` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/modules/letter-utilities/letter-utilities.service.ts:289` |
| `LetterUtilitiesService.flipVertically` | 2 | `LetterUtilitiesService.map(…)`, `LetterUtilitiesService.rectangular` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/modules/letter-utilities/letter-utilities.service.ts:301` |
| `LetterUtilitiesService.map(…)` | 2 | `LetterUtilitiesService.map(…)`, `LetterUtilitiesService.characters` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/modules/letter-utilities/letter-utilities.service.ts:304` |
| `LetterUtilitiesService.turnClockwise` | 2 | `LetterUtilitiesService.reduce(…)`, `LetterUtilitiesService.rectangular` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/modules/letter-utilities/letter-utilities.service.ts:330` |
| `RectangleUtilitiesService.compute` | 2 | `RectangleUtilitiesService.countIsolatedRectangles(…)`, `RectangleUtilitiesService.countIsolatedRectangles` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/modules/rectangle-utilities/rectangle-utilities.service.ts:32` |
| `RectangleUtilitiesService.compute` | 2 | `RectangleUtilitiesService.countIsolatedRectangles(…)`, `RectangleUtilitiesService.countIsolatedRectangles` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/modules/rectangle-utilities/rectangle-utilities.service.ts:46` |
| `on(…)` | 2 | `DrawWorkerService.codes`, `DrawWorkerService.records` | `projects/meanderaw/meanderaw-cli/src/worker.ts:32` |
| `inScript` | 1 | `map(…)` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/modules/letter-utilities/modules/letter-attributes/letter-attributes.constants.ts:21` |
| `flatMap(…)` | 1 | `map(…)` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/attributes.constants.ts:9` |
| `AttributeContextService.parse` | 1 | `CodeService.parse` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-context/attribute-context.service.ts:50` |
| `add` | 1 | `reduce(…)` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-expressions/attribute-expressions.constants.ts:11` |
| `and` | 1 | `every(…)` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-expressions/attribute-expressions.constants.ts:12` |
| `multiply` | 1 | `reduce(…)` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-expressions/attribute-expressions.constants.ts:17` |
| `allOf` | 1 | `operation` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-expressions/attribute-expressions.utilities.ts:12` |
| `atLeast` | 1 | `operation` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-expressions/attribute-expressions.utilities.ts:26` |
| `atMost` | 1 | `operation` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-expressions/attribute-expressions.utilities.ts:34` |
| `combined` | 1 | `toExpression` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-expressions/attribute-expressions.utilities.ts:42` |
| `difference` | 1 | `operation` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-expressions/attribute-expressions.utilities.ts:50` |
| `equals` | 1 | `operation` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-expressions/attribute-expressions.utilities.ts:58` |
| `negation` | 1 | `operation` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-expressions/attribute-expressions.utilities.ts:66` |
| `pattern` | 1 | `combined` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-expressions/attribute-expressions.utilities.ts:71` |
| `product` | 1 | `operation` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-expressions/attribute-expressions.utilities.ts:87` |
| `quotient` | 1 | `operation` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-expressions/attribute-expressions.utilities.ts:94` |
| `sum` | 1 | `operation` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-expressions/attribute-expressions.utilities.ts:102` |
| `operation` | 1 | `map(…)` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-expressions/attribute-expressions.utilities.ts:109` |
| `map(…)` | 1 | `toExpression` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-expressions/attribute-expressions.utilities.ts:114` |
| `CombinedAttributesService.definitions` | 1 | `PatternAttributesService.definitions` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-expressions/modules/combined-attributes/combined-attributes.service.ts:30` |
| `AttributeExpressionsService.map(…)` | 1 | `AttributeExpressionsService.evaluateNode` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-expressions/attribute-expressions.service.ts:55` |
| `AttributeExpressionsService.from(…)` | 1 | `AttributeExpressionsService.read` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-expressions/attribute-expressions.service.ts:96` |
| `AttributeExpressionsService.expression` | 1 | `AttributeExpressionsService.definitions` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-expressions/attribute-expressions.service.ts:108` |
| `GraphService.components` | 1 | `GraphService.walk` | `projects/meanderaw/meanderaw-cli/src/modules/graph/graph.service.ts:50` |
| `ConnectivityService.adjacency` | 1 | `ConnectivityService.nodes` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/path-utilities/modules/connectivity/connectivity.service.ts:33` |
| `ConnectivityService.nodes` | 1 | `ConnectivityService.from(…)` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/path-utilities/modules/connectivity/connectivity.service.ts:86` |
| `ConnectivityService.from(…)` | 1 | `ConnectivityService.from(…)` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/path-utilities/modules/connectivity/connectivity.service.ts:89` |
| `ConnectivityService.from(…)` | 1 | `ConnectivityService.key` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/path-utilities/modules/connectivity/connectivity.service.ts:90` |
| `ConnectivityService.tileCrossingComponentDelta` | 1 | `ConnectivityService.connectivity` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/path-utilities/modules/connectivity/connectivity.service.ts:173` |
| `AttributesService.find(…)` | 1 | `AttributesService.valueTypeOf` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/attributes.service.ts:77` |
| `AttributesService.filter(…)` | 1 | `AttributesService.isCandidateEvaluator` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/attributes.service.ts:95` |
| `AttributesService.flatMap(…)` | 1 | `AttributesService.evaluatorFor` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/attributes.service.ts:118` |
| `AttributesService.evaluatorFor` | 1 | `AttributeRegistryError.constructor` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/attributes.service.ts:124` |
| `AttributesService.evaluators` | 1 | `AttributesService.discover` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/attributes.service.ts:144` |
| `AttributesService.onApplicationBootstrap` | 1 | `AttributesService.evaluators` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/attributes.service.ts:255` |
| `AttributeDefinitionsService.map(…)` | 1 | `AttributeDefinitionsService.attribute` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-catalog/modules/attribute-definitions/attribute-definitions.service.ts:148` |
| `AttributeDefinitionsService.fieldOf` | 1 | `UnplacedAttributeError.constructor` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-catalog/modules/attribute-definitions/attribute-definitions.service.ts:160` |
| `AttributeDefinitionsService.flatMap(…)` | 1 | `AttributeDefinitionsService.map(…)` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-catalog/modules/attribute-definitions/attribute-definitions.service.ts:219` |
| `AttributeDefinitionsService.map(…)` | 1 | `UnplacedAttributeError.constructor` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-catalog/modules/attribute-definitions/attribute-definitions.service.ts:227` |
| `AttributeDefinitionsService.valueOf` | 1 | `AttributeDefinitionsService.spelled` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-catalog/modules/attribute-definitions/attribute-definitions.service.ts:268` |
| `AttributeDefinitionsService.valueSlug` | 1 | `AttributeDefinitionsService.spelled` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-catalog/modules/attribute-definitions/attribute-definitions.service.ts:291` |
| `AttributeDefinitionsService.definitions` | 1 | `AttributeDefinitionsService.indexed` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-catalog/modules/attribute-definitions/attribute-definitions.service.ts:303` |
| `AttributeCatalogService.describeStored` | 1 | `AttributeCatalogService.map(…)` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-catalog/attribute-catalog.service.ts:41` |
| `AttributeCatalogService.map(…)` | 1 | `AttributeCatalogService.describeStored` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-catalog/attribute-catalog.service.ts:45` |
| `AttributeCatalogService.map(…)` | 1 | `AttributeCatalogService.describeTree` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-catalog/attribute-catalog.service.ts:72` |
| `AttributeCatalogService.fields` | 1 | `AttributeCatalogService.attributeId` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-catalog/attribute-catalog.service.ts:77` |
| `AttributeCatalogService.map(…)` | 1 | `AttributeCatalogService.fields` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-catalog/attribute-catalog.service.ts:107` |
| `AttributeCatalogService.removeRoots` | 1 | `AttributeCatalogService.map(…)` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-catalog/attribute-catalog.service.ts:163` |
| `AttributeCatalogService.saveNode` | 1 | `AttributeCatalogService.attributeId` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-catalog/attribute-catalog.service.ts:176` |
| `AttributeCatalogService.attributeId` | 1 | `UnknownAttributeError.constructor` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-catalog/attribute-catalog.service.ts:353` |
| `AttributeCatalogService.flatMap(…)` | 1 | `AttributeCatalogService.attributeId` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-catalog/attribute-catalog.service.ts:372` |
| `AttributeCatalogService.toSlugs` | 1 | `AttributeCatalogService.flatMap(…)` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-catalog/attribute-catalog.service.ts:384` |
| `AttributeCatalogService.flatMap(…)` | 1 | `AttributeDefinitionsService.linkSlug` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/attribute-catalog/attribute-catalog.service.ts:390` |
| `DrawRecordService.scoreTileCrossing` | 1 | `AttributesService.tileCrossingComponentDeltaCount` | `projects/meanderaw/meanderaw-cli/src/modules/draw/modules/draw-record/draw-record.service.ts:30` |
| `DrawWriteService.flatMap(…)` | 1 | `DrawWriteService.map(…)` | `projects/meanderaw/meanderaw-cli/src/modules/draw/modules/draw-write/draw-write.service.ts:47` |
| `DrawWriteService.from(…)` | 1 | `DrawWriteService.map(…)` | `projects/meanderaw/meanderaw-cli/src/modules/draw/modules/draw-write/draw-write.service.ts:80` |
| `DrawWriteService.dropChangeMarks` | 1 | `DrawWriteService.analyticalSchema` | `projects/meanderaw/meanderaw-cli/src/modules/draw/modules/draw-write/draw-write.service.ts:112` |
| `DrawWriteService.lockIngest` | 1 | `DrawWriteService.analyticalSchema` | `projects/meanderaw/meanderaw-cli/src/modules/draw/modules/draw-write/draw-write.service.ts:148` |
| `DrawCodeService.map(…)` | 1 | `AttributeCatalogService.attributeId` | `projects/meanderaw/meanderaw-cli/src/modules/draw/modules/draw-code/draw-code.service.ts:49` |
| `DrawCodeService.store` | 1 | `DatabaseService.save` | `projects/meanderaw/meanderaw-cli/src/modules/draw/modules/draw-code/draw-code.service.ts:57` |
| `TileEnumerationService.byteTables` | 1 | `TileEnumerationService.from(…)` | `projects/meanderaw/meanderaw-cli/src/modules/enumeration/tile-enumeration.service.ts:67` |
| `TileEnumerationService.from(…)` | 1 | `TileEnumerationService.from(…)` | `projects/meanderaw/meanderaw-cli/src/modules/enumeration/tile-enumeration.service.ts:70` |
| `TileEnumerationService.reduce(…)` | 1 | `TileEnumerationService.cycles` | `projects/meanderaw/meanderaw-cli/src/modules/enumeration/tile-enumeration.service.ts:131` |
| `TileEnumerationService.isAdmitted` | 1 | `TileEnumerationService.edges` | `projects/meanderaw/meanderaw-cli/src/modules/enumeration/tile-enumeration.service.ts:147` |
| `TileEnumerationService.map(…)` | 1 | `TileEnumerationService.byteTables` | `projects/meanderaw/meanderaw-cli/src/modules/enumeration/tile-enumeration.service.ts:173` |
| `TileEnumerationService.every(…)` | 1 | `TileEnumerationService.image` | `projects/meanderaw/meanderaw-cli/src/modules/enumeration/tile-enumeration.service.ts:177` |
| `CorpusService.isPreserved` | 1 | `TileEnumerationService.edges` | `projects/meanderaw/meanderaw-cli/src/modules/corpus/corpus.service.ts:40` |
| `CorpusService.filter(…)` | 1 | `CorpusService.isPreserved` | `projects/meanderaw/meanderaw-cli/src/modules/corpus/corpus.service.ts:53` |
| `CorpusService.map(…)` | 1 | `DrawRecordService.canonicalCode` | `projects/meanderaw/meanderaw-cli/src/modules/corpus/corpus.service.ts:54` |
| `HistoricalCorpusService.constructor` | 1 | `HistoricalCorpusService.map(…)` | `projects/meanderaw/meanderaw-cli/src/modules/corpus/modules/historical-corpus/historical-corpus.service.ts:17` |
| `HistoricalCorpusService.map(…)` | 1 | `HistoricalCorpusService.parse` | `projects/meanderaw/meanderaw-cli/src/modules/corpus/modules/historical-corpus/historical-corpus.service.ts:22` |
| `EnumerationService.count` | 1 | `TileEnumerationService.count` | `projects/meanderaw/meanderaw-cli/src/modules/enumeration/enumeration.service.ts:52` |
| `EnumerationService.isAdmitted` | 1 | `TileEnumerationService.isAdmitted` | `projects/meanderaw/meanderaw-cli/src/modules/enumeration/enumeration.service.ts:57` |
| `DrawWorkerService.codes` | 1 | `DrawWorkerService.map(…)` | `projects/meanderaw/meanderaw-cli/src/modules/draw/modules/draw-run/modules/draw-enumeration/modules/draw-pool/modules/draw-worker/draw-worker.service.ts:40` |
| `DrawWorkerService.records` | 1 | `DrawWorkerService.map(…)` | `projects/meanderaw/meanderaw-cli/src/modules/draw/modules/draw-run/modules/draw-enumeration/modules/draw-pool/modules/draw-worker/draw-worker.service.ts:54` |
| `DrawWorkerService.map(…)` | 1 | `DrawRecordService.record` | `projects/meanderaw/meanderaw-cli/src/modules/draw/modules/draw-run/modules/draw-enumeration/modules/draw-pool/modules/draw-worker/draw-worker.service.ts:58` |
| `DrawPoolService.dispatch` | 1 | `DrawPoolService.map(…)` | `projects/meanderaw/meanderaw-cli/src/modules/draw/modules/draw-run/modules/draw-enumeration/modules/draw-pool/draw-pool.service.ts:71` |
| `DrawPoolService.map(…)` | 1 | `DrawPoolService.send` | `projects/meanderaw/meanderaw-cli/src/modules/draw/modules/draw-run/modules/draw-enumeration/modules/draw-pool/draw-pool.service.ts:75` |
| `DrawPoolService.sendMore` | 1 | `DrawPoolService.dispatch` | `projects/meanderaw/meanderaw-cli/src/modules/draw/modules/draw-run/modules/draw-enumeration/modules/draw-pool/draw-pool.service.ts:145` |
| `DrawPoolService.close` | 1 | `DrawPoolService.map(…)` | `projects/meanderaw/meanderaw-cli/src/modules/draw/modules/draw-run/modules/draw-enumeration/modules/draw-pool/draw-pool.service.ts:174` |
| `DrawPoolService.onModuleDestroy` | 1 | `DrawPoolService.close` | `projects/meanderaw/meanderaw-cli/src/modules/draw/modules/draw-run/modules/draw-enumeration/modules/draw-pool/draw-pool.service.ts:209` |
| `DrawEnumerationService.reduce(…)` | 1 | `EnumerationService.count` | `projects/meanderaw/meanderaw-cli/src/modules/draw/modules/draw-run/modules/draw-enumeration/draw-enumeration.service.ts:129` |
| `DrawRunService.commit` | 1 | `DrawRunService.transaction(…)` | `projects/meanderaw/meanderaw-cli/src/modules/draw/modules/draw-run/draw-run.service.ts:44` |
| `DrawRunService.transaction(…)` | 1 | `DrawWriteService.dropChangeMarks` | `projects/meanderaw/meanderaw-cli/src/modules/draw/modules/draw-run/draw-run.service.ts:48` |
| `DrawRunService.map(…)` | 1 | `AttributeCatalogService.toSlugs` | `projects/meanderaw/meanderaw-cli/src/modules/draw/modules/draw-run/draw-run.service.ts:79` |
| `DrawRunService.map(…)` | 1 | `DrawRunService.map(…)` | `projects/meanderaw/meanderaw-cli/src/modules/draw/modules/draw-run/draw-run.service.ts:91` |
| `DrawRunService.map(…)` | 1 | `AttributeCatalogService.attributeId` | `projects/meanderaw/meanderaw-cli/src/modules/draw/modules/draw-run/draw-run.service.ts:92` |
| `PathUtilitiesService.continuation` | 1 | `PathUtilitiesService.find(…)` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/path-utilities/path-utilities.service.ts:39` |
| `PathUtilitiesService.find(…)` | 1 | `PathUtilitiesService.opposite` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/path-utilities/path-utilities.service.ts:47` |
| `PathUtilitiesService.neighborPairs` | 1 | `PathUtilitiesService.map(…)` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/path-utilities/path-utilities.service.ts:147` |
| `PathUtilitiesService.signedTurns` | 1 | `PathUtilitiesService.filter(…)` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/path-utilities/path-utilities.service.ts:188` |
| `PathCountAttributesService.compute` | 1 | `PathCountAttributesService.counts` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/path-utilities/modules/path-count-attributes/path-count-attributes.service.ts:41` |
| `PathCountAttributesService.counts` | 1 | `PathCountAttributesService.measure` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/path-utilities/modules/path-count-attributes/path-count-attributes.service.ts:48` |
| `carrying` | 1 | `pointsWhere` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/modules/point-utilities/point-count-attributes.constants.ts:17` |
| `PointCountAttributesService.map(…)` | 1 | `PointCountAttributesService.evaluator` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/modules/point-utilities/point-count-attributes.service.ts:24` |
| `ReversesAtItsTightestTurnAttributeService.checkFinalLoopTurn` | 1 | `ReversesAtItsTightestTurnAttributeService.applyTurn` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/path-utilities/modules/reverses-at-its-tightest-turn-attribute/reverses-at-its-tightest-turn-attribute.service.ts:127` |
| `ReversesAtItsTightestTurnAttributeService.findStartNode` | 1 | `ReversesAtItsTightestTurnAttributeService.getNeighbors` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/path-utilities/modules/reverses-at-its-tightest-turn-attribute/reverses-at-its-tightest-turn-attribute.service.ts:164` |
| `ReversesAtItsTightestTurnAttributeService.getDirection` | 1 | `ReversesAtItsTightestTurnAttributeService.parseKey` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/path-utilities/modules/reverses-at-its-tightest-turn-attribute/reverses-at-its-tightest-turn-attribute.service.ts:190` |
| `ReversesAtItsTightestTurnAttributeService.isJunctionFree` | 1 | `PointUtilitiesService.armCount` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/path-utilities/modules/reverses-at-its-tightest-turn-attribute/reverses-at-its-tightest-turn-attribute.service.ts:216` |
| `ReversesAtItsTightestTurnAttributeService.tracePaths` | 1 | `ReversesAtItsTightestTurnAttributeService.traceSinglePath` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/path-utilities/modules/reverses-at-its-tightest-turn-attribute/reverses-at-its-tightest-turn-attribute.service.ts:235` |
| `SubmatrixUtilitiesService.glyphCells` | 1 | `SubmatrixUtilitiesService.flatMap(…)` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/submatrix-utilities.service.ts:40` |
| `SubmatrixUtilitiesService.digitGrid` | 1 | `SubmatrixUtilitiesService.map(…)` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/submatrix-utilities.service.ts:114` |
| `SubmatrixUtilitiesService.map(…)` | 1 | `SubmatrixUtilitiesService.map(…)` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/submatrix-utilities.service.ts:120` |
| `SubmatrixUtilitiesService.map(…)` | 1 | `SubmatrixUtilitiesService.pointDigitAt` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/submatrix-utilities.service.ts:121` |
| `SubmatrixUtilitiesService.glyphFormula` | 1 | `SubmatrixUtilitiesService.map(…)` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/submatrix-utilities.service.ts:131` |
| `SubmatrixUtilitiesService.map(…)` | 1 | `SubmatrixUtilitiesService.from(…)` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/submatrix-utilities.service.ts:133` |
| `SubmatrixUtilitiesService.glyphWindow` | 1 | `SubmatrixUtilitiesService.map(…)` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/submatrix-utilities.service.ts:147` |
| `EmbeddedUCountAttributeService.windowDigits` | 1 | `SubmatrixUtilitiesService.pointDigitAt` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/modules/embedded-u-count-attribute/embedded-u-count-attribute.service.ts:68` |
| `LetterUtilitiesService.characters` | 1 | `LetterUtilitiesService.from(…)` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/modules/letter-utilities/letter-utilities.service.ts:65` |
| `LetterUtilitiesService.description` | 1 | `LetterUtilitiesService.drawing` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/modules/letter-utilities/letter-utilities.service.ts:94` |
| `LetterUtilitiesService.compute` | 1 | `LetterUtilitiesService.count` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/modules/letter-utilities/letter-utilities.service.ts:129` |
| `LetterUtilitiesService.parse` | 1 | `LetterUtilitiesService.isTurn` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/modules/letter-utilities/letter-utilities.service.ts:215` |
| `LetterUtilitiesService.from(…)` | 1 | `LetterUtilitiesService.map(…)` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/modules/letter-utilities/letter-utilities.service.ts:244` |
| `LetterUtilitiesService.map(…)` | 1 | `LetterUtilitiesService.mapArms` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/modules/letter-utilities/letter-utilities.service.ts:246` |
| `LetterUtilitiesService.map(…)` | 1 | `LetterUtilitiesService.evaluator` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/modules/letter-utilities/letter-utilities.service.ts:275` |
| `LetterUtilitiesService.map(…)` | 1 | `LetterUtilitiesService.mapArms` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/modules/letter-utilities/letter-utilities.service.ts:292` |
| `LetterUtilitiesService.map(…)` | 1 | `LetterUtilitiesService.mapArms` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/modules/letter-utilities/letter-utilities.service.ts:306` |
| `LetterUtilitiesService.orientations` | 1 | `LetterUtilitiesService.map(…)` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/modules/letter-utilities/letter-utilities.service.ts:316` |
| `LetterUtilitiesService.map(…)` | 1 | `LetterUtilitiesService.orientation` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/modules/letter-utilities/letter-utilities.service.ts:321` |
| `LetterUtilitiesService.reduce(…)` | 1 | `LetterUtilitiesService.turnQuarter` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/modules/letter-utilities/letter-utilities.service.ts:336` |
| `LetterAttributesService.constructor` | 1 | `LetterAttributesService.flatMap(…)` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/modules/letter-utilities/modules/letter-attributes/letter-attributes.service.ts:19` |
| `LetterAttributesService.flatMap(…)` | 1 | `LetterUtilitiesService.evaluators` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/modules/letter-utilities/modules/letter-attributes/letter-attributes.service.ts:23` |
| `RectangleUtilitiesService.from(…)` | 1 | `SubmatrixUtilitiesService.pointDigitAt` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/modules/rectangle-utilities/rectangle-utilities.service.ts:112` |
| `RectangleUtilitiesService.from(…)` | 1 | `SubmatrixUtilitiesService.pointDigitAt` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/modules/rectangle-utilities/rectangle-utilities.service.ts:119` |
| `RectangleUtilitiesService.sideLength` | 1 | `SubmatrixUtilitiesService.pointDigitAt` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/modules/rectangle-utilities/rectangle-utilities.service.ts:141` |
| `RectangleUtilitiesService.countIsolatedRectangles` | 1 | `RectangleUtilitiesService.isIsolatedRectangleAt` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/modules/rectangle-utilities/rectangle-utilities.service.ts:173` |
| `RunUtilitiesService.compute` | 1 | `RunUtilitiesService.longestHorizontalRunLength` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/modules/run-utilities/run-utilities.service.ts:28` |
| `RunUtilitiesService.compute` | 1 | `RunUtilitiesService.longestVerticalRunLength` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/modules/run-utilities/run-utilities.service.ts:41` |
| `RunUtilitiesService.longestHorizontalRunLength` | 1 | `RunUtilitiesService.map(…)` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/modules/run-utilities/run-utilities.service.ts:99` |
| `RunUtilitiesService.map(…)` | 1 | `RunUtilitiesService.longestRowRunLength` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/modules/run-utilities/run-utilities.service.ts:106` |
| `RunUtilitiesService.longestVerticalRunLength` | 1 | `RunUtilitiesService.from(…)` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/modules/run-utilities/run-utilities.service.ts:114` |
| `RunUtilitiesService.from(…)` | 1 | `RunUtilitiesService.longestColumnRunLength` | `projects/meanderaw/meanderaw-cli/src/modules/attributes/modules/submatrix-utilities/modules/run-utilities/run-utilities.service.ts:121` |
| `main` | 1 | `createCommandFactoryOptions` | `projects/meanderaw/meanderaw-cli/src/meanderaw-cli.main.ts:9` |
| `bootstrap` | 1 | `on(…)` | `projects/meanderaw/meanderaw-cli/src/worker.ts:19` |

</details>
<!-- callidescope:end -->
