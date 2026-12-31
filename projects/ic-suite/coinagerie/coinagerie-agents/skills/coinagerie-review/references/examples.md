# Worked examples

Names are illustrative.

## 1. A burst of new words

The comparison lists nine created words: `lattice`, `weave`, `strand`, `warp`,
`weft`, `loom`, `thread`, `knot`, `selvage`.

- `thread`: the glossary already holds `strand`, and the code uses both for one
  thing. **Synonym.** Rename to `strand`.
- `loom`, `warp`, `weft`, `weave`, `selvage`: textile terms from one new
  module, meaningful only together. **Defined concept**, but five metaphors for
  a three-step pipeline.
- `lattice`, `knot`: each used once. Are they needed?

**Finding (question):** a vocabulary arrived. Either define the five together as
the module's language, or rename to the existing pipeline words. Rename
`thread` to `strand` now.

## 2. A rename that lost its definition

The comparison deletes `hold` and creates `reservation`, `undefined`. The code
renamed `HoldService` to `ReservationService`, and the old glossary reads
`- **hold**: A reservation that keeps one copy aside...`.

**Finding (definition):** carry the removed prose to `reservation`, fixing the
symbol and file it names. Recover it from the glossary's history.

## 3. An accident

The comparison creates `set`. No identifier is named `set`; searching shows
`UserSettings` and `settingsPath`. `settings` folds to `set`. **Not a new
concept.** If `settings` is the meaning, define it there; do not exclude `set`.
