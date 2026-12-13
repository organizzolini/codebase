set local lock_timeout = '10s';

set local statement_timeout = '5min';

alter table occupancies drop constraint "FK_d978f9391197cfc3033d7a6b0cd";
alter table occupancies drop constraint "FK_d756dd69abd2b251cb78fd89f60";
alter table candidate_parts drop constraint "FK_a4a2188af96383a92b5ffb28ec7";
alter table candidate_parts drop constraint "FK_5e16a346b798e6cfae44023407f";
alter table candidate_parts drop constraint "FK_43a372d8c834ef5d05fd350a118";
alter table candidates drop constraint "FK_14f8c798fa2f7df948845adb6c9";

comment on table occupancies is null; drop index sempientor.occupancies_word_id; drop table occupancies;

comment on table candidate_parts is null;
drop index sempientor.candidate_parts_sense_id;
drop index sempientor.candidate_parts_morpheme_id;
drop table candidate_parts;

comment on table candidates is null; drop table candidates;

comment on table surveys is null; drop table surveys;

drop type sempientor.survey_kind;
