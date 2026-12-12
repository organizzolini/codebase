set local lock_timeout = '10s';

set local statement_timeout = '5min';

alter table morphemization_parts drop constraint "FK_d0bdc05b9bdf856eca9f558c120";

alter table morphemization_parts drop constraint "FK_42d77a943cc0cd7daa6c0a86979";

alter table morphemizations drop constraint "FK_6e521bc9f1bd6c3fb1ad83830a6";

comment on table morphemization_parts is null;

drop table morphemization_parts;

comment on table morphemizations is null;

drop table morphemizations;

drop type sempientor.morphemization_status;

comment on table morphemes is null;

drop table morphemes;

drop type sempientor.morpheme_kind;
