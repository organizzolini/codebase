<!-- coinagerie:start -->

## 🪙 Coinagerie

The words this project uses, regenerated with this project's `coinagerie-check:write` Nx target.

- **affirmation**: A generated sentence the prompts ask for and `generatedAffirmationsSchema` and `affirmationSchema` check, with its trailing periods stripped; stored later as an `Affirmation` in `@codebase/affirmancy-db`. `PromptService.affirmationsGenerateAffirmations` in `prompt.service.ts` asks for three per grammar.
- **aspect**: The grammatical aspect axis: how an action unfolds over time. It is one of the nine axes of a `PromptGrammar` in `prompt.types.ts`, and its rule is listed after the polarity rule in `GRAMMAR_RULE_ORDER` in `prompt.constants.ts`. It is not the astrology aspect.
- **db**: Short for database, in the package name `@codebase/affirmancy-db`, whose entities the prompt inputs are shaped like (`Subject`, `GrammaticalCombination`); the code here never abbreviates it.
- **grammar**: One affirmation grammar: a choice of one value, or none, on each of the nine axes, passed to the prompts as a `PromptGrammar` in `prompt.types.ts`; `describeGrammar` in `prompt.utilities.ts` derives its name, specifiers and rules.
- **polarity**: The grammatical polarity axis: whether a sentence affirms or negates. It is the last of the specifiers in `GRAMMAR_SPECIFIER_ORDER` in `prompt.constants.ts` and its rule is listed before aspect's. It is not the astrology polarity.
- **unspecified**: An axis a grammar leaves to the model, held as null or absent on a `PromptGrammar` in `prompt.types.ts`; `describeGrammar` leaves it out of the name, the specifiers and the rules.

<!-- coinagerie:end -->
