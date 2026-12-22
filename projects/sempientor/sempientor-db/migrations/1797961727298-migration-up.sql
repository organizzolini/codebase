set local lock_timeout = '10s';

set local statement_timeout = '6h';

alter table coinages add last_sense_id uuid;
comment on column coinages.last_sense_id is 'The sense of the last affix with one, the list it ranks in';

update coinages as c set last_sense_id = p.sense_id
from coinage_parts as p
where p.coinage_id = c.id and p.sense_id is not NULL;

create index coinages_survey_last_sense_score on coinages (
    survey_id, last_sense_id, score, id
) where meaning_verdict is NULL;
create index coinages_survey_last_sense_judged on coinages (survey_id, last_sense_id) where meaning_verdict is not NULL;
alter table coinages add constraint "FK_fb17c6a1bd3cc3641e508868930" foreign key (
    last_sense_id
) references morpheme_senses (id) on delete set null on update no action;
