<!-- coinagerie:start -->

## 🪙 Coinagerie

The words this project uses, regenerated with this project's `coinagerie-check:write` Nx target.

- **affirmation**: A generated sentence the prompts ask for and `generatedAffirmationsSchema` and `affirmationSchema` check, with its trailing periods stripped; stored later as an `Affirmation` in `@codebase/affirmancy-db`. `PromptService.affirmationsGenerateAffirmations` in `prompt.service.ts` asks for three per grammar.
- **aspect**: The grammatical aspect axis: how an action unfolds over time. It is one of the nine axes of a `PromptGrammar` in `prompt.types.ts`, and its rule is listed after the polarity rule in `GRAMMAR_RULE_ORDER` in `prompt.constants.ts`. It is not the astrology aspect.
- **byline**: The author line Readability reads from a page. The extractor ignores it; it appears only in the test helper that stands in for a Readability article in `source-extraction.service.unit.test.ts`.
- **challenge**: A bot-protection page a site serves in place of the page asked for, such as "One moment, please..." or a Cloudflare "Just a moment..." page. `isBotChallenge` in `source-download.utilities.ts` recognizes one, and `SourceDownloadService` skips it with a logged warning instead of passing it on as a source.
- **criterion**:
- **db**: Short for database, in the package name `@codebase/affirmancy-db`, whose entities the prompt inputs are shaped like (`Subject`, `GrammaticalCombination`); the code here never abbreviates it.
- **exhaust**:
- **generative**: The middle-high sampling tier of `@codebase/inference` (temperature 0.24) that writes the reference document; `ReferenceDocumentService` asks for it in `generate_document`.
- **grammar**: One affirmation grammar: a choice of one value, or none, on each of the nine axes, passed to the prompts as a `PromptGrammar` in `prompt.types.ts`; `describeGrammar` in `prompt.utilities.ts` derives its name, specifiers and rules.
- **grammatical**:
- **invoke**: LangGraph's call that runs a compiled graph over an initial state and resolves to the final state; `ReferenceDocumentService` invokes its graph with `{ runId, subject }`.
- **just**: The first word of the "Just a moment..." title Cloudflare-style bot-protection pages carry. It appears in `CHALLENGE_TITLE_PATTERN` in `source-download.constants.ts`, which marks a page as a challenge by its title.
- **langgraph**: The `@langchain/langgraph` library whose `StateGraph` and `Annotation` the graphs in `research-graph` and `reference-document` are built on.
- **mozilla**: The organization behind the Readability library the extractor builds on, named in the `@mozilla/readability` package that `SourceExtractionService` in `source-extraction.service.ts` imports.
- **polarity**: The grammatical polarity axis: whether a sentence affirms or negates. It is the last of the specifiers in `GRAMMAR_SPECIFIER_ORDER` in `prompt.constants.ts` and its rule is listed before aspect's. It is not the astrology polarity.
- **readability**: The Mozilla library, behind Firefox Reader View, that picks a page's main article out of the markup around it. `SourceExtractionService` runs it on jsdom and stores the name `readability` (`READABILITY_EXTRACTOR_NAME` in `source-extraction.constants.ts`) with each source it produces.
- **serializer**: The function Readability calls to turn its finished article into a string, normally `innerHTML`. `SourceExtractionService` passes `renderNodeAsText` in `source-extraction.utilities.ts`, so the article's content comes out as text with table cells and list items kept apart.
- **temperature**: How freely the model samples, set by the inference tier; `ResearchGraphService.recordCall` stores the tier's value with each model call.
- **unspecified**: An axis a grammar leaves to the model, held as null or absent on a `PromptGrammar` in `prompt.types.ts`; `describeGrammar` leaves it out of the name, the specifiers and the rules.
- **usable**: Describes a download response worth reading: a success status, an HTML content type and a declared length under the cap. `assertUsable` in `source-download.service.ts` throws the reason for any response that is not.
- **visible**: What a reader of the page sees, as against code and styles. `isBotChallenge` in `source-download.utilities.ts` reduces a page to its visible text before it judges the page by the phrases bot-protection pages show.
- **window**: The jsdom window a page is parsed into. `SourceExtractionService` closes it after each page so a dozen parsed pages do not pile up in memory; it is not a time window.

<!-- coinagerie:end -->
