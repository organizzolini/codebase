# SempientorDb Entity Relationship Diagram

<!-- postgresql-erd:start -->

[words (25 tables)](#words-25-tables) · [Standalone tables](#standalone-tables)

## words (25 tables)

```mermaid
erDiagram
  direction LR
  candidates ||--o{ candidate_parts : parts
  candidates }o--|| surveys : survey
  candidate_parts }o--|| affixes : affix
  candidate_parts }o--|| candidates : candidate
  candidate_parts }o--|| morphemes : root
  candidate_parts }o--|| morpheme_senses : sense
  coinages }o--|| candidates : candidate
  coinage_readings }o--|| words : nearestWord
  coinage_readings }o--|| surveys : survey
  coinage_readings }o--|| words : word
  coinage_reading_parts }o--|| coinage_readings : coinage
  coinage_reading_parts }o--|| morpheme_forms : morpheme
  coinage_reading_parts }o--|| morpheme_senses : sense
  model_verdicts }o--|| candidates : candidate
  morpheme_forms }o--|| words : word
  morpheme_speech_parts }o--|| morpheme_forms : morpheme
  morpheme_senses }o--|| affixes : affix
  morpheme_senses }o--|| morpheme_forms : morpheme
  morpheme_sense_members }o--|| morpheme_senses : sense
  morpheme_sense_members }o--|| word_affixes : wordAffix
  morpheme_sense_members }o--|| word_morphemes : wordMorpheme
  morpheme_sense_members }o--|| senses : wordSense
  morphemizations ||--o{ morphemization_parts : parts
  morphemizations }o--|| words : word
  morphemization_parts }o--|| affixes : affix
  morphemization_parts }o--|| morphemizations : morphemization
  morphemization_parts }o--|| morphemes : root
  occupancies }o--|| candidates : candidate
  occupancies }o--|| words : word
  phonotactic_gaps }o--|| surveys : survey
  phonotactic_gaps }o--|| words : word
  pronunciations }o--|| words : word
  review_decisions }o--|| candidates : candidate
  semantic_cells }o--|| candidates : candidate
  semantic_gaps }o--|| surveys : survey
  senses }o--|| words : word
  words ||--o{ pronunciations : pronunciations
  words ||--o{ senses : senses
  word_affixes }o--|| affixes : affix
  word_affixes }o--|| words : stemWord
  word_affixes }o--|| words : word
  word_morphemes }o--|| morpheme_forms : morpheme
  word_morphemes }o--|| words : word
  affixes {
    string id PK "not nullable"
    boolean attested "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string form "not nullable"
    enum kind "not nullable"
    string language "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
    int wordCount "not nullable"
  }
  candidates {
    string id PK "not nullable"
    enum attestationSource "nullable"
    enum attestationVerdict "nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string form "not nullable"
    enum formVerdict "nullable"
    string surveyId "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  candidate_parts {
    string id PK "not nullable"
    string affixId "nullable"
    string candidateId "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    int position "not nullable"
    string rootId "nullable"
    string senseId "nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  coinages {
    string id PK "not nullable"
    string candidateId "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string definition "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  coinage_readings {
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
  coinage_reading_parts {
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
  model_verdicts {
    string id PK "not nullable"
    enum assay "not nullable"
    string candidateId "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string inputHash "not nullable"
    string model "not nullable"
    string modelVersion "not nullable"
    enum verdict "not nullable"
  }
  morphemes {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string form "not nullable"
    enum kind "not nullable"
    string language "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  morpheme_forms {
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
    string affixId "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string definition "nullable"
    halfvec embedding "nullable"
    string embeddingModel "nullable"
    string inducedModel "nullable"
    string inducedVersion "nullable"
    string morphemeId "nullable"
    int position "not nullable"
    string selectedPartsOfSpeech "nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  morpheme_sense_members {
    string id PK "not nullable"
    string affixId "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string senseId "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
    string wordAffixId "not nullable"
    string wordMorphemeId "nullable"
    string wordSenseId "nullable"
  }
  morphemizations {
    string id PK "not nullable"
    int alternative "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    enum status "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
    string wordId "not nullable"
  }
  morphemization_parts {
    string id PK "not nullable"
    string affixId "nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string morphemizationId "not nullable"
    int position "not nullable"
    string rootId "nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  occupancies {
    string id PK "not nullable"
    string candidateId "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
    string wordId "not nullable"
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
  review_decisions {
    string id PK "not nullable"
    string candidateId "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    enum decision "not nullable"
    string definition "nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  semantic_cells {
    string id PK "not nullable"
    string candidateId "not nullable"
    json cell "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    int occupiedNeighbors "not nullable"
    int rank "not nullable"
  }
  semantic_gaps {
    string id PK "not nullable"
    json cell "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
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
  word_affixes {
    string id PK "not nullable"
    string affixId "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string stem "not nullable"
    string stemWordId "nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
    string wordId "not nullable"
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
  ingestion_checkpoints {
    string id PK "not nullable"
    int committedLines "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string source "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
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
