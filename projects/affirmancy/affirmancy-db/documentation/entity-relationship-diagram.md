# AffirmancyDb Entity Relationship Diagram

<!-- postgresql-erd:start -->

[subjects (23 tables)](#subjects-23-tables) · [grammatical\_combinations (20 tables)](#grammatical_combinations-20-tables)

## subjects (23 tables)

```mermaid
erDiagram
  direction LR
  astrology_aspects }o--|| aspect_classes : aspectClass
  astrology_aspects ||--|| subjects : subject
  astrology_asteroids ||--|| subjects : subject
  astrology_houses ||--|| subjects : subject
  astrology_nodes ||--|| subjects : subject
  astrology_planets }o--|| metals : metal
  astrology_planets ||--|| subjects : subject
  astrology_signs }o--|| astrology_planets : detrimentPlanet
  astrology_signs }o--|| astrology_planets : domicilePlanet
  astrology_signs }o--|| elements : element
  astrology_signs }o--|| astrology_planets : exaltationPlanet
  astrology_signs }o--|| astrology_planets : fallPlanet
  astrology_signs }o--|| modalities : modality
  astrology_signs }o--|| polarities : polarity
  astrology_signs ||--|| subjects : subject
  colors ||--|| subjects : subject
  elements }o--|| directions : direction
  elements }o--|| element_operators : operator
  elements }o--|| seasons : season
  elements ||--|| subjects : subject
  elements }o--|| time_of_day : timeOfDay
  elements }o--|| kabbalah_worlds : world
  element_compositions ||--|| elements : element
  element_compositions }o--|| elements : firstElement
  element_compositions }o--|| element_operators : operator
  element_compositions }o--|| elements : secondElement
  gemstones }o--|| colors : color
  gemstones ||--|| subjects : subject
  kabbalah_worlds ||--|| subjects : subject
  metals ||--|| subjects : subject
  modalities ||--|| subjects : subject
  numbers ||--|| subjects : subject
  polarities ||--|| subjects : subject
  subjects }o--|| subject_categories : category
  weekdays }o--|| astrology_planets : planet
  weekdays ||--|| subjects : subject
  aspect_classes {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string emoji "nullable"
    string link "nullable"
    string meaning "nullable"
    string name "not nullable"
    string symbol "nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  astrology_aspects {
    string id PK "not nullable"
    float angle "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    int fraction_denominator "not nullable"
    int fraction_numerator "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  astrology_asteroids {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  astrology_houses {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  astrology_nodes {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  astrology_planets {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  astrology_signs {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  colors {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  directions {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string emoji "nullable"
    string link "nullable"
    string meaning "nullable"
    string name "not nullable"
    string symbol "nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  elements {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  element_compositions {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  element_operators {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string emoji "nullable"
    string link "nullable"
    string meaning "nullable"
    string name "not nullable"
    string symbol "nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  gemstones {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    int month "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  kabbalah_worlds {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  metals {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  modalities {
    string id PK "not nullable"
    string chemical "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  numbers {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  polarities {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  seasons {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string emoji "nullable"
    string link "nullable"
    string meaning "nullable"
    string name "not nullable"
    string symbol "nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  subjects {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string emoji "nullable"
    string link "nullable"
    string meaning "nullable"
    string name "not nullable"
    int order "not nullable"
    string slug "not nullable"
    string symbol "nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  subject_categories {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string name "not nullable"
    string slug "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  time_of_day {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string emoji "nullable"
    string link "nullable"
    string meaning "nullable"
    string name "not nullable"
    string symbol "nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  weekdays {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
```

## grammatical\_combinations (20 tables)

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
