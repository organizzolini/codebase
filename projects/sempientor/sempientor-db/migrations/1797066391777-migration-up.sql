set local lock_timeout = '10s';

set local statement_timeout = '5min';

alter table morpheme_sense_members drop constraint "FK_11559e269c2c96221501df6f94f";
alter table morpheme_sense_members drop constraint "FK_15f9f92589ea4f6d2a6b7d82376";
alter table morpheme_senses drop constraint "FK_da4d267783929b0f7d95e5e58c8";

alter table morpheme_senses add affix_id uuid;
update morpheme_senses set affix_id = morpheme_id;
alter table morpheme_senses add constraint morpheme_senses_affix_id_required check (affix_id is not NULL) not valid;
alter table morpheme_senses validate constraint "morpheme_senses_affix_id_required";
alter table morpheme_senses alter column affix_id set not null;
alter table morpheme_senses drop constraint "morpheme_senses_affix_id_required";
alter table morpheme_senses drop column morpheme_id;

alter table morpheme_sense_members add affix_id uuid;
alter table morpheme_sense_members add word_affix_id uuid;
update morpheme_sense_members set affix_id = morpheme_id;

update morpheme_sense_members m set word_affix_id = l.id
from morphemization_parts as p
inner join morphemizations as z on p.morphemization_id = z.id
inner join word_affixes as l on z.word_id = l.word_id and p.morpheme_id = l.affix_id
where p.id = m.morphemization_part_id;

delete from morpheme_sense_members
where word_affix_id is NULL;
delete from morpheme_sense_members m using morpheme_sense_members d
where d.word_affix_id = m.word_affix_id and d.id < m.id;

alter table morpheme_sense_members add constraint morpheme_sense_members_affix_id_required check (
    affix_id is not NULL
) not valid;
alter table morpheme_sense_members validate constraint "morpheme_sense_members_affix_id_required";
alter table morpheme_sense_members alter column affix_id set not null;
alter table morpheme_sense_members drop constraint "morpheme_sense_members_affix_id_required";
alter table morpheme_sense_members add constraint morpheme_sense_members_word_affix_id_required check (
    word_affix_id is not NULL
) not valid;
alter table morpheme_sense_members validate constraint "morpheme_sense_members_word_affix_id_required";
alter table morpheme_sense_members alter column word_affix_id set not null;
alter table morpheme_sense_members drop constraint "morpheme_sense_members_word_affix_id_required";

alter table morpheme_sense_members drop column morphemization_part_id;
alter table morpheme_sense_members drop column morpheme_id;

create unique index word_affixes_id_affix on word_affixes (id, affix_id);
create unique index morpheme_senses_affix_position on morpheme_senses (affix_id, "position");
alter table morpheme_senses add unique using index morpheme_senses_affix_position;
create unique index morpheme_senses_id_affix on morpheme_senses (id, affix_id);
create unique index morpheme_sense_members_word_affix on morpheme_sense_members (word_affix_id);
alter table morpheme_sense_members add unique using index morpheme_sense_members_word_affix;
create index morpheme_sense_members_affix_id on morpheme_sense_members (affix_id);

alter table morpheme_senses add constraint morpheme_senses_affix foreign key (affix_id) references affixes (
    id
) on delete cascade on update no action;
alter table morpheme_sense_members add constraint morpheme_sense_members_sense foreign key (
    sense_id, affix_id
) references morpheme_senses (id, affix_id) on delete cascade on update no action;
alter table morpheme_sense_members add constraint morpheme_sense_members_affix_word foreign key (
    word_affix_id, affix_id
) references word_affixes (id, affix_id) on delete cascade on update no action;

comment on column morpheme_senses.affix_id is 'The affix this is a sense of';
comment on table morpheme_sense_members is 'The induced sense of an affix realized by one word bearing it';
comment on column morpheme_sense_members.affix_id is 'The affix of the sense, shared with the word affix';
comment on column morpheme_sense_members.sense_id is 'The induced sense the word affix realizes';
comment on column morpheme_sense_members.word_affix_id is 'The word bearing the affix, with its stem';
