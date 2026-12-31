# 🐍 Python through an interpreter

Python analysis runs through an actual interpreter rather than a parser written
in TypeScript. That buys correctness and costs portability, and this example is
both halves.

## Run it

```bash
cd examples/corpus
codometer --config ../python/uv.config.ts --format json \
  | jq '.targets[0].metrics[] | select(.path | startswith("python."))'
```

## What is here

```text
python/
├── default-interpreter.config.ts     nothing declared — python3 on PATH
├── uv.config.ts                      python: { command: "uv run python" }
└── unreachable-interpreter.config.ts an interpreter that is not installed
```

| Example | Declares | `python.classes` |
| ------- | -------- | ---------------- |
| [`default-interpreter.config.ts`](default-interpreter.config.ts) | nothing — `python3` on PATH | 3 |
| [`uv.config.ts`](uv.config.ts) | `python: { command: "uv run python" }` | 3 |
| [`unreachable-interpreter.config.ts`](unreachable-interpreter.config.ts) | an interpreter that is not installed | none: the input fails |

The first two agree **on a machine whose `python3` is adequate**, and the test
asserts that agreement rather than assuming it. Naming the interpreter is what
stops the numbers depending on which machine the run happened on — a continuous
integration runner without `python3`, or with one too old for a sample's syntax,
gets the third row.

## A missing interpreter is a failure

The third row fails its input rather than counting no Python, and says what to
set:

```text
could not measure Python with `python-that-is-not-installed`: /bin/sh: 1: python-that-is-not-installed: not found. Install Python 3, or set `python: { command }` in the codometer configuration to the command that starts it, such as `uv run python`.
```

The run exits 1 under any `--check`. Without one it exits 0, as every run that
only prints does, but its report holds the failure and no target.

## One missing interpreter, two groups

A notebook's code cells go to the same interpreter, so a folder with notebooks
and no Python file fails the same way. That is
[composition](../../README.md#notebooks-measured-by-composition) seen from the
failure side.

## Next

[targets](../targets/README.md), for measuring files the corpus does not hold.
