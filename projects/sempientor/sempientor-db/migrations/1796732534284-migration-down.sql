set local lock_timeout = '10s';

set local statement_timeout = '5min';

alter table morpheme_sense_members drop constraint "FK_15f9f92589ea4f6d2a6b7d82376";

alter table morpheme_sense_members drop constraint "FK_11559e269c2c96221501df6f94f";

alter table morpheme_senses drop constraint "FK_da4d267783929b0f7d95e5e58c8";

drop index sempientor.morphemization_parts_id_morpheme;

comment on table morpheme_sense_members is null;

drop index sempientor.morpheme_sense_members_sense_id;

drop index sempientor.morpheme_sense_members_morpheme_id;

drop table morpheme_sense_members;

comment on table morpheme_senses is null;

drop index sempientor.morpheme_senses_id_morpheme;

drop table morpheme_senses;
