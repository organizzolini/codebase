# coinagerie-interface

The contracts leaf of the coinagerie package graph: the glossary and vocabulary-report shapes, the anchor, heading, and emoji constants that mark a generated glossary block, and the configuration and glossary errors. Keep it to types, constants, keyword lists, and error classes. It depends on no other workspace package.

## Modules

- `coinagerie-interface/` — `coinagerie-interface.types.ts` declares the configuration shape (`CoinagerieConfiguration`, `FoldWord`, `ConfigurationOverrides`, and the rest) alongside `Glossary`, `GlossaryDifference`, and `VocabularyReport`, and `coinagerie-interface.constants.ts` holds `COINAGERIE_START_ANCHOR`, `COINAGERIE_END_ANCHOR`, `COINAGERIE_HEADING`, the per-language keyword lists, and the error classes.
