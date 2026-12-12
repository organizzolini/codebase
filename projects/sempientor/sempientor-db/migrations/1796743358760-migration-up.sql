set local lock_timeout = '10s';

set local statement_timeout = '5min';

alter table morpheme_sense_members add word_sense_id uuid;

comment on column morpheme_sense_members.word_sense_id is 'The word sense that placed it here, null if unrecorded';

create index morpheme_sense_members_word_sense_id on morpheme_sense_members (word_sense_id);

alter table morpheme_sense_members add constraint "FK_84782020baafb948933e38d7e4a" foreign key (
    word_sense_id
) references senses (id) on delete set null on update no action;
