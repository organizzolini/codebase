<!-- coinagerie:start -->

## 🪙 Coinagerie

The words this project uses, regenerated with this project's `coinagerie-check:write` Nx target.

- **admin**: The database's superuser login, which a test uses to pause the schedule before copying tables itself.
- **alphabetical**: A dictionary sort by the lemma as readers spell it, ignoring case, macrons, ligatures and a leading hyphen.
- **analytical**: The DuckLake side of Lexico's database, which the test database must have for its migrations to run.
- **archaic**: Era label for the earliest Latin authors, the first period of the library era filter.
- **atque**: Latin for "and also", a test lemma ending in -que that is no enclitic.
- **band**: A range of frequency ranks, such as the top 100 lemmas, that the dictionary's frequency attribute offers as an option.
- **binder**: A `QuerySqlBinder`, which numbers one statement's bound values and names its common table expressions.
- **book**: Division of a literary work used as a text locator, such as book one of Vergil's Aeneid in literature fixtures.
- **cano**: Latin verb "to sing" seeded as the one-candidate word in the word-card fixture, whose first-person singular form the card describes.
- **corpus**: Fixture collection of literary texts and lines seeded into the database, used by literature search and lookup tests.
- **csel**: Collection label for editions ingested from the Corpus Scriptorum Ecclesiasticorum Latinorum catalogue.
- **cut**: Local name for the page-limit condition that trims a query's rows to the count a page requested.
- **db**: Suffix of the POSTGRES_DB environment variable, naming the Postgres database the API connects to and tests stub.
- **degree**: Comparison level of adjectives and adverbs, such as comparative or superlative, modeled on the adverb form entities.
- **deletable**: Shared base type for soft-deletable rows, exposing id and audit columns through GraphQL types across modules.
- **dictionary**: The reference of Latin lemmas: the module holding its search and the catalog of attributes a query names.
- **dimension**: One of the numbers of a meaning vector, which holds `EMBEDDING_DIMENSIONS` of them.
- **disambiguator**: Numeric lexeme field separating homographs that share a lemma, such as two entries spelled the same way.
- **discrete**: Of a dictionary attribute: having a fixed set of options, such as parts of speech.
- **edition**: Published version of a Text, such as its series or volume, shown beside its collection in the library.
- **exhaust**: To spend all the embedding requests a day allows, after which a search by new words is unavailable.
- **fasti**: Ovid's poem on the Roman calendar, seeded in the library catalog as a work with twelve numbered books.
- **filler**: A test lemma seeded only to fill the closest 200 matches of a search by meaning.
- **filterable**: Whether a filter may name an attribute or value, as `isFilterable` on its row in `attributes.constants.ts`.
- **groupable**: Whether headings can group lemmas by an attribute, as `isGroupable`; a root stands for its groupable attributes.
- **headword**: Dictionary entry spelling of a lexeme, which a word card offers as a reading when a word has no form but is that headword.
- **imperial**: Era label for authors of the Roman Empire, such as Ovid in the library catalog fixture.
- **imply**: Interface's [imply](../../../common/interface/documentation/coinagerie.md), in the list every attribute answers with; no dictionary value implies another.
- **inflect**: To change a word's ending for its grammatical role; inflected forms are the words a lemma takes.
- **ingest**: The copy of the dictionary's Postgres tables into the analytical tables that DuckDB reads.
- **inscription**: Text recording one EDCS inscription, a child of its province book with its own find-spot and dates.
- **letter**: An alphabet letter; a lemma's first letter is a dictionary attribute.
- **lexeme**: Dictionary entry for a Latin word, the core entity of the lexicon carrying its lemma, translations, forms, and pronunciation.
- **literature**: Domain module for authors, texts, lines, tokens, and passages, the largest area of the lexico API's resolvers and services.
- **mapper**:
- **material**: Inscription attribute naming what the stone is made of, such as marble, searched by the library.
- **medieval**: Era label for authors of the Middle Ages, the period after the late antique era.
- **multivalued**: Whether one lemma may hold several values of an attribute, as `isMultivalued`; no dictionary category does.
- **neo**: Part of the Neo-Latin era label, for Latin written after the Middle Ages.
- **pause**: Deactivating a pg_cron job, which cancels its current run, before a test runs the job's command; `pauseCronJob` does it.
- **perseus**: Collection label for editions ingested from the Perseus Digital Library.
- **pronunciation**: Lexeme field recording how a word is pronounced, with phonemes, phonetic spelling, and variant data mapped to GraphQL.
- **provenance**:
- **quota**: The requests the embedding service allows a minute and a day.
- **recognise**: Stem of recognisedWordCount, the count of a text's Tokens linked to a dictionary Word.
- **similar**: Of the similar-to filter operator: matching near spellings of a text.
- **similarity**: The cosine similarity of two meaning vectors, from -1 to 1, by which `means` ranks lemmas.
- **spot**: Part of findSpot, the place where an inscription was found.
- **stem**: The part of an English word its forms share, by which a search for "loved" finds "love".
- **translation**: English sense of a lexeme, a Translation entity joined to lexemes and returned in search results and lexeme types.
- **valerius**: Roman poet named in the literature search corpus fixture, whose texts the corpus lists for search tests.
- **verb**: Part of speech whose finite forms, such as indicative or subjunctive, are modeled and tested across the search and forms code.
- **vergil**: Latin poet whose Aeneid, Eclogues, and Georgics seed most literature search and integration test fixtures.
- **window**: Slice of ordered row ids bounded by the before and after cursors, which cursor pagination cuts to the first or last count and loads one page at a time.
- **writer**: What Postgres text matching writes a statement with: the table names, and a binder giving each reader value a placeholder.

<!-- coinagerie:end -->
