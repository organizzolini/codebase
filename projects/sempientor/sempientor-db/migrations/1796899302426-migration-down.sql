set local lock_timeout = '10s';

set local statement_timeout = '5min';

comment on table phonotactic_biphones is null;

drop table phonotactic_biphones;

comment on table phonotactic_segments is null;

drop table phonotactic_segments;

drop type sempientor.syllable_slot;
