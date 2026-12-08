<!-- coinagerie:start -->

## 🪙 Coinagerie

The words this project uses, regenerated with this project's `coinagerie-check:write` Nx target.

- **aa**: ARPAbet symbol for the vowel of odd, written ɑ in IPA.
- **abolitionist**: A fixture word whose second sense has a nested gloss, used to test that a parent and child gloss are joined.
- **af**: The short name of the affix template, which an ety shorthand names as :af.
- **affix**: The template that lists a word's pieces in order, a hyphen marking a prefix, suffix or interfix.
- **ah**: ARPAbet symbol for the vowel of cut, written ʌ in IPA, or ə when unstressed.
- **arpabet**: The phone alphabet of the pronunciation dictionary, one or two capital letters per sound with a stress digit on vowels, converted to IPA on the way in.
- **backfill**: To add a pronunciation-dictionary pronunciation to each English word the lexicon gave none.
- **backfilled**: Written by a backfill rather than read from the lexicon, so a lexicon re-ingest leaves it alone.
- **checkpoint**: The count of lines of one lexicon stream whose batches are committed, which a rerun resumes after.
- **coda**: The consonants that close a syllable after its vowel.
- **con**: The short name of the confix template.
- **confix**: The template that gives a word as a prefix-like first piece and a suffix-like last piece, such as bio and graphy.
- **db**: Suffix of the sempientor-db library, which the core module imports for its TypeORM entities and data source.
- **dh**: ARPAbet symbol for the consonant of the, written ð in IPA.
- **dictionary**: The pronunciation dictionary (the CMU Pronouncing Dictionary) a backfill reads, and the source value naming rows that came from it.
- **dimension**: The length of an embedding vector, 4096 by default, which the deterministic model builds from a text hash and a caller may override.
- **eh**: ARPAbet symbol for the vowel of bed, written ɛ in IPA.
- **encyclopaedia**: A fixture word with a hyphenation and an etymology, used to test that both are carried into the database.
- **enpr**: A pronunciation respelling the lexicon gives some entries beside the IPA, which ingestion does not read.
- **er**: ARPAbet symbol for the r-coloured vowel of bird, written ɝ in IPA, or ɚ when unstressed.
- **ety**: The newer Wiktionary template that names a decomposition template in its second argument, as :af.
- **ey**: ARPAbet symbol for the vowel of day, written eɪ in IPA.
- **french**: The other language an ingestion test gives an entry, to prove entries outside English are counted and skipped.
- **gloss**: The definition text of one sense; nested glosses of the lexicon are joined parent first.
- **hyphenation**: The syllable parts of a lemma, taken from the first hyphenation the lexicon lists.
- **ih**: ARPAbet symbol for the vowel of bit, written ɪ in IPA.
- **infix**: The template that gives a base word and the infix inserted into it.
- **ingest**: To read a lexicon stream into words, senses and pronunciations, a batch of lines per transaction.
- **ipa**: The International Phonetic Alphabet transcription of how a word is said.
- **iy**: ARPAbet symbol for the vowel of see, written i in IPA.
- **jh**: ARPAbet symbol for the consonant of judge, written dʒ in IPA.
- **legal**: Describes a consonant cluster English allows at the start of a syllable, which decides where a converted pronunciation breaks its syllables.
- **lexicon**: The Wiktionary-derived dictionary stream ingestion reads, and the source a pronunciation row names.
- **morpheme**: One atomic piece of words, a form of one kind such as root, prefix or suffix.
- **morphemization**: One reading of how a word decomposes into ordered morphemes, or the record that it has none.
- **morphemize**: To link an attested word to the morphemes its etymology templates state, or record that it has none.
- **nucleus**: The vowel at the centre of a syllable, one per syllable in a converted pronunciation.
- **onset**: The consonants that open a syllable before its vowel; a conversion gives each syllable the longest legal one.
- **ow**: ARPAbet symbol for the vowel of go, written oʊ in IPA.
- **oy**: ARPAbet symbol for the vowel of boy, written ɔɪ in IPA.
- **pie**: A fixture homograph with six numbered etymologies, used to test that each is a separate word.
- **piece**: One morpheme as a template states it, with the kind its template or hyphens give it.
- **positional**: Describes a template argument given by its place, numbered from 1, not by a name.
- **pronunciation**: One IPA transcription of a word with the accent it is for and where it came from.
- **raptor**: A fixture homograph with two numbered etymologies and a hyphenation.
- **resumable**: Describes reading a line stream in batches that each commit together with the stream's checkpoint, so a rerun continues after the last committed batch.
- **sempientor**: Domain name of the project that ingests attested English words, senses and pronunciations from a lexicon stream, with pronunciations backfilled from a pronunciation dictionary, and the prefix of the sempientor-core logic library.
- **sense**: One definition of an attested word, with its examples, kept in the dictionary order.
- **sound**: An entry of the lexicon that carries an IPA transcription, an audio file or a rhyme; only the IPA is read.
- **stress**: The emphasis on a syllable, one digit on each ARPAbet vowel, written ˈ for primary and ˌ for secondary in IPA.
- **suf**: The short name of the suffix template.
- **syllabify**: To split converted phones into syllables, placing the stress mark before the syllable it belongs to.
- **syllable**: A vowel with the consonants around it, the unit a converted pronunciation is split into with dots.
- **uh**: ARPAbet symbol for the vowel of book, written ʊ in IPA.
- **undoable**: A fixture adjective whose templates give two readings, un plus doable and undo plus able, used to test replaced readings.
- **unhappy**: A fixture word that shares the un prefix with undoable, used to test that a morpheme another word uses survives.
- **unmorphemized**: Describes a word the source states no decomposition for, recorded with no parts.
- **unpronounced**: A fixture word whose entry lists no pronunciation, used to test that none are written for it.
- **unstressed**: A syllable with stress digit 0, where AH becomes ə and ER becomes ɚ.
- **uw**: ARPAbet symbol for the vowel of too, written u in IPA.
- **winter**: A fixture adjective whose entry has no gloss, used to test that a word with no senses is still written.
- **zh**: ARPAbet symbol for the consonant of measure, written ʒ in IPA.

<!-- coinagerie:end -->
