<!-- coinagerie:start -->

## 🪙 Coinagerie

The words this project uses, regenerated with this project's `coinagerie-measure:write` Nx target.

- **adamnan**:
- **addison**:
- **agr**: Abbreviated praenomen key for Agrippa in the manual praenomen table, expanded only to its masculine form.
- **agri**:
- **ambrose**:
- **ammianus**: Short literature slug that the literature constants map to the full author name Ammianus Marcellinus.
- **ap**: Abbreviated praenomen key for Appius, which the manual praenomen table expands to feminine Appia or masculine Appius.
- **apicius**: Author slug for the Roman cookery writer Apicius, whose appendicula and excerpta texts the library ingests from Open Greek and Latin.
- **apollinaris**:
- **apuleius**: Short literature slug mapped by the literature constants to the full name Lucius Apuleius Madaurensis.
- **aquileia**:
- **archaic**:
- **augustine**:
- **ausonius**:
- **auxerre**:
- **bede**:
- **bi**:
- **bishop**:
- **boethius**:
- **book**: A division of a literary work, set as type book or text by the Latin Library builder and the EDCS provider.
- **cassian**:
- **claudianus**:
- **conjunction**: Part-of-speech tag for conjunctions, which the part-of-speech constants also assign to idioms, particles, and phrases.
- **coquinaria**: Title of the Apicius text De Re Coquinaria, an ingested Latin cookery book under the apicius data folder.
- **corpus**: Ingested collection of Latin texts, such as the data/library corpus from Open Greek and Latin, and the Corpus Scriptorum provider.
- **crawl**: The Latin Library scrape's walk from one author page through every link it
  reaches. `crawlAuthor` in `latin-library.command.ts`; its state is
  `LatinLibraryCrawl` in `latin-library-crawl.types.ts`.
- **criterion**:
- **csel**: Short name for the Corpus Scriptorum Ecclesiasticorum Latinorum, the ecclesiastical corpus whose XML this command downloads and caches.
- **curtius**: Literature constants slug for Curtius Rufus, expanded to quintus curtius rufus for literature ingestion lookups.
- **cyprian**:
- **datenbank**: German noun part of Epigraphik-Datenbank, the EDCS name the project's command and provider use for the inscription database.
- **datierung**:
- **db**: Stray fragment of the db.edcs.eu source URL, which the EDCS library provider records as text metadata.
- **decimus**:
- **degree**: Comparison grade of an adjective or adverb, such as positive, comparative, or superlative, set on manual inflections.
- **dictionary**: Main ingestion stage that parses stored Wiktionary pages into lexemes, forms, and translations, run by the dictionary command.
- **dimension**: One of the numbers of a meaning vector; lexico-db fixes how many the embeddings command asks for.
- **diphthong**: Pair of vowels ae or oe, which medieval spelling writes as e, so word linking tries that reading only after stricter spellings fail.
- **disambiguator**: Numeric index that tells apart lexemes sharing a lemma, saved on each lexeme and used to reload it by lemma.
- **ecclesiastical**: Pronunciation mode for Ecclesiastical Latin, with its own phoneme map and service used beside the classical one.
- **ecclesiasticorum**: Part of the Corpus Scriptorum Ecclesiasticorum Latinorum name, the CSEL corpus command and its ingestion module.
- **edition**: The printed version of a source text, with its editors, publisher, and print year, which tells apart two Texts of one work.
- **epigraphik**: Prefix of Epigraphik-Datenbank Clauss-Slaby, the inscription source whose command, provider, and chunk schema this CLI reads.
- **eucherius**:
- **eugippius**:
- **exhaust**: To spend the whole daily request quota of the hosted model, which ends the embeddings command cleanly.
- **floruit**:
- **fundort**:
- **hac**:
- **hard**:
- **headword**: The word a Wiktionary entry is filed under, shown in bold at the head of its
  section. `LexemesService` in `lexemes.service.ts` finds entries by its
  `strong.Latn.headword` element.
- **hilary**:
- **hymnus**:
- **iacē**: Classical substitution key matching a Latin stem fragment, rewritten to the j form jacē before phonemes are mapped.
- **imperial**:
- **ingest**: Verb for loading one source into the database, as in provider.ingest for each library author the library command selects.
- **inschrifttyp**:
- **inscription**: Stone-text record from the Epigraphik-Datenbank, whose text the EDCS provider skips when missing and turns into a work.
- **iūd**: Classical substitution key matching a Latin stem fragment, rewritten to the j form jūd before phonemes are mapped.
- **iūe**: Classical substitution key matching a Latin stem fragment, rewritten to the j form jūe before phonemes are mapped.
- **iūg**: Classical substitution key matching a Latin stem fragment, rewritten to the j form jūg before phonemes are mapped.
- **iūn**: Classical substitution key matching a Latin stem fragment, rewritten to the j form jūn before phonemes are mapped.
- **iūr**: Classical substitution key matching a Latin stem fragment, rewritten to the j form jūr before phonemes are mapped.
- **iūt**: Classical substitution key matching a Latin stem fragment, rewritten to the j form jūt before phonemes are mapped.
- **iūv**: Classical substitution key matching a Latin stem fragment, rewritten to the j form jūv before phonemes are mapped.
- **jerome**:
- **john**:
- **justin**: Literature constants slug for Justin, expanded to marcus iunianus iustinus, the epitomist whose name the constants spell out.
- **juvenal**: Literature constants slug expanded to decimus iunius iuvenalis, the satirist whose full Latin name the constants supply.
- **law**: Path segment /law/ that the Latin Library crawler matches, and part of the roman-law literature slug mapped to ius romanum.
- **letter**: Part-of-speech value that the lexemes service skips entirely, because a letter entry is not ingested as a lexeme.
- **lexeme**: Core entity for one dictionary entry, saved per lemma and disambiguator, holding translations, forms, and principal parts.
- **literature**: Lexico-cli stage that ingests lines and tokens of each text loaded from the library, run by the literature command.
- **livy**: Literature constants slug for Livy, expanded to titus livius, the historian whose name the literature ingestion uses.
- **lucan**: Literature constants slug for Lucan, expanded to marcus annaeus lucanus, the epic poet whose name the constants supply.
- **lucretius**: Literature constants slug expanded to titus lucretius carus, the philosopher-poet whose text the literature ingestion loads.
- **lyon**:
- **magnus**:
- **mamertus**:
- **marcellinus**:
- **marcus**:
- **marseille**:
- **martial**: Literature constants slug for Martial, expanded to marcus valerius martialis, the epigrammatist the literature ingestion loads.
- **material**:
- **medieval**:
- **mela**: Second half of the author slug pomponius-mela, whose De chorographia the library ingests as a work.
- **midpoint**:
- **misc**:
- **neo**:
- **nola**:
- **nonempty**:
- **nul**: The NUL character, which a Postgres text column cannot hold, so it is dropped
  from scraped text by `StoredTextService` in `stored-text.service.ts`.
- **orosius**:
- **paulinus**:
- **paulus**:
- **pella**:
- **perfect**: Verb tense family covering perfect, future perfect, and pluperfect, which the part-of-speech forms service maps by name.
- **perseus**: Source and command for the Perseus Digital Library, which the perseus stage converts from XML into markdown library works.
- **poitier**:
- **porcius**:
- **priscillian**:
- **pronunciation**: Module and service that derive phonemic and phonetic spellings for each Wiktionary entry, in classical or ecclesiastical mode.
- **provenance**: The build attestation BuildKit attaches to a pushed image, which these images leave off so each tag stays one GHCR version.
- **prudentius**:
- **quota**: The requests a day the hosted model allows, after which the embeddings command stops until tomorrow.
- **recognise**: Token linked to a dictionary Word, so counted among a Text's recognised words.
- **relink**: Link ingested literature words to the dictionary again, without reading any text, run by the literature command with its relink flag.
- **remigius**:
- **rufinus**:
- **saint**:
- **salvian**:
- **scrape**:
- **severus**:
- **sibilant**: A hissing letter, s or x, whose ecclesiastical sound softens or gains voice by its neighbors.
- **sidonius**:
- **slaby**: Name part of Epigraphik-Datenbank Clauss-Slaby, the EDCS source whose command and chunk schema live in this project.
- **spot**:
- **sulpicius**:
- **synonym**: A word of the same meaning, which a translation names with a `{*word*}` marker
  that `DictionaryCommand` in `dictionary.command.ts` replaces with that word's
  translations. `translationSkipRegex` in `translations.constants.ts` also
  matches the word itself.
- **tei**: Text Encoding Initiative, the XML format of the Perseus and CSEL files.
  `LibraryService` in `library.service.ts` treats one without its closing `TEI`
  tag as cut off.
- **terence**: Literature constants slug expanded to publius terentius afer, the comic playwright whose name the constants supply.
- **tertullian**:
- **tibullus**: Literature constants slug expanded to albius tibullus, the elegiac poet whose name the constants supply for lookups.
- **translation**: Gloss entity for one meaning of a lexeme, saved per lexeme and parsed from the Wiktionary translations list.
- **twin**: Lowercase Wiktionary page that shares its lemma with a capitalized page, such as ambrosius and Ambrosius, so the capitalized page numbers its lexemes above it.
- **undated**:
- **unvoiced**: The voiceless sound, such as p for b, that classical pronunciation gives a voiced letter before a voiceless one.
- **valerius**: Name part shared by the Catullus, Martial, and Valerius Flaccus literature slugs, which each expand to a full Valerius name.
- **varro**: Literature constants slug for Varro, expanded to marcus terentius varro, whose Res rusticae the library ingests.
- **vellius**: Literature constants slug expanded to gaius velleius patereculus, the historian whose name the constants supply.
- **venerable**:
- **verb**: Part-of-speech tag for verbs, which the forms builder uses to build finite and non-finite verb forms through the verb builder service.
- **vergil**: Literature constants slug expanded to publius vergilius maro, also a Latin Library path segment for Vergil's works.
- **victor**: Second word of the aurelius-victor literature slug, which the constants expand to sextus aurelius victor.
- **virgil**: Path segment and literature name for Virgil, a spelling variant of vergil that the Latin Library crawler matches.
- **vitruvius**: Literature constants slug expanded to marcus vitruvius pollio, the architectural writer whose name the constants supply.
- **vol**: Praenomen abbreviation key vol, expanded to feminine volusa or masculine volesus in the manual praenomen table.
- **von**:
- **vop**: Praenomen abbreviation key vop, expanded to feminine vopisca or masculine vopiscus in the manual praenomen table.
- **vulgate**: Literature constants slug part for the Vulgate Bible, expanded to biblia sacra vulgata testamentum novum or vetum.
- **wikidatum**:
- **wikipedia**: The name of the pipeline stage that scrapes Wiktionary, not Wikipedia: the
  `--wikipedia` flag in `lexico-ingestion.command.ts`, which runs
  `WiktionaryCommand`.
- **wiktionary**: Dictionary source of raw HTML lemma pages that the stage downloads and stores in wiktionary_pages.

<!-- coinagerie:end -->
