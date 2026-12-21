set local lock_timeout = '10s';

set local statement_timeout = '5min';

alter table semantic_gaps drop constraint "FK_001b548e68361f9841a011c1027";
alter table phonotactic_gaps drop constraint "FK_2136ad642f42488f612655d323c";
alter table phonotactic_gaps drop constraint "FK_93e9072d619f72490684bf86e0a";
alter table coinage_reading_parts drop constraint "FK_50350f2e8c131e53a28d906899d";

alter table coinage_reading_parts drop constraint "FK_4d001f1c59e76b86821ee295b24";
alter table coinage_reading_parts drop constraint "FK_8649f4c7b2dbc4b1bf24cafb930";
alter table coinage_readings drop constraint "FK_edfa76b90ea5a4fc6fe1df894c8";
alter table coinage_readings drop constraint "FK_5fba925c4a8a11139033f9f9a2e";

alter table coinage_readings drop constraint "FK_bcfce003f6dc5714520072bae60";
alter table morpheme_sense_members drop constraint "FK_5aba79b69d02a2ba6d7610a4e3b";
alter table morpheme_senses drop constraint "FK_da4d267783929b0f7d95e5e58c8";
alter table word_morphemes drop constraint "FK_05c5989cc41c22f0f44b94ca6cc";

alter table word_morphemes drop constraint "FK_64a5bbe10807733c7f45aad1bba";
alter table morpheme_speech_parts drop constraint "FK_cdc41f50b1f067f6dbc948ae4c6";
alter table morpheme_forms drop constraint "FK_aa5155ec71a25ec3e921a44b929";
drop index sempientor.morpheme_sense_members_word_morpheme_id;

drop index sempientor.morpheme_senses_morpheme_id;
comment on column morpheme_sense_members.word_morpheme_id is 'The word''s morpheme split, null until it is moved';
alter table morpheme_sense_members drop column word_morpheme_id;
comment on column morpheme_senses.selected_parts_of_speech is 'The parts of speech most of its member words have';

alter table morpheme_senses drop column selected_parts_of_speech;
comment on column morpheme_senses.morpheme_id is 'The morpheme this is a sense of, null until the affix is dropped';
alter table morpheme_senses drop column morpheme_id;
comment on table semantic_gaps is null;

drop index sempientor.semantic_gaps_survey_id;
drop table semantic_gaps;
comment on table phonotactic_gaps is null;
drop index sempientor.phonotactic_gaps_word_id;

drop table phonotactic_gaps;
comment on table coinage_reading_parts is null;
drop index sempientor.coinage_reading_parts_sense_id;
drop index sempientor.coinage_reading_parts_morpheme_id;

drop table coinage_reading_parts;
comment on table coinage_readings is null;
drop index sempientor.coinage_readings_survey_score;
drop index sempientor.coinage_readings_word_id;

drop index sempientor.coinage_readings_nearest_word_id;
drop table coinage_readings;
comment on table word_morphemes is null;
drop index sempientor.word_morphemes_morpheme_id;

drop table word_morphemes;
comment on table morpheme_speech_parts is null;
drop table morpheme_speech_parts;
comment on table morpheme_forms is null;

drop index sempientor.morpheme_forms_word_id; drop table morpheme_forms;
