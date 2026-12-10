set local lock_timeout = '10s';

set local statement_timeout = '5min';

create type sempientor.review_decision as enum ('approved', 'rejected');

create table review_decisions (
    id uuid not null default uuidv7(),
    created_at timestamp with time zone not null default now(),
    created_by uuid,
    updated_at timestamp with time zone not null default now(),
    updated_by uuid,
    candidate_id uuid not null,
    decision sempientor.review_decision not null,
    definition text,
    constraint review_decisions_candidate unique (candidate_id),
    constraint review_decisions_definition_not_blank check (definition is NULL or definition ~ '[^[:space:]]'),
    constraint "PK_1fb0883c5b1ef83c015f2ab3b24" primary key (id)
);
comment on column review_decisions.id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column review_decisions.created_at is 'Timestamp when the record was created';
comment on column review_decisions.created_by is 'Identifier of the user or process that created the record';
comment on column review_decisions.updated_at is 'Timestamp when the record was last updated';
comment on column review_decisions.updated_by is 'Identifier of the user or process that last updated the record';
comment on column review_decisions.candidate_id is 'The candidate that was decided';
comment on column review_decisions.decision is 'Whether the person approved or rejected the candidate';
comment on column review_decisions.definition is 'The definition the person wrote, null if none or rejected';

comment on table review_decisions is 'A person''s decision about a candidate, beside the machine verdicts';

alter table review_decisions add constraint "FK_791c94a07f7ea8788e1aaa2bfd2" foreign key (
    candidate_id
) references candidates (id) on delete restrict on update no action;
