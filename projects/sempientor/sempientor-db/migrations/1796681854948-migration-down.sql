set local lock_timeout = '10s';

set local statement_timeout = '5min';

alter table pronunciations drop constraint "FK_f3397729ca138bc9c93293e866c";

alter table senses drop constraint "FK_4a317df2b0e9059a2950978b6a5";

comment on table pronunciations is null;

drop table pronunciations;

drop type sempientor.pronunciation_source;

comment on table senses is null;

drop table senses;

comment on table words is null;

drop table words;
