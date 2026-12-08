# SempientorDb Entity Relationship Diagram

<!-- postgresql-erd:start -->

[words (6 tables)](#words-6-tables) · [Standalone tables](#standalone-tables)

## words (6 tables)

```mermaid
erDiagram
  direction LR
  morphemizations ||--o{ morphemization_parts : parts
  morphemizations }o--|| words : word
  morphemization_parts }o--|| morphemes : morpheme
  morphemization_parts }o--|| morphemizations : morphemization
  pronunciations }o--|| words : word
  senses }o--|| words : word
  words ||--o{ pronunciations : pronunciations
  words ||--o{ senses : senses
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
    date createdAt "not nullable"
    string createdBy "nullable"
    string morphemeId "not nullable"
    string morphemizationId "not nullable"
    int position "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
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
```

## Standalone tables

```mermaid
erDiagram
  direction LR
  ingestion_checkpoints {
    string id PK "not nullable"
    int committedLines "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string source "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
```

<!-- postgresql-erd:end -->
