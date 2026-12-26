# affirmancy-core

<!-- cspell:ignore defuddle fbclid gclid hostless sparknotes srsltid thesquaremagazine אAleph -->

The pipeline pieces of `affirmancy` that are not storage and not a command: the
prompts, the Zod shapes the model's answers are checked against, the research
environment and the LangGraph.js graphs. It is a library (`@codebase/affirmancy-core`, private):
no command, no server. `affirmancy-cli` and a later API and web UI build on it.
It depends on `@codebase/inference` (the model, and the Postgres checkpointer
that saves every thread) and `@codebase/affirmancy-db` (the entities the inputs are
shaped like and the affirmations the graphs store).

## Modules

Every folder under `src/modules` is a module, and a module nests the modules
that belong to it under its own `modules` folder. `research` nests the web
research toolchain (`searxng`, `source-download` and `source-extraction`).
`research` sits at the top because two modules use it: `research-graph` and
`affirmancy-cli`'s preflight. `research-graph`, `affirmation-graph`, `prompt`,
`reference-document` and `threads` are siblings at the top: `research-graph` holds
the pieces both `reference-document` and `affirmation-graph` build on, so those two
depend on it, and nothing it holds depends on either. The names below are module
names, not folder paths.

- `prompt`: `PromptService` renders each prompt of the Python `prompts.py` as
  chat messages (`{ role, content }`), except the TypeScript-owned prompts
  under "Prompts", and the Zod schemas the answers are parsed with. Every method is pure, and each prompt method takes one typed input object.
  `PromptService.describeGrammar` builds a grammar's prompt name from its emoji and the
  stored grammar `name`, and derives its specifiers and rules from the
  grammar's value rows.
- `searxng`: `SearxngService` checks at startup that SearxNG answers
  (`requireReachable`, which fails with an error naming
  `nx run infrastructure:searxng:up`) and returns the first 12 results of a
  query (`search`). Only a failed connection gets that hint: a request that
  times out says so, with the address, because a slow server is not a stopped
  one.
- `source-download`: `SourceDownloadService.download(url)` fetches a page with
  Node `fetch` (15 second timeout over every hop and the body, 5 MiB cap, a
  fixed user agent). It resolves `undefined` and logs a warning for anything it
  will not use: a non-web address, an address that resolves to a loopback,
  link-local, private, shared, multicast or unspecified IP address, a redirect
  chain of more than 5 hops, a non-2xx answer, a non-HTML type, an oversize
  body, an empty page, a bot-challenge page, a network failure. The URLs come
  from arbitrary search results, so redirects are followed by hand
  (`redirect: "manual"`) and every hop is resolved with `node:dns` and checked
  against `FORBIDDEN_ADDRESSES` before it is requested. The check cannot stop
  DNS rebinding between the lookup and the request; it closes the redirect and
  literal-address routes into the local network. A response the downloader
  rejects has its body cancelled.
- `source-extraction`: the `SourceExtractor` interface and `SourceExtractionService`,
  its `@mozilla/readability`-on-jsdom implementation, which `ResearchService` injects
  by class. Its decoding, address and challenge checks are methods of
  `SourceDownloadService`, not loose functions.
- `research`: `ResearchService` runs search, download and extraction, then
  applies the dedupe and context-budget rules. It also owns
  `affirmancyEnvironmentSchema`, which merges `searxngEnvironmentSchema`
  (`SEARXNG_HOST`, default `http://localhost:8889`, the compose stack's
  published port, held by `searxng`) with the database and OpenRouter variables
  so a CLI validates one schema.
- `research-graph`: `ResearchGraphService` holds what every graph that begins
  with research shares: the `RESEARCH_STATE` annotation, the `search_sources`
  node (`searchSources`) and `beginThread`, which starts a thread.
- `reference-document`: `ReferenceDocumentService.run(subjectReference)` runs the graph
  `search_sources` then `generate_document` as one thread.
- `affirmation-graph`: `AffirmationGraphService.run(subjectReference, options?)` runs the
  whole affirmation pipeline as one thread (see "Affirmation graph"). It reads the grammars
  through injected `Repository<Grammar>` and `Repository<GrammarExample>`, which its module
  registers with `TypeOrmModule.forFeature`.
- `threads`: `ThreadsService.listThreads`, `renderThreads`, `viewThread` and `renderThread` read the threads
  back from their checkpoints (see "Affirmancy threads").

A subject is named by a `SubjectReference` (`{ subjectId, subjectType }`, from
`affirmancy-db`), because every subject type is its own table and an id alone
is not enough to find the row.

## Graphs

A graph is a LangGraph.js `StateGraph` over an `Annotation.Root` state. A node
is a method of an injectable service, a plain async function over the state
that calls `InferenceService` and `PromptService`; a graph registers it with
`addNode(NAME, async (state) => service.node(state))`.

- Each graph execution is a checkpoint thread. Nothing about it is stored in tables: each graph
  is compiled with the application's `PostgresSaver` (from
  `CheckpointerService` in `@codebase/inference`) and invoked with
  `configurable.thread_id` and metadata. `ResearchGraphService.beginThread(subjectReference,
kind)` does both: it checks SearxNG, loads the subject and returns the saver,
  the invoke configuration and the subject. The metadata every checkpoint keeps
  is `{ application: "affirmancy", kind, subjectId, subjectSlug, subjectType }`
  (`ThreadMetadata`), which is how `listThreads` finds the application's threads.
- A missing SearxNG or an unknown subject fails in `beginThread`, before the first
  checkpoint, so it leaves no thread. A later error leaves `run` as a
  `ThreadFailedError` (`ResearchGraphService.invokeThread`): the original
  message, the original error as `cause`, and the `threadId`, so a caller can
  point at `thread <thread id>`. LangGraph has already saved it as the failed
  step's error, which `viewThread` reports as `failed` with its message. A re-run
  is a new thread.
- Model calls and tokens are state, not rows. A model-calling node returns its
  call in the `modelCalls` channel (`ModelCall`: `stage`, `tier`, the messages,
  the `answer` and the `usage`) and the token counts it cost in `tokenUsage`;
  the reducers append the calls and add the counts. A node asks
  `InferenceService` for a tier; it never builds a client or counts tokens
  itself. `threadId` is in the state too, so a node that stores something can
  name the thread it belongs to.
- The only thing stored outside the checkpoints is the affirmations that passed
  both validators: `GenerationService.addAffirmations(subjectReference, threadId,
{ grammarId, texts })`, once per grammar, when its branch finishes, and a
  distinctness rewrite updates its row in place (`GenerationService.updateText`).
  A thread that fails midway stores the affirmations of the grammars it finished.
- Each graph resolves with its `threadId`, which is what `thread` takes.

### Reusing the research node

`RESEARCH_STATE` (`modelCalls`, `query`, `sources`, `subject`, `subjectId`, `subjectType`,
`threadId`, `tokenUsage`) and `ResearchGraphService.searchSources` are the
reusable unit. The affirmation graph and the reference document graph start the same way:

```ts
const STATE = Annotation.Root({
  ...RESEARCH_STATE.spec,
  document: Annotation<string>(),
});

new StateGraph(STATE)
  .addNode(SEARCH_SOURCES_NODE, async (state) =>
    researchGraph.searchSources(state),
  )
  // ...their own nodes, each returning its model call in `modelCalls`
  .addEdge(START, SEARCH_SOURCES_NODE)
  .compile({ checkpointer: thread.checkpointer });
```

A graph spreads `RESEARCH_STATE.spec` into its own state and adds the fields it
produces. Its module imports `ResearchGraphModule`. `search_sources` returns the
query and the rendered sources; it does not know which document follows. The
reference document graph ends after its document; the affirmation graph extends
the same pipeline in the one thread.

## Affirmancy threads

`ThreadsService` (`ThreadsModule`) reads the threads back. It is a thin typed
layer over `ThreadService` (`ThreadModule`) in `@codebase/inference`, which knows threads
and checkpoints but nothing about what a graph put in them.

- `listThreads({ kind?, subjectSlug?, limit })` resolves `ThreadRow[]`, newest first:
  `{ threadId, kind, subjectSlug, subjectType, status, startedAt, stepCount,
totalTokens }`. It only lists threads whose metadata names this application.
- `viewThread(threadId, { includeMessages? })` resolves a `ThreadView`: the row, the
  `subjectId`, `tokenUsage`, `documents` (titled by kind), `sources`, the
  `grammars` with every affirmation the validators judged and how each
  grammar ended, `validationFailures`, the failed step's `errorMessage`, and
  with `includeMessages` the nodes and model calls of each step that made a call (`steps`). An id that is
  not a thread of this application throws `ThreadNotFoundError` (from `@codebase/inference`), naming it.
- `renderThreads({ kind?, subjectSlug?, limit })` resolves the matching threads as an aligned
  text table (numbers to the right), or `No threads match.`; it is what the `threads` command prints.
- `renderThread(threadId, { format, includeMessages? })` resolves the same view as text: `json` is
  the view serialized, `markdown` (`formatThreadView`) has a header and one section per part that
  has content. This is what the CLI's `thread` command prints.
- Status comes from the newest checkpoint: `failed` when a task's error was
  recorded, `incomplete` when a node was still waiting to run (the process was
  killed, or the graph was interrupted), otherwise `completed`.
- The final state is read with lenient Zod schemas (`threadStateSchema`): every
  section is optional because a failed thread stops before some of them.

## Affirmation graph

`AffirmationGraphService.run(subjectReference, { grammarIds? })` ports the Python pipeline's
last graph and is what `affirmancy-cli generate-affirmations` calls. It does not call
`ReferenceDocumentService`: that service writes a document straight from the
sources, while this pipeline goes through the source analysis. It reuses
`searchSources` and `beginThread` and owns one thread, with the same failure rules
as the reference document graph. It resolves `{ distinctness, outcomes, threadId, tokenUsage,
validationFailures }`, where `distinctness` is `{ rounds, rewrittenCount, knownRepeats }`: the
distinctness checks run, the affirmations rewritten over all of them, and the known repeat groups (`{ texts }[]`).

```text
search_sources -> analyze_sources -> generate_document -> analyze_document
  -> write_facets -> assign_facets -> [per grammar, parallel] write_grammar
  -> check_distinctness -> (groups left, checks run <= 3) [per non-keeper affirmation, parallel]
       rewrite_clashes -> check_distinctness -> ... -> END
```

- Tiers: analyses analytical, the document generative, affirmations creative,
  both validators validator. Every call is added to `modelCalls` with its stage
  (`analyze_sources`, `generate_document`, `analyze_document`, `write_facets`,
  `assign_facets`, `generate_affirmations`, `validate_grammar`, `validate_subject`, `check_distinctness`,
  `rewrite_affirmation`). The two
  analyses and the document are the `sourceAnalysis`, `documentAnalysis` and
  `document` channels.
- Structured output goes through `InferenceService.generateStructured` with
  `generatedAffirmationsSchema` and `validationResultSchema`. LangChain renders the
  schema's input side, so the trailing-period transform is no obstacle, and no
  lenient (`json5`) parsing is needed. `GrammarBranchService` then applies the
  Python pipeline's trim (leading symbols, trailing punctuation except `!` and `?`).
- Retry: the Python pipeline never retried on a rejection (its `tenacity` loop wrapped
  each model call, which `InferenceService` still does). Here a grammar's
  `write_grammar` node repeats generate and both validators until it has 3
  kept affirmations (see "Kept count"), at most 6 attempts, waiting 1, 2, 4, 8 and 10 seconds between attempts
  (tenacity's `wait_exponential(min=1, max=10)`). The wait is `RetryDelayService.wait`, a real timer that
  tests replace with a mock so they never sleep (fake timers cannot stand in for it in the graph integration test: the
  database driver's own timers share the clock).
  The rejections stay in `validationFailures` (`[grammar] 'text': reason`);
  a retry asks again only for the facets whose affirmations did not pass (see "Kept count"),
  and its prompt quotes what was rejected for each of those facets with the reasons ("Rejected for this facet"),
  because a blind retry mostly repeated itself: over 14 runs about half the retries nearly copied a rejected affirmation.
  A rewrite's retries quote its rejected rewrites the same way.
- Stuck facets: after 2 rejections on a facet (`AFFIRMATION_MAXIMUM_FACET_REJECTIONS`) the next attempt writes from another one
  (`FacetTurnService.swapFacet`): the least used, counting the assignments and earlier swaps, that no running branch has and that
  no grammar of the run gave up. The grammar's turn moves to the new facet, so a branch waiting for the stuck one can start.
  With no such facet the grammar keeps the one it has. Rewrites never swap: they keep their original text when they run out.
- Kept count: a grammar is complete when each of its 3 facets has an affirmation that
  passed both validators, across attempts. The Python pipeline never retried a
  rejection, so there is no Python rule to copy. The first attempt asks for one
  affirmation per facet; a retry asks only for the facets still uncovered, in their
  original order, and uses at most that many of the answers, so a grammar never
  keeps more than 3. Each answer is tied to the facet it was requested for by its
  position, before any text is dropped, and the stored affirmations are ordered by the
  grammar's facet order. A text that `cleanAffirmationText` reduces to nothing is
  dropped and counts toward the shortfall, and a shortfall is recorded in `validationFailures` (`[grammar]
no affirmations were written`, or `[grammar] 2 of 3 wanted affirmations were
written`).
- Storage: every written affirmation and each validator's verdict is kept in
  the `reviews` channel (`AffirmationReview`: the attempt, the text, the grammar
  and subject verdicts, `passed`) and so lives in the checkpoints. Both
  criteria are always asked. Only passing affirmations reach the database:
  when a grammar's branch finishes, `write_grammar` calls
  `GenerationService.addAffirmations` once with its kept texts, so a
  grammar that kept none stores nothing. Rejected affirmations and
  their reasons stay in the thread.
- A grammar that uses all 6 attempts without 3 kept is `exhausted` in its
  `GrammarOutcome`; the thread still completes. Only an error (a model that
  fails past `InferenceService`'s own retries, a missing source) fails the thread.
- LangGraph's default recursion limit is 25 steps, so `run` sets one with
  `AFFIRMATION_RECURSION_LIMIT` (22 today, see "Facets, parallel branches and distinctness").
- `grammarIds` limits the thread to some `grammars`; absent, it
  writes for all of them, in id order. An empty list, an id that matches no
  grammar (the error names it), or a database with no grammar at all
  fails before the thread is created.

### Facets, parallel branches and distinctness

- `write_facets` (analytical tier, `writtenFacetsSchema`) asks for at least 24 and at most 48 facets for the 16 grammars
  (one per `AFFIRMATIONS_PER_FACET` affirmations up to one per affirmation, and never fewer than 3), each one an image or idea the brief names, never an invented one, because
  the subject validator rejects affirmations written for invented facets: three early runs that listed 48 or more had 21 to 132 drafts rejected. An answer with fewer distinct
  names than the minimum counts as a miss, so `InferenceService` asks again, and the thread fails if every attempt falls short. A facet that repeats a name is dropped. `write_facets` only writes the `facets` channel.
- `assign_facets` (`FacetAssignmentService.assignFacets`, analytical tier, `facetAssignmentSchema`) writes `grammarFacets`. The prompt (`affirmationsAssignFacets`)
  numbers the grammars from 1 in id order, with their names and specifiers, and the facets from 1; it asks for exactly 3 facets per
  grammar that read naturally in the grammar's form, every facet used before any is used twice, and a repeated facet given to grammars far apart in
  form. The answer is numbers only. Code repairs it: a label that names no grammar or facet, a facet repeated within a grammar and anything past 3 are dropped, a grammar listed twice
  keeps its first entry, and every missing slot gets the least-used facet so far, first in facet order, never one the grammar has
  (`reserveFacets`, which `DistinctnessService` also uses for rewrites). A call that fails past `InferenceService`'s retries falls back to
  round-robin (affirmation `i` of the run gets facet `i % facets.length`, so a short list reuses facets) and is recorded in `validationFailures`
  (`Facet assignment failed: message`); it rethrows only when the run has already aborted. Each grammar's facets go in its `write_grammar` input and into the
  generation prompt.
- Turns (`FacetTurnService`): branches of one LangGraph fan-out cannot read each other's results, so `run` opens one in-memory record
  (`openTurns`) that both fan-outs share. `takeTurn` starts a branch only when fewer than 4 are running and none of them writes from one of its
  facets; an unrelated branch goes ahead of one that has to wait. The branch gets every affirmation stored so far, and the prompts quote the
  ones written from its facets ("Already written from this facet") and ask for another side of the image or lesson. The grammars are sent in a shuffled order,
  so the same ones are not always second on a shared facet. When one branch throws, every waiting one fails with the same error instead of starting.
- `write_grammar` is one node per grammar, run as a `Send` fan-out. `GrammarBranchService.writeGrammar`
  runs the service's one write loop (`writeUntilDone`: generate, then both validators
  (`CandidateReviewService`), for up to 6 attempts), keeping passes until it has 3. When it finishes it stores its kept affirmations in one
  `addAffirmations` call, in facet order, so a grammar that kept fewer stores fewer. The branch is not a
  subgraph and has no state channels of its own: it returns its results to the parent state.
- `check_distinctness` (`DistinctnessService.checkDistinctness`) lists the stored affirmations in grammar order, then rank, so a group's keeper
  is its earliest affirmation. It runs a deterministic pass (`findNearDuplicateGroups`: equal normalized
  text, or at least 0.6 of their content words in common, stop words dropped) and the model judge
  (`affirmationsJudgeDistinctness`, analytical tier, `distinctnessVerdictSchema`). The judge sees the
  affirmations numbered from 1 and answers with those numbers; `checkDistinctness` maps them back to ids, and
  a number that names no affirmation is dropped. `mergeClashGroups` then drops unknown ids, groups under two affirmations and keepers outside their group (the first affirmation
  becomes keeper), and joins groups that share an affirmation. With no stored affirmations the judge is skipped,
  but the round still counts. A judge call that fails past `InferenceService`'s retries is recorded
  in `validationFailures` (`Distinctness judge failed: message`) and the check keeps the deterministic
  groups alone; it rethrows only when the run has already aborted.
- Approvals: the judge changes its mind about text it has already passed (in one Haiku run, 12 of the 20 pairs its second check flagged were unchanged pairs the first had passed),
  so `keepApprovals` drops from its groups any two affirmations that its last check did not group and that still read the same (`judgedAffirmations`).
  A group with an unchanged affirmation keeps that one, so only new text is rewritten. A pair flagged before stays flagged if its rewrite failed and the judge groups it again, the deterministic
  pass is never filtered, and a failed judge call approves nothing.
- Rewrites: while groups remain and the checks run so far are at most 3, `check_distinctness` fans
  out one `rewrite_clashes` per non-keeper affirmation. `GrammarBranchService.rewriteAffirmation` runs the same write
  loop as `writeGrammar`, but asks the creative tier for a replacement with its own prompt
  (`affirmationsRewriteAffirmation`) and has both validators judge it, for up
  to 6 attempts; a call that throws is recorded as `Rewrite of 'text' failed: message` and keeps the affirmation.
  Each rewrite of a round is assigned its own facet (`DistinctnessService.clashRewriteInputs`: the least used,
  counting the ones given to the rewrites before it), so the rewrites do not all pick the same one, and never one
  that another affirmation of the same grammar has, so a grammar's 3 affirmations keep 3 different facets.
  A passing text updates the row in place and the affirmation's text in state, and the rewrite
  names its facet (`facetName`), which tags the affirmation again when it matches a known facet, so the "Facet usage
  so far" the next rewrite reads stays current; a rewrite that
  never passes keeps the original. That is at most 3 rewrite passes and 4 checks.
- Known repeats: the groups the final check still finds are kept as written and returned as
  `knownRepeats` (the groups of the check that ends the loop, or none). `rewrittenCount` sums the
  affirmations the rewrites changed over every round, so the summary can report it.
- Concurrency: `AFFIRMATION_MAXIMUM_CONCURRENCY` (4) caps the turns, and so both fan-outs. It is not the invoke's `maxConcurrency`, because a
  waiting branch would then hold one of the 4 places. The recursion limit is `AFFIRMATION_RECURSION_LIMIT`, a fixed
  22 (16 plus two per allowed round, with the `assign_facets` step still inside it), not one per grammar.

## Source extraction

Re-test of the extractor decision, run on 2026-12-02 on real SearxNG results.
Versions: Trafilatura 2.4.0, `@mozilla/readability` 0.6.0 on jsdom 31.0.1
(the repository pins `^31.0.0`), defuddle 0.19.13. Every extractor read the
same saved HTML.

Decision: keep Readability on jsdom behind `SourceExtractor`. There is no
Python sidecar. TypeScript does not clearly lose.

Corpus: 11 queries built from the real prompt template, across tarot (The
Fool, The Tower), runes (Fehu, Algiz), planets (Mars, Saturn), chakras (Heart,
Root), Hebrew letters (Aleph, Shin) and Sefirot (Chesed). 130 distinct URLs came
from the first 12 results of each; 81 pages were saved (planets 20, Hebrew 15,
tarot 14, chakras 14, runes 10, Sefirot 8). The other 49 were not fetched:
30 hostless `http:///go/v1/...` links, 10 HTTP 403, 3 closed sockets, 3 YouTube
header overflows, 2 PDFs, 1 HTTP 502.

| Measure                                                              | Trafilatura  | Readability, plain `textContent` | Readability + table-aware serializer (shipped) | defuddle                            |
| -------------------------------------------------------------------- | ------------ | -------------------------------- | ---------------------------------------------- | ----------------------------------- |
| Distinct-word retention vs Trafilatura, mean (75 pages of 50+ words) | 100%         | 91.1%                            | 91.7%                                          | 90.2%                               |
| Retention, median                                                    | 100%         | 99.7%                            | 99.9%                                          | 99.9%                               |
| Pages at 90% or more retention                                       | n/a          | n/a                              | 66 of 75                                       | 62 of 75                            |
| Probe recall against raw page text, mean (47 relevant pages)         | 80.6%        | 83.0%                            | 83.0%                                          | 83.2%                               |
| Recall against the union of the three real extractors (57 pages)     | 93.3%        | 95.7%                            | 95.7%                                          | 94.6%                               |
| Empty results (of 81)                                                | 2            | 2                                | 2                                              | 4                                   |
| Pages with table rows (of 28 with a `<table>`)                       | 15           | 0                                | 14                                             | 13                                  |
| Table rows in total                                                  | 377          | 0                                | 273                                            | 481, counting `---` separator lines |
| Runtime median / mean / max, ms                                      | 8 / 27 / 453 | n/a                              | 37 / 66 / 662                                  | 99 / 256 / 3875                     |
| Runtime over 81 pages                                                | 2.2 s        | n/a                              | 5.3 s                                          | 20.7 s                              |

Runtimes for the two JavaScript extractors include the jsdom parse; defuddle is
about 3.5 times slower than Readability at the median. Probe recall means the
share of known facts (a handful of terms per subject) that survive extraction.
Per category, retention (Readability / shipped / defuddle): tarot 99.0 / 99.1 /
98.9, runes 99.1 / 99.2 / 87.2, planets 80.8 / 81.3 / 81.7, chakras 95.5 / 95.9 /
93.0, Hebrew 89.8 / 91.9 / 96.7, Sefirot 87.2 / 87.3 / 85.2.

Where Trafilatura keeps more, it is mostly more boilerplate: navigation on
three openlibrary pages, a Terms of Use page, author bios and comments. One loss
is real: on thesquaremagazine Readability returned only the references list
(about 3.2k characters against about 21.7k), and defuddle got the article.
defuddle also leaks raw `<map><area>` HTML into its markdown on Wikipedia.

Table separation was poor with plain `textContent`, which glued minified cells
together (`NumberLetterNameLiteral MeaningSignificance of Shape1אAlephOx...`).
Readability's `serializer` option returns a string, so the shipped service
passes its `renderNodeAsText`, which writes rows as `| 1 | א | Aleph | Ox | ... |`,
the same format Trafilatura gives. It finds fewer rows than Trafilatura on
Wikipedia layout tables and sparknotes, and as many or more on most others.

Limits: 81 pages over six categories, no ground-truth labels, probe recall
measured against the raw page text, one real Readability loss, 49 URLs that
were never fetched. Redo the measurement before changing the extractor.

## Research rules

- Each source is cut to 32,000 characters, so a full set of 12 is at most
  384,000 characters (about 96k tokens). The Python pipeline's comment says
  24,000; the code says 32,000, and 32,000 is kept.
- Additions to the Python pipeline's rules: sources are deduplicated by normalized URL
  (fragment, `utm_*`, `srsltid`, `fbclid`, `gclid` and the trailing slash are
  dropped) and by identical text, and text under 200 characters is skipped.
  `NoSourcesError` is thrown when nothing is left.
- `position` keeps the SearxNG result index, so skipped results leave gaps.
- Challenge pages are recognized by a title or by a short page that carries a
  challenge phrase ("One moment, please...", "Just a moment..."). A long article
  that merely mentions challenges is kept.
- SearxNG returns some results as hostless `http:///go/v1/...` links, about
  one in four in the measurement. They cannot be fetched; the downloader skips
  them with a warning.
- Text is decoded from the `Content-Type` charset only; a `<meta charset>` is not
  read.
- `SourceExtractionService.extract` awaits `setImmediate` first, so the
  synchronous jsdom parse does not run inside the caller's tick.
- `documentation/coinagerie.md` here and in `projects/affirmancy/documentation`
  must both gain any new word; the Python project's check scans this one.
- pnpm drops catalog entries no package uses yet (`cleanupUnusedCatalogs`), so
  add a dependency and run `pnpm install` in the same step.
- The root engine asks for Node 26.13.1 or newer; an older shell prints an engine
  warning, and the measurement above ran on the older one.

## Prompts

- The wording is the Python wording, byte for byte, held in
  `prompt.constants.ts` and generated from `prompts.py`. Do not edit it
  for style. That includes `Tarot card:` and "for the given tarot card" in the
  generation prompt: the spec forbids rewording beyond what the port needs, so
  they stay for every subject until a later change decides otherwise.
- The generation prompt is the Python prompt plus a facets block, with the count
  (`{affirmationCount}`, one per facet asked for) in place of the fixed 3. The two validation prompts keep the
  Python criteria but ask for the reason before the verdict. Four prompts have no
  Python oracle and are owned by TypeScript: the facet step (`affirmationsWriteFacets`), the
  facet matcher (`affirmationsAssignFacets`), the distinctness judge (`affirmationsJudgeDistinctness`) and the rewrite
  (`affirmationsRewriteAffirmation`). Their wording is written here, not copied, so change them
  with their tests.
- Placeholders are `{camelCase}` and are filled in one pass, so a value that
  holds braces (an affirmation with `{adjective}`) is never read as a
  placeholder. A placeholder with no value throws. The JSON answer shapes in the
  validation prompts are plain braces.
- The Python project took a subject type's plural from `inflect`; `PromptService`
  uses `pluralize` (as `persistence` does). Where they disagree on an irregular
  type name, the prompt reads slightly differently.
- The prompt type names come from the kebab case subject type, so a new subject
  kind needs no code here: `pitch` reads "Pitch" and "pitches", `hexachord`,
  `guidonian-hand-position`, `astrology-decan` and `astrology-sign-decan` read
  "Guidonian Hand Position" and so on (`prompt.service.unit.test.ts` asserts it).
- A prompt method takes the database-shaped data the graphs already hold: a subject
  with its type name, and a grammar with its axis values loaded
  and its examples' text (`PromptGrammar`). It does no I/O.

## Schemas

- `generatedAffirmationsSchema` strips every trailing period with a Zod
  transform, as `rstrip(".")` did, so its input and output types differ. A
  caller that turns the schema into JSON Schema itself must ask for the input
  side: `z.toJSONSchema(schema, { io: "input" })`.
- `validationResultSchema` requires a `reason` for both verdicts and lists it before `valid`, as the validation prompts do, so the
  model explains before it decides. An optional one was never given by the free model. An answer without one is a miss, which `InferenceService` asks again.
- Expected prompt strings in `testing/prompt.fixtures.ts` were rendered by the
  Python templates themselves (langchain-core), so the tests hold the port to
  the original. Regenerate them the same way if a prompt changes on purpose.
  The exceptions are `FACET_INPUTS`, the facet block of the generation
  expectation and the answer shapes of the two validation expectations, which have no Python oracle and are hand-maintained.

## Test

```bash
nx run affirmancy-core:vitest
```
