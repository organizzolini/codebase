set local lock_timeout = '10s';

set local statement_timeout = '5min';

create table coinages (
    id uuid not null default uuidv7(),
    created_at timestamp with time zone not null default now(),
    created_by uuid,
    updated_at timestamp with time zone not null default now(),
    updated_by uuid,
    candidate_id uuid not null,
    definition text not null,
    constraint coinages_candidate unique (candidate_id),
    constraint coinages_definition_not_blank check (definition ~ '[^[:space:]]'),
    constraint "PK_2798ef68334c9408f494e7a4efe" primary key (id)
);
comment on column coinages.id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column coinages.created_at is 'Timestamp when the record was created';
comment on column coinages.created_by is 'Identifier of the user or process that created the record';
comment on column coinages.updated_at is 'Timestamp when the record was last updated';
comment on column coinages.updated_by is 'Identifier of the user or process that last updated the record';
comment on column coinages.candidate_id is 'The candidate that was approved';
comment on column coinages.definition is 'The written definition of the coinage';

comment on table coinages is 'An approved candidate with its written definition';

alter table coinages add constraint "FK_44e8f3e1024160792fe327c5d3f" foreign key (
    candidate_id
) references candidates (id) on delete restrict on update no action;
