set local lock_timeout = '10s';

set local statement_timeout = '5min';

create type sempientor.affix_kind as enum ('prefix', 'suffix');

create table affixes (
    id uuid not null default uuidv7(),
    created_at timestamp with time zone not null default now(),
    created_by uuid,
    updated_at timestamp with time zone not null default now(),
    updated_by uuid,
    attested boolean not null default false,
    form text not null,
    kind sempientor.affix_kind not null,
    "language" text not null default 'en',
    word_count bigint not null default '0',
    constraint affixes_natural_key unique ("language", form, kind),
    constraint "PK_191be2a918956ca5f4db802c5f3" primary key (id)
);
comment on column affixes.id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column affixes.created_at is 'Timestamp when the record was created';
comment on column affixes.created_by is 'Identifier of the user or process that created the record';
comment on column affixes.updated_at is 'Timestamp when the record was last updated';
comment on column affixes.updated_by is 'Identifier of the user or process that last updated the record';
comment on column affixes.attested is 'Whether Wiktionary acknowledges the affix in a word''s etymology';
comment on column affixes.form is 'The spelling of the affix, without hyphens';
comment on column affixes.kind is 'Whether the affix begins or ends the words that bear it';
comment on column affixes."language" is 'The language code of the affix, such as en';
comment on column affixes.word_count is 'How many distinct lemmas bear the affix, with a stem left';

comment on table affixes is 'An affix: a prefix or suffix form that words in a language share';

create table word_affixes (
    id uuid not null default uuidv7(),
    created_at timestamp with time zone not null default now(),
    created_by uuid,
    updated_at timestamp with time zone not null default now(),
    updated_by uuid,
    affix_id uuid not null,
    stem text not null,
    stem_word_id uuid,
    word_id uuid not null,
    constraint word_affixes_word_affix unique (word_id, affix_id),
    constraint "PK_4afa8e46b8291153454ca6866a5" primary key (id)
);
comment on column word_affixes.id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column word_affixes.created_at is 'Timestamp when the record was created';
comment on column word_affixes.created_by is 'Identifier of the user or process that created the record';
comment on column word_affixes.updated_at is 'Timestamp when the record was last updated';
comment on column word_affixes.updated_by is 'Identifier of the user or process that last updated the record';
comment on column word_affixes.affix_id is 'The affix the word bears';
comment on column word_affixes.stem is 'The word''s spelling without the affix';
comment on column word_affixes.stem_word_id is 'The word spelled as the stem, null if there is none';
comment on column word_affixes.word_id is 'The word that bears the affix';

create index word_affixes_affix_id on word_affixes (affix_id);
create index word_affixes_stem_word_id on word_affixes (stem_word_id);
comment on table word_affixes is 'A word that bears an affix, with the stem left without it';

alter table word_affixes add constraint "FK_13ca4120d47c1ed58a2f074ca23" foreign key (affix_id) references affixes (
    id
) on delete cascade on update no action;
alter table word_affixes add constraint "FK_32c21ba8bb32b7a7b005f50a266" foreign key (stem_word_id) references words (
    id
) on delete set null on update no action;
alter table word_affixes add constraint "FK_8f2558459b1969be2aeb25a9777" foreign key (word_id) references words (
    id
) on delete cascade on update no action;

insert into affixes (id, "language", form, kind, attested, word_count)
select
    m.id,
    m."language",
    m.form,
    m.kind::text::sempientor.affix_kind as kind,
    true as attested,
    count(distinct z.word_id) as word_count
from morphemes as m
left join morphemization_parts as p on m.id = p.morpheme_id
left join morphemizations as z on p.morphemization_id = z.id
where m.kind in ('prefix', 'suffix')
group by m.id;

insert into word_affixes (word_id, affix_id, stem)
select distinct on (z.word_id, m.id)
    z.word_id,
    m.id,
    case
        when
            m.kind = 'prefix' and starts_with(lower(w.lemma), lower(m.form))
            then substr(w.lemma, length(m.form) + 1)
        when
            m.kind = 'suffix' and lower(right(w.lemma, length(m.form))) = lower(m.form)
            then left(w.lemma, length(w.lemma) - length(m.form))
        else w.lemma
    end as stem
from morphemes as m
inner join morphemization_parts as p on m.id = p.morpheme_id
inner join morphemizations as z on p.morphemization_id = z.id
inner join words as w on z.word_id = w.id
where m.kind in ('prefix', 'suffix')
order by z.word_id, m.id;

delete from morpheme_senses
where morpheme_senses.morpheme_id not in (select a.id from affixes as a);

alter table morpheme_senses drop constraint "FK_da4d267783929b0f7d95e5e58c8";
alter table morpheme_senses add constraint "FK_da4d267783929b0f7d95e5e58c8" foreign key (
    morpheme_id
) references affixes (id) on delete cascade on update no action;

delete from candidates c
where exists (select 1 from candidate_parts as cp inner join morphemes as m on cp.morpheme_id = m.id
    where cp.candidate_id = c.id and m.kind in ('prefix', 'suffix')) and not exists (select 1 from review_decisions as d
where d.candidate_id = c.id) and not exists (select 1 from coinages as k
where k.candidate_id = c.id);
delete from morphemization_parts p using morphemes m
where m.id = p.morpheme_id and m.kind in (
    'prefix', 'suffix') and not exists (
    select 1 from candidate_parts as cp
    where cp.morpheme_id = m.id
);
delete from morphemes m
where m.kind in (
    'prefix', 'suffix') and not exists (
    select 1 from candidate_parts as cp
    where cp.morpheme_id = m.id
);

comment on table morpheme_senses is 'One induced sense of an affix, with its induced definition';
comment on column morpheme_senses.morpheme_id is 'The affix this is a sense of';
comment on column morpheme_senses."position" is 'Zero-based place of the sense among its affix''s senses';
comment on table morpheme_sense_members is 'The induced sense of an affix realized by one word''s occurrence';
comment on column morpheme_sense_members.morpheme_id is 'The affix of the sense, sharing the part''s morpheme id';
