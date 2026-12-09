set local lock_timeout = '10s';

set local statement_timeout = '5min';

create type sempientor.model_assay as enum ('meaning');

create table model_verdicts (
    id uuid not null default uuidv7(),
    created_at timestamp with time zone not null default now(),
    created_by uuid,
    assay sempientor.model_assay not null,
    candidate_id uuid not null,
    input_hash text not null,
    "model" text not null,
    model_version text not null,
    verdict sempientor.assay_verdict not null,
    constraint model_verdicts_judgment unique (candidate_id, assay, "model", model_version, input_hash),
    constraint "PK_cf3241be25aeb98bbfc11eb6171" primary key (id)
);
comment on column model_verdicts.id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column model_verdicts.created_at is 'Timestamp when the record was created';
comment on column model_verdicts.created_by is 'Identifier of the user or process that created the record';
comment on column model_verdicts.assay is 'The probabilistic assay the model judged';
comment on column model_verdicts.candidate_id is 'The candidate the model judged';
comment on column model_verdicts.input_hash is 'SHA-256 of the input the model was given';
comment on column model_verdicts."model" is 'The name of the model that gave the verdict';
comment on column model_verdicts.model_version is 'The version of the model that gave the verdict';
comment on column model_verdicts.verdict is 'The model''s finding, failed if it blocks the candidate';

create index model_verdicts_assay_model on model_verdicts (assay, "model", model_version);

comment on table model_verdicts is 'One model''s verdict on a candidate for a probabilistic assay';

alter table model_verdicts add constraint "FK_d42f91be982f6d103bf685d79e1" foreign key (
    candidate_id
) references candidates (id) on delete cascade on update no action;
