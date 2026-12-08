set local lock_timeout = '10s';

set local statement_timeout = '5min';

create index morphemization_parts_morpheme_id on morphemization_parts (morpheme_id);
