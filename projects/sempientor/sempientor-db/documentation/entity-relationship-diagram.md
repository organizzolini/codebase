# SempientorDb Entity Relationship Diagram

<!-- postgresql-erd:start -->

[words (13 tables)](#words-13-tables) · [Standalone tables](#standalone-tables)

## words (13 tables)

```mermaid
erDiagram
  direction LR
  coinages }o--|| morpheme_senses : lastSense
  coinages }o--|| words : nearestWord
  coinages }o--|| surveys : survey
  coinages }o--|| words : word
  coinage_parts }o--|| coinages : coinage
  coinage_parts }o--|| morphemes : morpheme
  coinage_parts }o--|| morpheme_senses : sense
  morphemes }o--|| words : word
  morpheme_speech_parts }o--|| morphemes : morpheme
  morpheme_senses }o--|| morphemes : morpheme
  morpheme_sense_members }o--|| morpheme_senses : sense
  morpheme_sense_members }o--|| word_morphemes : wordMorpheme
  morpheme_sense_members }o--|| senses : wordSense
  phonotactic_gaps }o--|| surveys : survey
  phonotactic_gaps }o--|| words : word
  pronunciations }o--|| words : word
  semantic_gaps }o--|| surveys : survey
  senses }o--|| words : word
  words ||--o{ pronunciations : pronunciations
  words ||--o{ senses : senses
  word_morphemes }o--|| morphemes : morpheme
  word_morphemes }o--|| words : word
  coinages {
    string id PK "not nullable"
    boolean breaksSpelling "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string definition "nullable"
    float familiarity "not nullable"
    string form "not nullable"
    halfvec glossEmbedding "nullable"
    string glossEmbeddingModel "nullable"
    float judgeRating "not nullable"
    string lastSenseId "nullable"
    enum meaningVerdict "nullable"
    string nearestWordId "nullable"
    float nearestWordSimilarity "nullable"
    boolean newSense "not nullable"
    boolean partOfSpeechMatches "not nullable"
    string partsKey "not nullable"
    float productivity "not nullable"
    enum reviewDecision "nullable"
    float score "not nullable"
    string surveyId "not nullable"
    float typicality "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
    string wordId "nullable"
  }
  coinage_parts {
    string id PK "not nullable"
    string coinageId "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string morphemeId "not nullable"
    int position "not nullable"
    string senseId "nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  morphemes {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string form "not nullable"
    boolean inWiktionary "not nullable"
    enum kind "not nullable"
    string language "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
    int wordCount "not nullable"
    string wordId "nullable"
  }
  morpheme_speech_parts {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string morphemeId "not nullable"
    string partOfSpeech "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
    int wordCount "not nullable"
  }
  morpheme_senses {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string definition "nullable"
    halfvec embedding "nullable"
    string embeddingModel "nullable"
    string inducedModel "nullable"
    string inducedVersion "nullable"
    string morphemeId "not nullable"
    int position "not nullable"
    string selectedPartsOfSpeech "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  morpheme_sense_members {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string senseId "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
    string wordMorphemeId "not nullable"
    string wordSenseId "nullable"
  }
  phonotactic_gaps {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string form "not nullable"
    float score "not nullable"
    string surveyId "not nullable"
    string wordId "nullable"
  }
  pronunciations {
    string id PK "not nullable"
    string accent "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string ipa "not nullable"
    enum source "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
    string wordId "not nullable"
  }
  semantic_gaps {
    string id PK "not nullable"
    json cell "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string form "not nullable"
    int occupiedNeighbors "not nullable"
    int rank "not nullable"
    string surveyId "not nullable"
  }
  senses {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    halfvec embedding "nullable"
    int embeddingDimensions "nullable"
    string embeddingModel "nullable"
    string embeddingVersion "nullable"
    string examples "not nullable"
    string gloss "not nullable"
    int position "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
    string wordId "not nullable"
  }
  surveys {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    enum kind "not nullable"
    json parameters "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  words {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string etymology "nullable"
    int etymologyNumber "not nullable"
    string hyphenation "nullable"
    string language "not nullable"
    string lemma "not nullable"
    string partOfSpeech "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  word_morphemes {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    boolean inWiktionary "not nullable"
    string morphemeId "not nullable"
    int position "not nullable"
    int split "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
    string wordId "not nullable"
  }
```

## Standalone tables

```mermaid
erDiagram
  direction LR
  corpus_frequencies {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string language "not nullable"
    int occurrences "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
    string word "not nullable"
  }
  phonotactic_biphones {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string following "not nullable"
    int occurrences "not nullable"
    string preceding "not nullable"
    float probability "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  phonotactic_segments {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    int occurrences "not nullable"
    float probability "not nullable"
    string segment "not nullable"
    enum slot "not nullable"
    int slotIndex "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
```

<!-- postgresql-erd:end -->
