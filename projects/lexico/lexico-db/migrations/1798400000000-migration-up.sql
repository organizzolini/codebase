set local lock_timeout = '10s';

set local statement_timeout = '5min';

create table library_sources (
    id uuid not null default uuidv7(),
    created_at timestamp with time zone not null default now(),
    created_by uuid,
    updated_at timestamp with time zone not null default now(),
    updated_by uuid,
    "content" text not null,
    "path" text not null,
    "source" text not null,
    constraint library_sources_natural_key unique ("source", "path"),
    constraint "PK_db16f892d2822f7888e180470e2" primary key (id)
);
comment on column library_sources.id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column library_sources.created_at is 'Timestamp when the record was created';
comment on column library_sources.created_by is 'Identifier of the user or process that created the record';
comment on column library_sources.updated_at is 'Timestamp when the record was last updated';
comment on column library_sources.updated_by is 'Identifier of the user or process that last updated the record';
comment on column library_sources."content" is 'The file as scraped';
comment on column library_sources."path" is 'Where the file sits within its source';
comment on column library_sources."source" is 'The library source it was scraped from';

comment on table library_sources is 'A file scraped from a library source';

create table library_texts (
    id uuid not null default uuidv7(),
    created_at timestamp with time zone not null default now(),
    created_by uuid,
    updated_at timestamp with time zone not null default now(),
    updated_by uuid,
    author text not null,
    "content" text not null,
    "path" text not null,
    "source" text not null,
    constraint library_texts_natural_key unique ("source", author, "path"),
    constraint "PK_271349f2e176cb3a8dc22f988de" primary key (id)
);
comment on column library_texts.id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column library_texts.created_at is 'Timestamp when the record was created';
comment on column library_texts.created_by is 'Identifier of the user or process that created the record';
comment on column library_texts.updated_at is 'Timestamp when the record was last updated';
comment on column library_texts.updated_by is 'Identifier of the user or process that last updated the record';
comment on column library_texts.author is 'The author the text is filed under';
comment on column library_texts."content" is 'The text as markdown';
comment on column library_texts."path" is 'Where the text sits under its author';
comment on column library_texts."source" is 'The library source the text came from';

comment on table library_texts is 'A cleaned text of a library source';

create table wiktionary_pages (
    id uuid not null default uuidv7(),
    created_at timestamp with time zone not null default now(),
    created_by uuid,
    updated_at timestamp with time zone not null default now(),
    updated_by uuid,
    category text not null,
    href text not null,
    html text not null,
    word text not null,
    constraint wiktionary_pages_natural_key unique (word),
    constraint "PK_f62a7f3d94d087f8dd22d367f26" primary key (id)
);
comment on column wiktionary_pages.id is 'Primary key, a uuidv7 the database assigns on insert';
comment on column wiktionary_pages.created_at is 'Timestamp when the record was created';
comment on column wiktionary_pages.created_by is 'Identifier of the user or process that created the record';
comment on column wiktionary_pages.updated_at is 'Timestamp when the record was last updated';
comment on column wiktionary_pages.updated_by is 'Identifier of the user or process that last updated the record';
comment on column wiktionary_pages.category is 'The Wiktionary category the word was listed in';
comment on column wiktionary_pages.href is 'The page''s link on Wiktionary';
comment on column wiktionary_pages.html is 'The page''s HTML';
comment on column wiktionary_pages.word is 'The word the page is for';

comment on table wiktionary_pages is 'A scraped Wiktionary page';

create index wiktionary_pages_word_order on wiktionary_pages ((lower(word) collate "C"), (word collate "C"));
