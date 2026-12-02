# AffirmancyDb Entity Relationship Diagram

<!-- postgresql-erd:start -->

```mermaid
erDiagram
  direction LR
  grammatical_aspect_examples }o--|| grammatical_aspects : parent
  grammatical_combinations }o--|| grammatical_aspects : aspect
  grammatical_combinations }o--|| grammatical_deixis : deixis
  grammatical_combinations }o--|| grammatical_forms : form
  grammatical_combinations }o--|| grammatical_moods : mood
  grammatical_combinations }o--|| grammatical_numbers : number
  grammatical_combinations }o--|| grammatical_persons : person
  grammatical_combinations }o--|| grammatical_polarities : polarity
  grammatical_combinations }o--|| grammatical_tenses : tense
  grammatical_combinations }o--|| grammatical_voices : voice
  grammatical_combination_examples }o--|| grammatical_combinations : parent
  grammatical_deixis_examples }o--|| grammatical_deixis : parent
  grammatical_form_examples }o--|| grammatical_forms : parent
  grammatical_mood_examples }o--|| grammatical_moods : parent
  grammatical_number_examples }o--|| grammatical_numbers : parent
  grammatical_person_examples }o--|| grammatical_persons : parent
  grammatical_polarity_examples }o--|| grammatical_polarities : parent
  grammatical_tense_examples }o--|| grammatical_tenses : parent
  grammatical_voice_examples }o--|| grammatical_voices : parent
  grammatical_aspects {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string description "not nullable"
    string name "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  grammatical_aspect_examples {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    int position "not nullable"
    string text "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  grammatical_combinations {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string description "not nullable"
    string emoji "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  grammatical_combination_examples {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    int position "not nullable"
    string text "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  grammatical_deixis {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string description "not nullable"
    string name "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  grammatical_deixis_examples {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    int position "not nullable"
    string text "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  grammatical_forms {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string description "not nullable"
    string name "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  grammatical_form_examples {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    int position "not nullable"
    string text "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  grammatical_moods {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string description "not nullable"
    string name "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  grammatical_mood_examples {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    int position "not nullable"
    string text "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  grammatical_numbers {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string description "not nullable"
    string name "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  grammatical_number_examples {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    int position "not nullable"
    string text "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  grammatical_persons {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string description "not nullable"
    string name "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  grammatical_person_examples {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    int position "not nullable"
    string text "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  grammatical_polarities {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string description "not nullable"
    string name "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  grammatical_polarity_examples {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    int position "not nullable"
    string text "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  grammatical_tenses {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string description "not nullable"
    string name "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  grammatical_tense_examples {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    int position "not nullable"
    string text "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  grammatical_voices {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string description "not nullable"
    string name "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  grammatical_voice_examples {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    int position "not nullable"
    string text "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
```

<!-- postgresql-erd:end -->
