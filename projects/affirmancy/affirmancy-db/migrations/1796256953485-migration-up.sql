set lock_timeout = '10s';

set statement_timeout = '5min';

alter table affirmations add thread_id uuid;

alter table affirmations add subject_id uuid;

delete from affirmations as affirmation
where not exists (
    select 1 from affirmation_validations as verdict
    where verdict.affirmation_id = affirmation.id) or exists (
    select 1 from affirmation_validations as verdict
    where verdict.affirmation_id = affirmation.id and not verdict."valid"
);

update affirmations as affirmation set
    thread_id = affirmation.run_id, subject_id = (
        select run.subject_id from generation_runs as run
        where run.id = affirmation.run_id
    );

alter table affirmations add constraint affirmations_thread_id_present check (thread_id is not NULL) not valid;

alter table affirmations validate constraint affirmations_thread_id_present;

alter table affirmations alter column thread_id set not null;

alter table affirmations drop constraint affirmations_thread_id_present;

alter table affirmations add constraint affirmations_subject_id_present check (subject_id is not NULL) not valid;

alter table affirmations validate constraint affirmations_subject_id_present;

alter table affirmations alter column subject_id set not null;

alter table affirmations drop constraint affirmations_subject_id_present;

alter table affirmations drop constraint "FK_3abc005b20c83c45ae7cdf2fdc5";

alter table affirmations drop constraint "affirmation_position";

alter table affirmations drop column run_id;

comment on table affirmations is 'An affirmation that passed validation for a subject and a grammatical combination';

comment on column affirmations.thread_id is 'The LangGraph thread of the run that wrote it; not a foreign key';

comment on column affirmations.subject_id is 'Primary key, a uuidv7 the database assigns on insert';

create index "IDX_a08a1792fd8654ee9d0ada57cb" on affirmations (subject_id);

alter table affirmations add constraint "FK_a08a1792fd8654ee9d0ada57cb5" foreign key (
    subject_id
) references subjects (id) on delete restrict on update no action;

create unique index affirmation_place on affirmations (thread_id, grammatical_combination_id, "position");

alter table affirmations add constraint affirmation_position unique using index affirmation_place;

drop table affirmation_validations;

drop table run_sources;

drop table run_documents;

drop table language_model_calls;

drop table generation_runs;

drop table models;

drop type affirmancy.affirmation_validation_criterion;

drop type affirmancy.run_document_kind;

drop type affirmancy.language_model_call_tier;

drop type affirmancy.language_model_call_stage;

drop type affirmancy.generation_run_status;

drop type affirmancy.generation_run_kind;
