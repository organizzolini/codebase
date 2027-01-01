set local lock_timeout = '10s';

set local statement_timeout = '5min';

create schema if not exists caelundas_private;

create table caelundas_private.push_subscriptions (
    id uuid not null default uuidv7(),
    created_at timestamp with time zone not null default now(),
    created_by uuid,
    updated_at timestamp with time zone not null default now(),
    updated_by uuid,
    authentication_secret text not null,
    checked_until timestamp with time zone not null,
    claimed_until timestamp with time zone,
    endpoint text not null,
    filtering jsonb not null,
    first_day date,
    last_day date,
    link text not null,
    moments text array not null,
    public_key text not null,
    summary_time text,
    summary_zone text,
    constraint push_subscriptions_days check (first_day is null or last_day is null or first_day <= last_day),
    constraint push_subscriptions_moments check (
        moments <@ array['end', 'happen', 'start'] and (moments <> '{}' or summary_time is not null)
    ),
    constraint push_subscriptions_summary check (
        (summary_time is null) = (summary_zone is null) and summary_time ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'
    ),
    constraint "PK_757fc8f00c34f66832668dc2e53" primary key (id)
);

create unique index push_subscriptions_natural_key on caelundas_private.push_subscriptions (endpoint);

create index push_subscriptions_checked_until on caelundas_private.push_subscriptions (checked_until);

comment on column caelundas_private.push_subscriptions.id is 'Primary key, a uuidv7 the database assigns on insert';

comment on column caelundas_private.push_subscriptions.created_at is 'Timestamp when the record was created';

comment on column caelundas_private.push_subscriptions.created_by is
'Identifier of the user or process that created the record';

comment on column caelundas_private.push_subscriptions.updated_at is 'Timestamp when the record was last updated';

comment on column caelundas_private.push_subscriptions.updated_by is
'Identifier of the user or process that last updated the record';
