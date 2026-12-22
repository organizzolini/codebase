set local lock_timeout = '10s';

set local statement_timeout = '5min';

alter table coinages drop constraint "FK_fb17c6a1bd3cc3641e508868930";
drop index sempientor.coinages_survey_last_sense_score;
alter table coinages drop column last_sense_id;
