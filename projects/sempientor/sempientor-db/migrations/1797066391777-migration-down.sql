set local lock_timeout = '10s';

set local statement_timeout = '5min';

alter table morpheme_sense_members drop constraint "morpheme_sense_members_affix_word";
alter table morpheme_sense_members drop constraint "morpheme_sense_members_sense";
alter table morpheme_senses drop constraint "morpheme_senses_affix";

alter table morpheme_senses add morpheme_id uuid;
update morpheme_senses set morpheme_id = affix_id;
alter table morpheme_senses add constraint morpheme_senses_morpheme_id_required check (
    morpheme_id is not NULL
) not valid;
alter table morpheme_senses validate constraint "morpheme_senses_morpheme_id_required";
alter table morpheme_senses alter column morpheme_id set not null;
alter table morpheme_senses drop constraint "morpheme_senses_morpheme_id_required";
alter table morpheme_senses drop column affix_id;

alter table morpheme_sense_members add morpheme_id uuid;
alter table morpheme_sense_members add morphemization_part_id uuid;
update morpheme_sense_members set morpheme_id = affix_id;

update morpheme_sense_members m set morphemization_part_id = x.part_id
from (
    select distinct on (l.id)
        l.id as word_affix_id,
        p.id as part_id
    from word_affixes as l
    inner join morphemizations as z on l.word_id = z.word_id
    inner join morphemization_parts as p on z.id = p.morphemization_id and l.affix_id = p.morpheme_id
    order by l.id, p.id
) as x
where x.word_affix_id = m.word_affix_id;

delete from morpheme_sense_members
where morphemization_part_id is NULL;

alter table morpheme_sense_members add constraint morpheme_sense_members_morpheme_id_required check (
    morpheme_id is not NULL
) not valid;
alter table morpheme_sense_members validate constraint "morpheme_sense_members_morpheme_id_required";
alter table morpheme_sense_members alter column morpheme_id set not null;
alter table morpheme_sense_members drop constraint "morpheme_sense_members_morpheme_id_required";
alter table morpheme_sense_members add constraint morpheme_sense_members_morphemization_part_id_required check (
    morphemization_part_id is not NULL
) not valid;
alter table morpheme_sense_members validate constraint "morpheme_sense_members_morphemization_part_id_required";
alter table morpheme_sense_members alter column morphemization_part_id set not null;
alter table morpheme_sense_members drop constraint "morpheme_sense_members_morphemization_part_id_required";

alter table morpheme_sense_members drop column word_affix_id;
alter table morpheme_sense_members drop column affix_id;

drop index sempientor.word_affixes_id_affix;

create unique index morpheme_senses_morpheme_position on morpheme_senses (morpheme_id, "position");
alter table morpheme_senses add unique using index morpheme_senses_morpheme_position;
create unique index morpheme_senses_id_morpheme on morpheme_senses (id, morpheme_id);
create unique index morpheme_sense_members_morphemization_part on morpheme_sense_members (morphemization_part_id);
alter table morpheme_sense_members add unique using index morpheme_sense_members_morphemization_part;
create index morpheme_sense_members_morpheme_id on morpheme_sense_members (morpheme_id);

alter table morpheme_senses add constraint "FK_da4d267783929b0f7d95e5e58c8" foreign key (
    morpheme_id
) references affixes (id) on delete cascade on update no action;
alter table morpheme_sense_members add constraint "FK_15f9f92589ea4f6d2a6b7d82376" foreign key (
    sense_id, morpheme_id
) references morpheme_senses (id, morpheme_id) on delete cascade on update no action;
alter table morpheme_sense_members add constraint "FK_11559e269c2c96221501df6f94f" foreign key (
    morphemization_part_id, morpheme_id
) references morphemization_parts (id, morpheme_id) on delete cascade on update no action;

comment on column morpheme_senses.morpheme_id is 'The affix this is a sense of';
comment on table morpheme_sense_members is 'The induced sense of an affix realized by one word''s occurrence';
comment on column morpheme_sense_members.morpheme_id is 'The affix of the sense, sharing the part''s morpheme id';
comment on column morpheme_sense_members.sense_id is 'The induced sense the occurrence realizes';
comment on column morpheme_sense_members.morphemization_part_id is 'The occurrence of the morpheme in a word';
