set lock_timeout = '10s';

set statement_timeout = '5min';

alter table run_sources drop constraint "FK_e7b4f3c3ecd2ab73ba5734c12af";

alter table run_documents drop constraint "FK_074258434f9e49ceb867c813819";

alter table language_model_calls drop constraint "FK_b2948384cd16ba8020bc642223a";

alter table language_model_calls drop constraint "FK_849df59fb22bcb493bd3d9f5737";

alter table generation_runs drop constraint "FK_7fabe483a1614a58211e9b62c74";

alter table affirmations drop constraint "FK_3abc005b20c83c45ae7cdf2fdc5";

alter table affirmations drop constraint "FK_9ac811f83abcc1497b7942061e5";

alter table affirmation_validations drop constraint "FK_e10797518cfc6397ce8c79ea41e";

comment on table run_sources is null;

drop table run_sources;

comment on table run_documents is null;

drop table run_documents;

drop type affirmancy.run_document_kind;

comment on table models is null;

drop table models;

comment on table language_model_calls is null;

drop index affirmancy."IDX_b2948384cd16ba8020bc642223";

drop table language_model_calls;

drop type affirmancy.language_model_call_tier;

drop type affirmancy.language_model_call_stage;

comment on table generation_runs is null;

drop index affirmancy."IDX_7fabe483a1614a58211e9b62c7";

drop table generation_runs;

drop type affirmancy.generation_run_status;

drop type affirmancy.generation_run_kind;

comment on table affirmations is null;

drop table affirmations;

comment on table affirmation_validations is null;

drop table affirmation_validations;

drop type affirmancy.affirmation_validation_criterion;
