set local lock_timeout = '10s';

set local statement_timeout = '5min';

create index semantic_gaps_survey_id on semantic_gaps (survey_id);

alter table semantic_gaps drop column form;
