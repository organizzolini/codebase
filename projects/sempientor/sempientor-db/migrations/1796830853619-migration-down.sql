set local lock_timeout = '10s';

set local statement_timeout = '5min';

drop index sempientor.candidates_survey_verdicts;

alter table candidates drop column form_verdict;

alter table candidates drop column attestation_verdict;

drop type sempientor.assay_verdict;
