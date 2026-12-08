set lock_timeout = '10s';

set statement_timeout = '5min';

drop index lexico.words_data_trigram_index;

drop index lexico.lexemes_lemma_trigram_index;

-- The pg_trgm and fuzzystrmatch extensions stay: up uses IF NOT EXISTS, so a rollback keeps them.
