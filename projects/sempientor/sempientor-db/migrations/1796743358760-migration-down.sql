set local lock_timeout = '10s';

set local statement_timeout = '5min';

alter table morpheme_sense_members drop constraint "FK_84782020baafb948933e38d7e4a";

drop index sempientor.morpheme_sense_members_word_sense_id;

comment on column morpheme_sense_members.word_sense_id is 'The word sense that placed it here, null if unrecorded';

alter table morpheme_sense_members drop column word_sense_id;
