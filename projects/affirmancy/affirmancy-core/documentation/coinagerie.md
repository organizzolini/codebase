<!-- coinagerie:start -->

## 🪙 Coinagerie

The words this project uses, regenerated with this project's `coinagerie-check:write` Nx target.

- **affirmation**: A generated sentence the prompts ask for and `generatedAffirmationsSchema` and `affirmationSchema` check, with its trailing periods stripped; stored later as an `Affirmation` in `@codebase/affirmancy-db`. `PromptService.affirmationsGenerateAffirmations` in `prompt.service.ts` asks for three per grammar.
- **against**: Part of `raceAgainstSignal` in `source-download.utilities.ts`, which settles a pending step against an abort signal; it names the signal the step is raced against.
- **aspect**: The grammatical aspect axis: how an action unfolds over time. It is one of the nine axes of a `PromptGrammar` in `prompt.types.ts`, and its rule is listed after the polarity rule in `GRAMMAR_RULE_ORDER` in `prompt.constants.ts`. It is not the astrology aspect.
- **byline**: The author line Readability reads from a page. The extractor ignores it; it appears only in the test helper that stands in for a Readability article in `source-extraction.service.unit.test.ts`.
- **challenge**: A bot-protection page a site serves in place of the page asked for, such as "One moment, please..." or a Cloudflare "Just a moment..." page. `isBotChallenge` in `source-download.utilities.ts` recognizes one, and `SourceDownloadService` skips it with a logged warning instead of passing it on as a source.
- **checkpoint**: One saved state of a LangGraph thread. The package `@langchain/langgraph-checkpoint-postgres` writes a checkpoint to Postgres after every step of a graph, so a thread's whole conversation can be listed and viewed later.
- **checkpointer**: The `PostgresSaver` that `CheckpointerService` in `@codebase/inference` provides; every graph here is compiled with it, so each step of a thread is saved as a checkpoint under its thread id, and `ResearchGraphService.beginThread` hands it to the graph.
- **clash**: Two or more stored affirmations that repeat one core message, grouped by `findNearDuplicateGroups` or the distinctness judge and kept as a `ClashGroup` in `distinctness.types.ts`.
- **criterion**: One rule a validator checks an affirmation against, held as a `ValidationCriterion`.
- **db**: Short for database, in the package name `@codebase/affirmancy-db`, whose entities the prompt inputs are shaped like (`SubjectReference`, `Grammar`); the code here never abbreviates it.
- **distinctness**: The pass that groups clashing affirmations after every grammar branch joins and after each rewrite round, by a duplicate check and a model judge, run as the `check_distinctness` node; the groups it still finds are rewritten by `rewrite_clashes` for up to three rounds, and any left after the last become known repeats.
- **exhaust**: To use every allowed attempt for a grammar without a passing affirmation, which the graph reports as `exhausted` without failing the thread.
- **family**: The IP version of an address, 4 or 6, as `node:dns` reports it for each address a host resolves to; `isForbiddenAddress` in `source-download.utilities.ts` picks the matching range list by it.
- **flight**: Started but not yet finished, as in the concurrency tests that count how many grammar branches or rewrites are in flight at once, and the cap that limits them.
- **grammar**: One affirmation grammar: a choice of one value, or none, on each of the nine axes, passed to the prompts as a `PromptGrammar` in `prompt.types.ts`; `describeGrammar` in `prompt.utilities.ts` derives its name, specifiers and rules.
- **hop**: One request in a redirect chain. `SourceDownloadService` follows at most `SOURCE_DOWNLOAD_MAXIMUM_REDIRECTS` of them, and checks the address of each before requesting it.
- **hostile**: Describes a page built to make a scan slow, such as megabytes of unclosed tags. The utility tests in `source-download.utilities.unit.test.ts` time `isBotChallenge` on such input.
- **imagery**: The concrete picture a `Facet` in `prompt.types.ts` names for its subject, one of the two fields the facet writer fills besides its lesson.
- **inspect**: To read part of a page for the title and challenge check: only its first `CHALLENGE_INSPECTED_CHARACTERS` characters, set in `source-download.constants.ts`.
- **interrupt**: To stop a graph before a named node so it leaves a thread unfinished; `affirmancy-threads.service.integration.test.ts` interrupts a small graph before its second node to leave an `incomplete` thread.
- **invoke**: LangGraph's call that runs a compiled graph over an initial state and resolves to the final state; `ReferenceDocumentService` invokes its graph with `{ subject, subjectId, threadId }`.
- **ip**: The numeric address a host name resolves to. `SourceDownloadService` refuses any page whose host resolves to an IP address in `FORBIDDEN_ADDRESS_RANGES`.
- **judgment**: The distinctness judge's answer for the stored affirmations, a structured `groups` list checked against `distinctnessVerdictSchema` and merged by `mergeClashGroups`.
- **just**: The first word of the "Just a moment..." title Cloudflare-style bot-protection pages carry. It appears in `CHALLENGE_TITLE_PATTERN` in `source-download.constants.ts`, which marks a page as a challenge by its title.
- **langgraph**: The `@langchain/langgraph` library whose `StateGraph` and `Annotation` the graphs in `research-graph` and `reference-document` are built on.
- **lesson**: The spiritual lesson a `Facet` in `prompt.types.ts` draws from its subject, the field the affirmations are written to teach.
- **letter**: In `isBotChallenge`, one ASCII capital being lowercased so indexes into the lowercased copy of the page line up with the page itself.
- **mozilla**: The organization behind the Readability library the extractor builds on, named in the `@mozilla/readability` package that `SourceExtractionService` in `source-extraction.service.ts` imports.
- **piece**: A fragment of visible text that `visibleTextOf` in `source-download.utilities.ts` collects between tags before joining them.
- **polarity**: The grammatical polarity axis: whether a sentence affirms or negates. It is the last of the specifiers in `GRAMMAR_SPECIFIER_ORDER` in `prompt.constants.ts` and its rule is listed before aspect's. It is not the astrology polarity.
- **race**: To let a pending step and an abort signal compete, so whichever finishes first decides the outcome, as `raceAgainstSignal` does for the address lookup in `source-download.service.ts`.
- **readability**: The Mozilla library, behind Firefox Reader View, that picks a page's main article out of the markup around it. `SourceExtractionService` runs it on jsdom and stores the name `readability` (`READABILITY_EXTRACTOR_NAME` in `source-extraction.constants.ts`) with each source it produces.
- **robin**: The second half of round-robin, handing out items in turn: `FacetAssignmentService` falls back to it, line `i` of the run getting facet `i % facets.length`, when the facet matching call fails.
- **saver**: LangGraph's name for the store that keeps checkpoints, here a `PostgresSaver`; `CheckpointerService.saver()` resolves it and `ResearchThreadStart.checkpointer` carries it to the graph being compiled.
- **serializer**: The function Readability calls to turn its finished article into a string, normally `innerHTML`. `SourceExtractionService` passes `renderNodeAsText` in `source-extraction.utilities.ts`, so the article's content comes out as text with table cells and list items kept apart.
- **shortfall**: How many affirmations an attempt wrote fewer than the facets it was asked for; `GrammarBranchService` records it in `validationFailures` with the rejections through `describeMissingAffirmations`.
- **shuffle**: Putting the grammars in a random order before their branches start, so the same ones are not always second on a shared facet; `FacetTurnService.shuffle` does it.
- **subnet**: A range of IP addresses given by a network address and a prefix length. `FORBIDDEN_ADDRESS_RANGES` in `source-download.constants.ts` lists the ones a download must never reach.
- **unclosed**: A `script` or `style` element with no closing tag. `visibleTextOf` remembers the name once and treats later ones as ordinary tags, which keeps its scan linear.
- **unspecified**: An axis a grammar leaves to the model, held as null or absent on a `PromptGrammar` in `prompt.types.ts`; `describeGrammar` leaves it out of the name, the specifiers and the rules.
- **usable**: Describes a download response worth reading: a success status, an HTML content type and a declared length under the cap. `assertUsable` in `source-download.service.ts` throws the reason for any response that is not.
- **visible**: What a reader of the page sees, as against code and styles. `isBotChallenge` in `source-download.utilities.ts` reduces a page to its visible text before it judges the page by the phrases bot-protection pages show.
- **window**: The jsdom window a page is parsed into. `SourceExtractionService` closes it after each page so a dozen parsed pages do not pile up in memory; it is not a time window.

<!-- coinagerie:end -->
