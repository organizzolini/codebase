# Worked examples

The projects, names, and numbers are illustrative.

## 1. A stack that passes and still does not read

A branch adds an export. The gate is green. `depth` on the new entry point prints:

```text
ExportCommand.run
  ExportService.handle
    ExportManager.process
      ExportHelper.doWork
        EphemerisRepository.findRange
```

**Read aloud:** "the export command runs, the service handles, the manager
processes, the helper does work, the repository finds a range." The three middle
frames say nothing the first and last do not. Depth is 5 against a limit of 8.

**Check:** `breadth` on `ExportManager.process` shows one caller and one callee,
so it is a pass-through. `ExportHelper.doWork` has two callers, so it stays.

**Finding (fold, then rename):** remove `ExportManager` so `ExportService` calls
the helper, and rename `doWork` to `buildRows`, which is what its body does.
New stack: `ExportCommand.run -> ExportService.export -> buildRows ->
EphemerisRepository.findRange`. Depth 4, and the sentence is true.

**Not the fix:** lowering the limit to 5 to lock it in, or leaving the stack
because it passes.

## 2. Two kinds of evidence agree

A glossary check shows a new word, `orchestrate`, and the trace shows
`ImportOrchestrator.orchestrate -> ImportCoordinator.coordinate -> ...`. The
layer is named for being a layer, not for a decision it makes. Report one
finding, ranked above either alone.

## 3. A frame from another domain

A calendar stack reads `CalendarService.refresh -> EventMapper.map ->
LexiconService.lookup -> ...`. The hop into the lexicon is mid-stack and nothing
in the names explains it. Run `breadth` on `LexiconService.lookup`: if the
calendar is its only new caller, the dependency is the finding. Ask whether the
calendar should own the word it needs, or receive it from its caller.

## 4. Mixed abstraction levels

`ImportService.run` calls `parseHeader`, `saveRow`, and `reconcileLedger`. The
first two are mechanics, the third is a business step. The stack is short and
every name is fine, but the callee list jumps levels. Extract the mechanics into
one callable so `run` reads as steps of the same size.
