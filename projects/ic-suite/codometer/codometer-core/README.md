# @codometer/core

[![npm](https://img.shields.io/npm/v/@codometer/core?logo=npm&label=npm)](https://www.npmjs.com/package/@codometer/core)

Codometer's analysis, in one package. It parses every language a repository holds and measures its comments, finds the files a run covers, counts their compressed and uncompressed size, evaluates whatever counters a configuration declares of its own, and holds every measured metric to the limits written against it. It also lists
what a branch created, updated, deleted and moved, reading both sides through
git (2.34 or later).

It is one package rather than several because its parts only ever run together. Discovery, size, customization, and limits are a handful of files that never import another, and the language analyzers feed the measurement that a run is had to join, so that join lives here rather than in the command-line host that used to hold it.

The run lives here too. `run/` resolves the configuration, measures, renders through `@codometer/output`, and writes, for `measure`, `compare`, and `configuration` alike. It takes the working directory as an argument and returns what its host should log rather than logging it; `@codometer/cli` logs that, prints, and sets the exit code. The analysis services beneath it still log the inputs they skip through `LoggerService`.

## Test

```bash
nx run codometer-core:vitest
```

## 👔 Conformetry

This project was generated from the [nestjs-service-project](../../../../configuration/ic-suite/conformetry-templates/nestjs-service-project) conformetry template.
