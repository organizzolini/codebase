set lock_timeout = '10s';

set statement_timeout = '5min';

create type affirmancy.affirmation_validation_criterion as enum ('grammar', 'subject');

create table affirmation_validations (
    id uuid not null default uuidv7(),
    created_at timestamp with time zone not null default now(),
    created_by uuid,
    attempt bigint not null,
    criterion affirmancy.affirmation_validation_criterion not null,
    reason text,
    "valid" boolean not null,
    affirmation_id uuid not null,
    constraint affirmation_validation_attempt unique (affirmation_id, attempt, criterion),
    constraint affirmation_validation_attempt_positive check (attempt >= 1),
    constraint "PK_c3034bb9fa9096ea25c29d3f049" primary key (id)
);
comment on column affirmation_validations.id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column affirmation_validations.created_at is 'Timestamp when the record was created';
comment on column affirmation_validations.created_by is 'Identifier of the user or process that created the record';
comment on column affirmation_validations.attempt is 'The generation attempt, from 1, this verdict belongs to';
comment on column affirmation_validations.criterion is 'What was checked: the grammar or the fit to the subject';
comment on column affirmation_validations.reason is 'Why the validator rejected the affirmation, where it said';
comment on column affirmation_validations."valid" is 'Whether the affirmation passed the check';
comment on column affirmation_validations.affirmation_id is 'Primary key, a uuidv7 the database assigns on insert';

comment on table affirmation_validations is 'A validator''s verdict on an affirmation';

create table affirmations (
    id uuid not null default uuidv7(),
    created_at timestamp with time zone not null default now(),
    created_by uuid,
    updated_at timestamp with time zone not null default now(),
    updated_by uuid,
    "position" bigint not null,
    "text" text not null,
    grammatical_combination_id uuid not null,
    run_id uuid not null,
    constraint affirmation_position unique (run_id, grammatical_combination_id, "position"),
    constraint affirmation_position_positive check ("position" >= 1),
    constraint "PK_e4b0183f2f9c1e6d28aaa23a9a4" primary key (id)
);
comment on column affirmations.id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column affirmations.created_at is 'Timestamp when the record was created';
comment on column affirmations.created_by is 'Identifier of the user or process that created the record';
comment on column affirmations.updated_at is 'Timestamp when the record was last updated';
comment on column affirmations.updated_by is 'Identifier of the user or process that last updated the record';
comment on column affirmations."position" is 'The place among the combination''s affirmations in the run, from 1';
comment on column affirmations."text" is 'The affirmation, without its trailing period';
comment on column affirmations.grammatical_combination_id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column affirmations.run_id is 'Primary key, a uuidv7 the database assigns on insert';

comment on table affirmations is 'An affirmation a run generated for a grammatical combination';

create type affirmancy.generation_run_kind as enum ('affirmations', 'semantic');

create type affirmancy.generation_run_status as enum ('running', 'succeeded', 'failed');

create table generation_runs (
    id uuid not null default uuidv7(),
    created_at timestamp with time zone not null default now(),
    created_by uuid,
    updated_at timestamp with time zone not null default now(),
    updated_by uuid,
    failure_message text,
    finished_at timestamp with time zone,
    kind affirmancy.generation_run_kind not null,
    status affirmancy.generation_run_status not null default 'running',
    subject_id uuid not null,
    constraint generation_run_finished_at check ((status = 'running') = (finished_at is NULL)),
    constraint generation_run_failure_message check ((status = 'failed') = (failure_message is not NULL)),
    constraint "PK_c1d0235db87147dcb41917e0e6b" primary key (id)
);
comment on column generation_runs.id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column generation_runs.created_at is 'Timestamp when the record was created';
comment on column generation_runs.created_by is 'Identifier of the user or process that created the record';
comment on column generation_runs.updated_at is 'Timestamp when the record was last updated';
comment on column generation_runs.updated_by is 'Identifier of the user or process that last updated the record';
comment on column generation_runs.failure_message is 'Why the run failed; set exactly when its status is failed';
comment on column generation_runs.finished_at is 'When the run succeeded or failed; empty while it is running';
comment on column generation_runs.kind is 'What the run produces: affirmations or a semantic document';
comment on column generation_runs.status is 'Where the run stands: running, succeeded or failed';
comment on column generation_runs.subject_id is 'Primary key, a uuidv7 the database assigns on insert';

create index "IDX_7fabe483a1614a58211e9b62c7" on generation_runs (subject_id);

comment on table generation_runs is 'One attempt to generate affirmations or a semantic document for a subject';

create type affirmancy.language_model_call_stage as enum (
    'analyze_sources',
    'generate_document',
    'analyze_document',
    'generate_affirmations',
    'validate_grammar',
    'validate_subject',
    'generate_semantic_document'
);

create type affirmancy.language_model_call_tier as enum ('validator', 'analytical', 'generative', 'creative');

create table language_model_calls (
    id uuid not null default uuidv7(),
    created_at timestamp with time zone not null default now(),
    created_by uuid,
    updated_at timestamp with time zone not null default now(),
    updated_by uuid,
    input_tokens bigint not null,
    output_tokens bigint not null,
    "stage" affirmancy.language_model_call_stage not null,
    temperature numeric(3, 2) not null,
    tier affirmancy.language_model_call_tier not null,
    total_tokens bigint not null,
    model_id uuid not null,
    run_id uuid not null,
    constraint language_model_call_total_tokens_not_negative check (total_tokens >= 0),
    constraint language_model_call_temperature_range check (temperature between 0 and 2),
    constraint language_model_call_output_tokens_not_negative check (output_tokens >= 0),
    constraint language_model_call_input_tokens_not_negative check (input_tokens >= 0),
    constraint "PK_defff20f54f3f89d140cce00887" primary key (id)
);
comment on column language_model_calls.id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column language_model_calls.created_at is 'Timestamp when the record was created';
comment on column language_model_calls.created_by is 'Identifier of the user or process that created the record';
comment on column language_model_calls.updated_at is 'Timestamp when the record was last updated';
comment on column language_model_calls.updated_by is 'Identifier of the user or process that last updated the record';
comment on column language_model_calls.input_tokens is 'Tokens in the prompt';
comment on column language_model_calls.output_tokens is 'Tokens in the answer';
comment on column language_model_calls."stage" is 'The pipeline step that made the call';
comment on column language_model_calls.temperature is 'The sampling temperature of the call';
comment on column language_model_calls.tier is 'How freely the model was sampled, from validator to creative';
comment on column language_model_calls.total_tokens is 'Tokens in the prompt and the answer together';
comment on column language_model_calls.model_id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column language_model_calls.run_id is 'Primary key, a uuidv7 the database assigns on insert';

create index "IDX_b2948384cd16ba8020bc642223" on language_model_calls (run_id);

comment on table language_model_calls is 'One call to a language model and the tokens it used';

create table models (
    id uuid not null default uuidv7(),
    created_at timestamp with time zone not null default now(),
    created_by uuid,
    updated_at timestamp with time zone not null default now(),
    updated_by uuid,
    "name" character varying(128) not null,
    constraint "UQ_3492c71396207453cf17c0928fb" unique ("name"),
    constraint "PK_ef9ed7160ea69013636466bf2d5" primary key (id)
);
comment on column models.id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column models.created_at is 'Timestamp when the record was created';
comment on column models.created_by is 'Identifier of the user or process that created the record';
comment on column models.updated_at is 'Timestamp when the record was last updated';
comment on column models.updated_by is 'Identifier of the user or process that last updated the record';
comment on column models."name" is 'The model id as OpenRouter names it (e.g. ''openai/gpt-5'')';

comment on table models is 'A language model that answered a call';

create type affirmancy.run_document_kind as enum (
    'affirmations', 'semantic', 'source_analysis', 'document_analysis'
);

create table run_documents (
    id uuid not null default uuidv7(),
    created_at timestamp with time zone not null default now(),
    created_by uuid,
    updated_at timestamp with time zone not null default now(),
    updated_by uuid,
    kind affirmancy.run_document_kind not null,
    "text" text not null,
    run_id uuid not null,
    constraint run_document_kind unique (run_id, kind),
    constraint "PK_da64d1c1c7ca9212cd08cbf479d" primary key (id)
);
comment on column run_documents.id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column run_documents.created_at is 'Timestamp when the record was created';
comment on column run_documents.created_by is 'Identifier of the user or process that created the record';
comment on column run_documents.updated_at is 'Timestamp when the record was last updated';
comment on column run_documents.updated_by is 'Identifier of the user or process that last updated the record';
comment on column run_documents.kind is 'What the document is: a reference or semantic document, or an analysis';
comment on column run_documents."text" is 'The document, in Markdown';
comment on column run_documents.run_id is 'Primary key, a uuidv7 the database assigns on insert';

comment on table run_documents is 'A document a run wrote: a reference or semantic document, or an analysis';

create table run_sources (
    id uuid not null default uuidv7(),
    created_at timestamp with time zone not null default now(),
    created_by uuid,
    updated_at timestamp with time zone not null default now(),
    updated_by uuid,
    extractor character varying(64) not null,
    "position" bigint not null,
    "text" text not null,
    title text not null,
    url text not null,
    run_id uuid not null,
    constraint run_source_position unique (run_id, "position"),
    constraint run_source_position_positive check ("position" >= 1),
    constraint "PK_833544d5625c37dca6142a8603b" primary key (id)
);
comment on column run_sources.id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column run_sources.created_at is 'Timestamp when the record was created';
comment on column run_sources.created_by is 'Identifier of the user or process that created the record';
comment on column run_sources.updated_at is 'Timestamp when the record was last updated';
comment on column run_sources.updated_by is 'Identifier of the user or process that last updated the record';
comment on column run_sources.extractor is 'The extractor that made the text (e.g. ''readability'')';
comment on column run_sources."position" is 'The place of the source in the run, from 1';
comment on column run_sources."text" is 'The text extracted from the page';
comment on column run_sources.title is 'The page title';
comment on column run_sources.url is 'The address the page was fetched from';
comment on column run_sources.run_id is 'Primary key, a uuidv7 the database assigns on insert';

comment on table run_sources is 'A page a run researched and the text extracted from it';

alter table affirmation_validations add constraint "FK_e10797518cfc6397ce8c79ea41e" foreign key (
    affirmation_id
) references affirmations (id) on delete cascade on update no action;

alter table affirmations add constraint "FK_9ac811f83abcc1497b7942061e5" foreign key (
    grammatical_combination_id
) references grammatical_combinations (id) on delete restrict on update no action;

alter table affirmations add constraint "FK_3abc005b20c83c45ae7cdf2fdc5" foreign key (
    run_id
) references generation_runs (id) on delete cascade on update no action;

alter table generation_runs add constraint "FK_7fabe483a1614a58211e9b62c74" foreign key (
    subject_id
) references subjects (id) on delete restrict on update no action;

alter table language_model_calls add constraint "FK_849df59fb22bcb493bd3d9f5737" foreign key (
    model_id
) references models (id) on delete restrict on update no action;

alter table language_model_calls add constraint "FK_b2948384cd16ba8020bc642223a" foreign key (
    run_id
) references generation_runs (id) on delete cascade on update no action;

alter table run_documents add constraint "FK_074258434f9e49ceb867c813819" foreign key (
    run_id
) references generation_runs (id) on delete cascade on update no action;

alter table run_sources add constraint "FK_e7b4f3c3ecd2ab73ba5734c12af" foreign key (
    run_id
) references generation_runs (id) on delete cascade on update no action;
