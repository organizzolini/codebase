<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/affirmancy/affirmancy-core`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 221 |
| Files | 53 |
| Calls traced | 247 |
| Call stacks | 4 |
| Deepest stack | 13 |
| Stacks through recursion | 1 |
| Unfollowable calls | 13 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 17 |
| `maximumCallableBreadth` | none |

### Call stacks (depth)

**1. `ReferenceDocumentService.run`** — depth ≥ 13 · orphan-root

```text
🚀 ReferenceDocumentService.run(subjectReference: SubjectReference): Promise<ReferenceDocumentRun> [projects/affirmancy/affirmancy-core/src/modules/reference-document/reference-document.service.ts:76]
   ↳ Writes the reference document as a new thread; a failure throws a `ThreadFailedError` carrying the thread id.
  └─> ReferenceDocumentService.addNode(…)(…): Promise<UpdateType<{ modelCalls: BaseChannel<readonly ModelCall[], readonly ModelCall[] | OverwriteValue<readonly ModelCall[]>, unknown>; query: LastValue<string>; ... 5 more ...; tokenUsage: BaseChannel<...>; }>> [projects/affirmancy/affirmancy-core/src/modules/reference-document/reference-document.service.ts:86]
    └─> ResearchGraphService.searchSources(state: ResearchState): Promise<ResearchUpdate> [projects/affirmancy/affirmancy-core/src/modules/research-graph/research-graph.service.ts:88]
       ↳ Searches for the subject and returns the query and the rendered pages; fails with `NoSourcesError` if none could be…
      └─> ResearchService.gatherSources(query: string): Promise<ResearchSource[]> [projects/affirmancy/affirmancy-core/src/modules/research/research.service.ts:160]
         ↳ Returns the readable pages among the first twelve results, each cut to 32,000 characters; fails when none are left.
        └─> ResearchService.map(…)(result: SearxngResult): Promise<ExtractedSource | undefined> [projects/affirmancy/affirmancy-core/src/modules/research/research.service.ts:163]
          └─> ResearchService.extractResult(result: SearxngResult): Promise<ExtractedSource | undefined> [projects/affirmancy/affirmancy-core/src/modules/research/research.service.ts:48]
             ↳ Downloads a result and extracts its text; `undefined` when either step gave nothing, the download having logged why.
            └─> SourceDownloadService.download(url: string): Promise<string | undefined> [projects/affirmancy/affirmancy-core/src/modules/research/modules/source-download/source-download.service.ts:314]
               ↳ Returns the page's markup, or `undefined` after logging why the page was skipped.
              └─> SourceDownloadService.fetchMarkup(url: string): Promise<string> [projects/affirmancy/affirmancy-core/src/modules/research/modules/source-download/source-download.service.ts:133]
                 ↳ Returns the page's markup, or throws the reason it is not worth keeping.
                └─> SourceDownloadService.fetchPage(url: string, signal: AbortSignal): Promise<Response> [projects/affirmancy/affirmancy-core/src/modules/research/modules/source-download/source-download.service.ts:159]
                   ↳ Requests the address and follows redirects by hand, checking each hop before requesting it; one timeout covers all.
                  └─> SourceDownloadService.assertPublicAddress(address: string, signal: AbortSignal): Promise<void> [projects/affirmancy/affirmancy-core/src/modules/research/modules/source-download/source-download.service.ts:48]
                     ↳ Throws unless the address is a web address that resolves only to public IP addresses; the lookup honors the signal.
                    └─> SourceDownloadService.raceAgainstSignal<Value>(pending: Promise<Value>, signal: AbortSignal): Promise<Value> [projects/affirmancy/affirmancy-core/src/modules/research/modules/source-download/source-download.service.ts:377]
                       ↳ Settles like `pending`, or rejects with the signal's reason once it aborts.
                      └─> SourceDownloadService.anonymous(…): void [projects/affirmancy/affirmancy-core/src/modules/research/modules/source-download/source-download.service.ts:384]
                        └─> SourceDownloadService.addEventListener(…)(): void [projects/affirmancy/affirmancy-core/src/modules/research/modules/source-download/source-download.service.ts:387]
```

**2. `renderNodeAsText`** — depth 6 · orphan-root

```text
🚀 renderNodeAsText(node: Node): string [projects/affirmancy/affirmancy-core/src/modules/research/modules/source-extraction/source-extraction.utilities.ts:18]
   ↳ Renders a node as plain text, one line per block, so table cells, list items and headings stay apart.
  └─> writeNode(node: Node, separator: " " | "\n"): string (cycle) [projects/affirmancy/affirmancy-core/src/modules/research/modules/source-extraction/source-extraction.utilities.ts:55]
     ↳ What `separator` puts around a block: a newline in a page, a space in a cell.
    └─> writeRow(row: Element): string (cycle) [projects/affirmancy/affirmancy-core/src/modules/research/modules/source-extraction/source-extraction.utilities.ts:88]
       ↳ A row's cells, each flattened to one line, between bars.
      └─> map(…)(cell: Element): string (cycle) [projects/affirmancy/affirmancy-core/src/modules/research/modules/source-extraction/source-extraction.utilities.ts:93]
        └─> map(…)(child: ChildNode): string (cycle) [projects/affirmancy/affirmancy-core/src/modules/research/modules/source-extraction/source-extraction.utilities.ts:79]
          └─> isText(node: Node): node is Text [projects/affirmancy/affirmancy-core/src/modules/research/modules/source-extraction/source-extraction.utilities.ts:39]
             ↳ Whether the node is a piece of text.
```

**3. `transform(…)`** — depth 2 · orphan-root

```text
🚀 transform(…)(texts: string[]): string[] [projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.constants.ts:54]
  └─> map(…)(text: string): string [projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.constants.ts:54]
```

<details>
<summary>1 more call stacks</summary>

**4. `sleep`** — depth 2 · orphan-root

```text
🚀 sleep(milliseconds: number): Promise<void> [projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/affirmation-graph.utilities.ts:82]
   ↳ Waits for real; the production `AFFIRMATION_RETRY_DELAY`.
  └─> anonymous(resolve: (value: unknown) => void): void [projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/affirmation-graph.utilities.ts:83]
```

</details>

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `AffirmationGraphService.run` | 14 | `ResearchGraphService.beginThread`, `AffirmationGraphService.loadGrammars`, `AffirmationGraphService.addConditionalEdges(…)`, `AffirmationGraphService.addConditionalEdges(…)`, `AffirmationGraphService.addConditionalEdges(…)`, `AffirmationGraphService.addNode(…)`, `AffirmationGraphService.addNode(…)`, `AffirmationGraphService.addNode(…)`, `AffirmationGraphService.addNode(…)`, `AffirmationGraphService.addNode(…)`, `AffirmationGraphService.addNode(…)`, `AffirmationGraphService.addNode(…)`, `AffirmationGraphService.invokeThread(…)`, `invokeThread` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/affirmation-graph.service.ts:385` |
| `AffirmationGraphService.validateAffirmations` | 10 | `currentGrammar`, `AffirmationGraphService.reviewCandidate`, `AffirmationGraphService.map(…)`, `AffirmationGraphService.filter(…)`, `AffirmationGraphService.flatMap(…)`, `AffirmationGraphService.flatMap(…)`, `AffirmationGraphService.map(…)`, `sumTokenUsage`, `AffirmationGraphService.flatMap(…)`, `describeMissingAffirmations` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/affirmation-graph.service.ts:471` |
| `ThreadsService.viewThread` | 9 | `ThreadService.getWholeThread`, `ThreadService.getThread`, `parseThread`, `toThreadRow`, `ThreadNotFoundError.constructor`, `documentsOf`, `grammarsOf`, `threadViewExtrasOf`, `tokenUsageOf` | `projects/affirmancy/affirmancy-core/src/modules/threads/threads.service.ts:140` |

<details>
<summary>106 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `formatThreadView` | 7 | `map(…)`, `formatHeader`, `section`, `fenced`, `flatMap(…)`, `map(…)`, `map(…)` | `projects/affirmancy/affirmancy-core/src/modules/threads/threads.utilities.ts:50` |
| `SourceDownloadService.fetchMarkup` | 6 | `SourceDownloadService.fetchPage`, `SourceDownloadService.assertUsable`, `SourceDownloadService.decodeBody`, `SourceDownloadService.readBody`, `SourceDownloadSkip.constructor`, `SourceDownloadService.isBotChallenge` | `projects/affirmancy/affirmancy-core/src/modules/research/modules/source-download/source-download.service.ts:133` |
| `writeNode` | 6 | `isText`, `isElement`, `writeRow`, `map(…)`, `breaksText`, `linePrefix` | `projects/affirmancy/affirmancy-core/src/modules/research/modules/source-extraction/source-extraction.utilities.ts:55` |
| `AffirmationGraphService.generateAffirmations` | 6 | `currentGrammar`, `retryDelayMilliseconds`, `PromptService.affirmationsGenerateAffirmations`, `InferenceService.generateStructured`, `AffirmationGraphService.filter(…)`, `AffirmationGraphService.map(…)` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/affirmation-graph.service.ts:321` |
| `ResearchService.gatherSources` | 5 | `ResearchService.firstOfEachAddress`, `SearxngService.search`, `ResearchService.map(…)`, `ResearchService.selectSources`, `NoSourcesError.constructor` | `projects/affirmancy/affirmancy-core/src/modules/research/research.service.ts:160` |
| `ResearchGraphService.beginThread` | 5 | `ResearchService.requireSearxng`, `findSubject`, `CheckpointerService.startThread`, `CheckpointerService.saver`, `describeSubjectType` | `projects/affirmancy/affirmancy-core/src/modules/research-graph/research-graph.service.ts:51` |
| `AffirmationGraphService.reviewCandidate` | 5 | `AffirmationGraphService.validate`, `AffirmationGraphService.map(…)`, `AffirmationGraphService.map(…)`, `AffirmationGraphService.filter(…)`, `AffirmationGraphService.map(…)` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/affirmation-graph.service.ts:139` |
| `ReferenceDocumentService.run` | 5 | `ResearchGraphService.beginThread`, `ReferenceDocumentService.addNode(…)`, `ReferenceDocumentService.addNode(…)`, `ReferenceDocumentService.invokeThread(…)`, `invokeThread` | `projects/affirmancy/affirmancy-core/src/modules/reference-document/reference-document.service.ts:76` |
| `describeGrammar` | 4 | `flatMap(…)`, `map(…)`, `grammarRules`, `map(…)` | `projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.utilities.ts:17` |
| `AffirmationGraphService.loadGrammars` | 4 | `AffirmationGraphService.map(…)`, `AffirmationGraphService.filter(…)`, `AffirmationGraphService.map(…)`, `AffirmationGraphService.map(…)` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/affirmation-graph.service.ts:89` |
| `ThreadsService.formatTable` | 4 | `ThreadsService.map(…)`, `ThreadsService.formatRow(…)`, `ThreadsService.formatRow`, `ThreadsService.map(…)` | `projects/affirmancy/affirmancy-core/src/modules/threads/threads.service.ts:72` |
| `grammarRules` | 3 | `filter(…)`, `map(…)`, `personRule` | `projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.utilities.ts:59` |
| `PromptService.affirmationsGenerateAffirmations` | 3 | `PromptService.messages`, `PromptService.subjectValues`, `PromptService.grammarValues` | `projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:92` |
| `SourceDownloadService.assertPublicAddress` | 3 | `SourceDownloadSkip.constructor`, `SourceDownloadService.raceAgainstSignal`, `SourceDownloadService.find(…)` | `projects/affirmancy/affirmancy-core/src/modules/research/modules/source-download/source-download.service.ts:48` |
| `SourceDownloadService.isBotChallenge` | 3 | `SourceDownloadService.replaceAll(…)`, `SourceDownloadService.titleOf`, `SourceDownloadService.visibleTextOf` | `projects/affirmancy/affirmancy-core/src/modules/research/modules/source-download/source-download.service.ts:333` |
| `ResearchGraphService.searchSources` | 3 | `PromptService.searchSourcesQuery`, `ResearchService.gatherSources`, `ResearchService.renderSources` | `projects/affirmancy/affirmancy-core/src/modules/research-graph/research-graph.service.ts:88` |
| `AffirmationGraphService.map(…)` | 3 | `toIdentifiedGrammar`, `AffirmationGraphService.map(…)`, `AffirmationGraphService.filter(…)` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/affirmation-graph.service.ts:128` |
| `AffirmationGraphService.validate` | 3 | `PromptService.affirmationsValidateAffirmation`, `PromptService.affirmationsValidateAffirmationSubject`, `InferenceService.generateStructured` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/affirmation-graph.service.ts:184` |
| `grammarsOf` | 3 | `find(…)`, `filter(…)`, `describeGrammar` | `projects/affirmancy/affirmancy-core/src/modules/threads/threads.utilities.ts:83` |
| `PromptService.affirmationsAnalyzeDocument` | 2 | `PromptService.messages`, `PromptService.subjectValues` | `projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:76` |
| `PromptService.affirmationsAnalyzeSources` | 2 | `PromptService.messages`, `PromptService.subjectValues` | `projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:84` |
| `PromptService.affirmationsGenerateDocument` | 2 | `PromptService.messages`, `PromptService.subjectValues` | `projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:103` |
| `PromptService.affirmationsGenerateDocumentFromSources` | 2 | `PromptService.messages`, `PromptService.subjectValues` | `projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:113` |
| `PromptService.affirmationsValidateAffirmation` | 2 | `PromptService.messages`, `PromptService.grammarValues` | `projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:123` |
| `PromptService.affirmationsValidateAffirmationSubject` | 2 | `PromptService.messages`, `PromptService.subjectValues` | `projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:133` |
| `PromptService.searchSourcesQuery` | 2 | `renderTemplate`, `PromptService.subjectValues` | `projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:147` |
| `SearxngService.reach` | 2 | `SearxngTimeoutError.constructor`, `SearxngUnreachableError.constructor` | `projects/affirmancy/affirmancy-core/src/modules/research/modules/searxng/searxng.service.ts:35` |
| `SearxngService.search` | 2 | `SearxngService.reach`, `SearxngService.map(…)` | `projects/affirmancy/affirmancy-core/src/modules/research/modules/searxng/searxng.service.ts:65` |
| `SourceDownloadService.fetchPage` | 2 | `SourceDownloadService.assertPublicAddress`, `SourceDownloadSkip.constructor` | `projects/affirmancy/affirmancy-core/src/modules/research/modules/source-download/source-download.service.ts:159` |
| `SourceDownloadService.download` | 2 | `SourceDownloadService.fetchMarkup`, `SourceDownloadService.describeFailure` | `projects/affirmancy/affirmancy-core/src/modules/research/modules/source-download/source-download.service.ts:314` |
| `writeRow` | 2 | `filter(…)`, `map(…)` | `projects/affirmancy/affirmancy-core/src/modules/research/modules/source-extraction/source-extraction.utilities.ts:88` |
| `ResearchService.extractResult` | 2 | `SourceDownloadService.download`, `SourceExtractionService.extract` | `projects/affirmancy/affirmancy-core/src/modules/research/research.service.ts:48` |
| `ResearchService.selectSources` | 2 | `ResearchService.problemWith`, `ResearchService.truncate` | `projects/affirmancy/affirmancy-core/src/modules/research/research.service.ts:107` |
| `AffirmationGraphService.analyzeDocument` | 2 | `AffirmationGraphService.writeDocument`, `PromptService.affirmationsAnalyzeDocument` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/affirmation-graph.service.ts:245` |
| `AffirmationGraphService.analyzeSources` | 2 | `AffirmationGraphService.writeDocument`, `PromptService.affirmationsAnalyzeSources` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/affirmation-graph.service.ts:265` |
| `AffirmationGraphService.finishGrammar` | 2 | `currentGrammar`, `GenerationService.addAffirmations` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/affirmation-graph.service.ts:285` |
| `AffirmationGraphService.generateDocument` | 2 | `AffirmationGraphService.writeDocument`, `PromptService.affirmationsGenerateDocument` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/affirmation-graph.service.ts:365` |
| `ReferenceDocumentService.generateDocument` | 2 | `PromptService.affirmationsGenerateDocumentFromSources`, `InferenceService.generate` | `projects/affirmancy/affirmancy-core/src/modules/reference-document/reference-document.service.ts:49` |
| `flatMap(…)` | 2 | `section`, `fenced` | `projects/affirmancy/affirmancy-core/src/modules/threads/threads.utilities.ts:57` |
| `threadViewExtrasOf` | 2 | `map(…)`, `filter(…)` | `projects/affirmancy/affirmancy-core/src/modules/threads/threads.utilities.ts:122` |
| `formatModelCall` | 2 | `flatMap(…)`, `fenced` | `projects/affirmancy/affirmancy-core/src/modules/threads/threads.utilities.ts:215` |
| `ThreadsService.map(…)` | 2 | `ThreadsService.formatRow(…)`, `ThreadsService.formatRow` | `projects/affirmancy/affirmancy-core/src/modules/threads/threads.service.ts:94` |
| `ThreadsService.listThreads` | 2 | `ThreadService.listThreads`, `ThreadsService.flatMap(…)` | `projects/affirmancy/affirmancy-core/src/modules/threads/threads.service.ts:101` |
| `ThreadsService.renderThread` | 2 | `ThreadsService.viewThread`, `formatThreadView` | `projects/affirmancy/affirmancy-core/src/modules/threads/threads.service.ts:119` |
| `ThreadsService.renderThreads` | 2 | `ThreadsService.listThreads`, `ThreadsService.formatTable` | `projects/affirmancy/affirmancy-core/src/modules/threads/threads.service.ts:131` |
| `transform(…)` | 1 | `map(…)` | `projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.constants.ts:54` |
| `map(…)` | 1 | `toSpecifier` | `projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.utilities.ts:30` |
| `describeSubjectType` | 1 | `map(…)` | `projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.utilities.ts:35` |
| `renderTemplate` | 1 | `replace(…)` | `projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.utilities.ts:43` |
| `PromptService.grammarValues` | 1 | `describeGrammar` | `projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:40` |
| `PromptService.messages` | 1 | `renderTemplate` | `projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:54` |
| `SearxngUnreachableError.constructor` | 1 | `SearxngUnreachableError.describe` | `projects/affirmancy/affirmancy-core/src/modules/research/modules/searxng/searxng.constants.ts:39` |
| `SearxngService.requireReachable` | 1 | `SearxngService.reach` | `projects/affirmancy/affirmancy-core/src/modules/research/modules/searxng/searxng.service.ts:58` |
| `SourceDownloadService.find(…)` | 1 | `SourceDownloadService.isForbiddenAddress` | `projects/affirmancy/affirmancy-core/src/modules/research/modules/source-download/source-download.service.ts:64` |
| `SourceDownloadService.assertUsable` | 1 | `SourceDownloadService.assertUsableHeaders` | `projects/affirmancy/affirmancy-core/src/modules/research/modules/source-download/source-download.service.ts:76` |
| `SourceDownloadService.assertUsableHeaders` | 1 | `SourceDownloadSkip.constructor` | `projects/affirmancy/affirmancy-core/src/modules/research/modules/source-download/source-download.service.ts:86` |
| `SourceDownloadService.hiddenElementEnd` | 1 | `SourceDownloadService.find(…)` | `projects/affirmancy/affirmancy-core/src/modules/research/modules/source-download/source-download.service.ts:200` |
| `SourceDownloadService.find(…)` | 1 | `SourceDownloadService.endsTagName` | `projects/affirmancy/affirmancy-core/src/modules/research/modules/source-download/source-download.service.ts:206` |
| `SourceDownloadService.readBody` | 1 | `SourceDownloadSkip.constructor` | `projects/affirmancy/affirmancy-core/src/modules/research/modules/source-download/source-download.service.ts:231` |
| `SourceDownloadService.titleOf` | 1 | `SourceDownloadService.endsTagName` | `projects/affirmancy/affirmancy-core/src/modules/research/modules/source-download/source-download.service.ts:251` |
| `SourceDownloadService.visibleTextOf` | 1 | `SourceDownloadService.hiddenElementEnd` | `projects/affirmancy/affirmancy-core/src/modules/research/modules/source-download/source-download.service.ts:272` |
| `SourceDownloadService.raceAgainstSignal` | 1 | `SourceDownloadService.anonymous` | `projects/affirmancy/affirmancy-core/src/modules/research/modules/source-download/source-download.service.ts:377` |
| `SourceDownloadService.anonymous` | 1 | `SourceDownloadService.addEventListener(…)` | `projects/affirmancy/affirmancy-core/src/modules/research/modules/source-download/source-download.service.ts:384` |
| `renderNodeAsText` | 1 | `writeNode` | `projects/affirmancy/affirmancy-core/src/modules/research/modules/source-extraction/source-extraction.utilities.ts:18` |
| `map(…)` | 1 | `writeNode` | `projects/affirmancy/affirmancy-core/src/modules/research/modules/source-extraction/source-extraction.utilities.ts:79` |
| `map(…)` | 1 | `writeNode` | `projects/affirmancy/affirmancy-core/src/modules/research/modules/source-extraction/source-extraction.utilities.ts:93` |
| `SourceExtractionService.readOrWarn` | 1 | `SourceExtractionService.read` | `projects/affirmancy/affirmancy-core/src/modules/research/modules/source-extraction/source-extraction.service.ts:59` |
| `SourceExtractionService.extract` | 1 | `SourceExtractionService.readOrWarn` | `projects/affirmancy/affirmancy-core/src/modules/research/modules/source-extraction/source-extraction.service.ts:74` |
| `normalizeAddress` | 1 | `filter(…)` | `projects/affirmancy/affirmancy-core/src/modules/research/research.utilities.ts:7` |
| `ResearchService.firstOfEachAddress` | 1 | `ResearchService.filter(…)` | `projects/affirmancy/affirmancy-core/src/modules/research/research.service.ts:67` |
| `ResearchService.filter(…)` | 1 | `normalizeAddress` | `projects/affirmancy/affirmancy-core/src/modules/research/research.service.ts:72` |
| `ResearchService.map(…)` | 1 | `ResearchService.extractResult` | `projects/affirmancy/affirmancy-core/src/modules/research/research.service.ts:163` |
| `ResearchService.renderSources` | 1 | `ResearchService.map(…)` | `projects/affirmancy/affirmancy-core/src/modules/research/research.service.ts:175` |
| `ResearchService.requireSearxng` | 1 | `SearxngService.requireReachable` | `projects/affirmancy/affirmancy-core/src/modules/research/research.service.ts:188` |
| `invokeThread` | 1 | `ThreadFailedError.constructor` | `projects/affirmancy/affirmancy-core/src/modules/research-graph/research-graph.utilities.ts:4` |
| `describeMissingAffirmations` | 1 | `describeGrammar` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/affirmation-graph.utilities.ts:42` |
| `describeValidationFailure` | 1 | `describeGrammar` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/affirmation-graph.utilities.ts:55` |
| `sleep` | 1 | `anonymous` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/affirmation-graph.utilities.ts:82` |
| `sumTokenUsage` | 1 | `reduce(…)` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/affirmation-graph.utilities.ts:89` |
| `toIdentifiedGrammar` | 1 | `toGrammarValue` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/affirmation-graph.utilities.ts:101` |
| `AffirmationGraphService.map(…)` | 1 | `describeValidationFailure` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/affirmation-graph.service.ts:162` |
| `AffirmationGraphService.writeDocument` | 1 | `InferenceService.generate` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/affirmation-graph.service.ts:223` |
| `AffirmationGraphService.map(…)` | 1 | `cleanAffirmationText` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/affirmation-graph.service.ts:344` |
| `AffirmationGraphService.addNode(…)` | 1 | `ResearchGraphService.searchSources` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/affirmation-graph.service.ts:402` |
| `AffirmationGraphService.addNode(…)` | 1 | `AffirmationGraphService.analyzeSources` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/affirmation-graph.service.ts:405` |
| `AffirmationGraphService.addNode(…)` | 1 | `AffirmationGraphService.generateDocument` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/affirmation-graph.service.ts:408` |
| `AffirmationGraphService.addNode(…)` | 1 | `AffirmationGraphService.analyzeDocument` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/affirmation-graph.service.ts:411` |
| `AffirmationGraphService.addNode(…)` | 1 | `AffirmationGraphService.generateAffirmations` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/affirmation-graph.service.ts:414` |
| `AffirmationGraphService.addNode(…)` | 1 | `AffirmationGraphService.validateAffirmations` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/affirmation-graph.service.ts:417` |
| `AffirmationGraphService.addNode(…)` | 1 | `AffirmationGraphService.finishGrammar` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/affirmation-graph.service.ts:420` |
| `AffirmationGraphService.invokeThread(…)` | 1 | `recursionLimitFor` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/affirmation-graph.service.ts:449` |
| `ReferenceDocumentService.addNode(…)` | 1 | `ResearchGraphService.searchSources` | `projects/affirmancy/affirmancy-core/src/modules/reference-document/reference-document.service.ts:86` |
| `ReferenceDocumentService.addNode(…)` | 1 | `ReferenceDocumentService.generateDocument` | `projects/affirmancy/affirmancy-core/src/modules/reference-document/reference-document.service.ts:89` |
| `documentsOf` | 1 | `flatMap(…)` | `projects/affirmancy/affirmancy-core/src/modules/threads/threads.utilities.ts:31` |
| `map(…)` | 1 | `formatGrammar` | `projects/affirmancy/affirmancy-core/src/modules/threads/threads.utilities.ts:64` |
| `map(…)` | 1 | `formatStep` | `projects/affirmancy/affirmancy-core/src/modules/threads/threads.utilities.ts:77` |
| `map(…)` | 1 | `map(…)` | `projects/affirmancy/affirmancy-core/src/modules/threads/threads.utilities.ts:137` |
| `toThreadRow` | 1 | `parseThread` | `projects/affirmancy/affirmancy-core/src/modules/threads/threads.utilities.ts:154` |
| `formatGrammar` | 1 | `map(…)` | `projects/affirmancy/affirmancy-core/src/modules/threads/threads.utilities.ts:180` |
| `map(…)` | 1 | `describeVerdict` | `projects/affirmancy/affirmancy-core/src/modules/threads/threads.utilities.ts:191` |
| `flatMap(…)` | 1 | `fenced` | `projects/affirmancy/affirmancy-core/src/modules/threads/threads.utilities.ts:218` |
| `formatStep` | 1 | `map(…)` | `projects/affirmancy/affirmancy-core/src/modules/threads/threads.utilities.ts:228` |
| `map(…)` | 1 | `formatModelCall` | `projects/affirmancy/affirmancy-core/src/modules/threads/threads.utilities.ts:231` |
| `ThreadsService.map(…)` | 1 | `ThreadsService.map(…)` | `projects/affirmancy/affirmancy-core/src/modules/threads/threads.service.ts:73` |
| `ThreadsService.formatRow` | 1 | `ThreadsService.map(…)` | `projects/affirmancy/affirmancy-core/src/modules/threads/threads.service.ts:80` |
| `ThreadsService.flatMap(…)` | 1 | `toThreadRow` | `projects/affirmancy/affirmancy-core/src/modules/threads/threads.service.ts:115` |

</details>
<!-- callidescope:end -->
