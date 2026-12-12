set local lock_timeout = '10s';

set local statement_timeout = '5min';

comment on table morpheme_senses is 'One induced sense of a morpheme, with its induced definition';
comment on column morpheme_senses.morpheme_id is 'The morpheme this is a sense of';
comment on column morpheme_senses."position" is 'Zero-based place of the sense among its morpheme''s senses';
comment on table morpheme_sense_members is 'The induced sense of a morpheme realized by one word''s occurrence';
comment on column morpheme_sense_members.morpheme_id is 'The morpheme both the part and the sense are of';

alter table morpheme_senses drop constraint "FK_da4d267783929b0f7d95e5e58c8";

insert into morphemes (id, "language", form, kind)
select
    a.id,
    a."language",
    a.form,
    a.kind::text::sempientor.morpheme_kind as kind
from affixes as a
where a.id in (select s.morpheme_id from morpheme_senses as s) on conflict do nothing;

delete from morpheme_senses
where morpheme_senses.morpheme_id not in (select id from morphemes);

alter table morpheme_senses add constraint "FK_da4d267783929b0f7d95e5e58c8" foreign key (
    morpheme_id
) references morphemes (id) on delete cascade on update no action;

alter table word_affixes drop constraint "FK_32c21ba8bb32b7a7b005f50a266";
alter table word_affixes drop constraint "FK_8f2558459b1969be2aeb25a9777";

alter table word_affixes drop constraint "FK_13ca4120d47c1ed58a2f074ca23";

drop index sempientor.word_affixes_stem_word_id;

drop index sempientor.word_affixes_affix_id;

comment on table word_affixes is null;

drop table word_affixes;

comment on table affixes is null;

drop table affixes;

drop type sempientor.affix_kind;
