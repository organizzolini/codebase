# AffirmancyDb Entity Relationship Diagram

<!-- postgresql-erd:start -->

```mermaid
erDiagram
  direction LR
  affirmations }o--|| grammatical_combinations : grammaticalCombination
  affirmations }o--|| generation_runs : run
  affirmation_validations }o--|| affirmations : affirmation
  angelic_choirs }o--|| choir_spheres : sphere
  angelic_choirs ||--|| subjects : subject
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
  body_regions }o--|| astrology_signs : sign
  body_regions ||--|| subjects : subject
  card_ranks }o--|| sefirahs : sefirah
  card_suits }o--|| elements : element
  chakras }o--|| colors : color
  chakras }o--|| elements : element
  chakras }o--|| solfeggios : solfeggio
  chakras ||--|| subjects : subject
  colors ||--|| subjects : subject
  decans }o--|| astrology_planets : planet
  decans }o--|| astrology_signs : sign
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
  generation_runs }o--|| subjects : subject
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
  hand_phalanxes }o--|| hand_fingers : finger
  hand_phalanxes ||--|| subjects : subject
  hand_regions }o--|| hand_fingers : finger
  hand_regions }o--|| astrology_planets : planet
  hand_regions ||--|| subjects : subject
  hebrew_letters }o--|| elements : element
  hebrew_letters }o--|| sefirahs : firstSefirah
  hebrew_letters }o--|| hebrew_letter_classes : letterClass
  hebrew_letters }o--|| astrology_planets : planet
  hebrew_letters }o--|| sefirahs : secondSefirah
  hebrew_letters }o--|| astrology_signs : sign
  hebrew_letters ||--|| subjects : subject
  kabbalah_worlds ||--|| subjects : subject
  language_model_calls }o--|| models : model
  language_model_calls }o--|| generation_runs : run
  lenormand_cards }o--|| astrology_asteroids : asteroid
  lenormand_cards }o--|| chakras : chakra
  lenormand_cards }o--|| card_decks : deck
  lenormand_cards }o--|| elements : element
  lenormand_cards }o--|| modalities : modality
  lenormand_cards }o--|| astrology_planets : planet
  lenormand_cards }o--|| playing_card_suits : playingCardSuit
  lenormand_cards }o--|| polarities : polarity
  lenormand_cards }o--|| card_ranks : rank
  lenormand_cards }o--|| sefirahs : sefirah
  lenormand_cards }o--|| astrology_signs : sign
  lenormand_cards ||--|| subjects : subject
  metals ||--|| subjects : subject
  modalities ||--|| subjects : subject
  numbers ||--|| subjects : subject
  palm_lines ||--|| subjects : subject
  playing_card_suits }o--|| card_suits : tarotSuit
  polarities ||--|| subjects : subject
  run_documents }o--|| generation_runs : run
  runes }o--|| rune_aetts : aett
  runes ||--|| subjects : subject
  run_sources }o--|| generation_runs : run
  sefirahs }o--|| chakras : chakra
  sefirahs }o--|| colors : color
  sefirahs ||--|| subjects : subject
  sefirahs }o--|| kabbalah_worlds : world
  sins ||--|| subjects : subject
  sins }o--|| virtues : virtue
  solfeggios ||--|| subjects : subject
  subjects }o--|| subject_categories : category
  tarot_cards }o--|| chakras : chakra
  tarot_cards }o--|| decans : decan
  tarot_cards }o--|| card_decks : deck
  tarot_cards }o--|| elements : element
  tarot_cards }o--|| hebrew_letters : hebrewLetter
  tarot_cards }o--|| modalities : modality
  tarot_cards }o--|| astrology_planets : planet
  tarot_cards }o--|| polarities : polarity
  tarot_cards }o--|| card_ranks : rank
  tarot_cards }o--|| astrology_signs : sign
  tarot_cards ||--|| subjects : subject
  tarot_cards }o--|| card_suits : suit
  virtues ||--|| subjects : subject
  weekdays }o--|| astrology_planets : planet
  weekdays ||--|| subjects : subject
  affirmations {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    int position "not nullable"
    string text "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  affirmation_validations {
    string id PK "not nullable"
    int attempt "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    enum criterion "not nullable"
    string reason "nullable"
    boolean valid "not nullable"
  }
  angelic_choirs {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string latinName "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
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
  body_regions {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  card_decks {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string emoji "nullable"
    string latinName "not nullable"
    string link "nullable"
    string meaning "nullable"
    string name "not nullable"
    string symbol "nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  card_ranks {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string emoji "nullable"
    string latinName "not nullable"
    string link "nullable"
    string meaning "nullable"
    string name "not nullable"
    string numeral "not nullable"
    string symbol "nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  card_suits {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string emoji "nullable"
    string latinName "not nullable"
    string link "nullable"
    string meaning "nullable"
    string name "not nullable"
    string symbol "nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  chakras {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    int petals "not nullable"
    string syllable "nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  choir_spheres {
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
  colors {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  decans {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string emoji "nullable"
    string link "nullable"
    string meaning "nullable"
    string name "not nullable"
    int position "not nullable"
    string symbol "nullable"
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
  generation_runs {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string failureMessage "nullable"
    date finishedAt "nullable"
    enum kind "not nullable"
    enum status "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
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
  hand_fingers {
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
  hand_phalanxes {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    int position "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  hand_regions {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  hebrew_letters {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string governs "not nullable"
    int pathNumber "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  hebrew_letter_classes {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string emoji "nullable"
    string governs "not nullable"
    string link "nullable"
    string meaning "nullable"
    string name "not nullable"
    string symbol "nullable"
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
  language_model_calls {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    int input_tokens "not nullable"
    int output_tokens "not nullable"
    enum stage "not nullable"
    float temperature "not nullable"
    enum tier "not nullable"
    int total_tokens "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  lenormand_cards {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string latinName "not nullable"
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
  models {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string name "not nullable"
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
  palm_lines {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  playing_card_suits {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string emoji "nullable"
    string latinName "not nullable"
    string link "nullable"
    string meaning "nullable"
    string name "not nullable"
    string symbol "nullable"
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
  run_documents {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    enum kind "not nullable"
    string text "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  runes {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string letter "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  rune_aetts {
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
  run_sources {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string extractor "not nullable"
    int position "not nullable"
    string text "not nullable"
    string title "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
    string url "not nullable"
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
  sefirahs {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string hebrewName "not nullable"
    string latinName "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  sins {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string latinName "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  solfeggios {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string intervalEmoji "not nullable"
    string intervalName "not nullable"
    string modeName "not nullable"
    string pitch "not nullable"
    int ratioDenominator "not nullable"
    int ratioNumerator "not nullable"
    string tonalFunction "not nullable"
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
  tarot_cards {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string latinName "not nullable"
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
  virtues {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string latinName "not nullable"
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

<!-- postgresql-erd:end -->
