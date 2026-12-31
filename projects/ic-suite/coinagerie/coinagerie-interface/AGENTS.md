# coinagerie-interface

The contracts leaf of the coinagerie package graph: the glossary shape, the measurement and comparison shapes, the anchor and heading constants that mark a generated glossary block, and the configuration and glossary errors. Keep it to types, constants, keyword lists, and error classes. It depends on no other workspace package.

## Modules

- `coinagerie-interface/` — `coinagerie-interface.types.ts` declares the configuration shape (`CoinagerieConfiguration`, `FoldWord`, `ConfigurationOverrides`, and the rest) alongside `Glossary` and `GlossaryDifference`, and `coinagerie-interface.constants.ts` holds `COINAGERIE_START_ANCHOR`, `COINAGERIE_END_ANCHOR`, `COINAGERIE_HEADING`, the per-language keyword lists, and the error classes.

`CoinagerieInterfaceService` and `CoinagerieInterfaceModule` are placeholders, empty on purpose: `conformetry-validate` requires every package from the template to carry them, and nothing imports them.

## Test

```bash
nx run coinagerie-interface:vitest
```

## 👔 Conformetry

Generated from the `nestjs-service-project` template in `configuration/ic-suite/conformetry-templates/`.
