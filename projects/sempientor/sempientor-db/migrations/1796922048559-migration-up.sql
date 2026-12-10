set local lock_timeout = '10s';

set local statement_timeout = '5min';

create table semantic_cells (
    id uuid not null default uuidv7(),
    created_at timestamp with time zone not null default now(),
    created_by uuid,
    candidate_id uuid not null,
    cell jsonb not null,
    occupied_neighbors smallint not null,
    rank smallint not null,
    constraint semantic_cells_candidate unique (candidate_id),
    constraint "PK_9ec62fd061ba384a44cb44bf720" primary key (id)
);
comment on column semantic_cells.id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column semantic_cells.created_at is 'Timestamp when the record was created';
comment on column semantic_cells.created_by is 'Identifier of the user or process that created the record';
comment on column semantic_cells.candidate_id is 'The candidate that stands for the cell';
comment on column semantic_cells.cell is 'The cell''s bounds on each axis, its nearest senses and its grid';
comment on column semantic_cells.occupied_neighbors is 'How many cells next to this one a sense occupies';
comment on column semantic_cells.rank is 'One-based place of the cell when it was recorded; a later run can tie';

comment on table semantic_cells is 'The empty cell of a reduced semantic space a candidate stands for';

alter table semantic_cells add constraint "FK_f3cfd55e547421e58e73ff87304" foreign key (
    candidate_id
) references candidates (id) on delete cascade on update no action;
