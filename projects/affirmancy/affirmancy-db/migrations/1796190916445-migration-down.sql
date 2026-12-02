set lock_timeout = '10s';

set statement_timeout = '5min';

alter table tarot_cards drop constraint "FK_3fad2f95daf2bcc45f48505dbc4";

alter table tarot_cards drop constraint "FK_5a05d9a64fc4d05801517995148";

alter table tarot_cards drop constraint "FK_5c5f665acd77c68bf8e2b28ffbe";

alter table tarot_cards drop constraint "FK_31bd1745d3b6b83e523c024b5f0";

alter table tarot_cards drop constraint "FK_2c96c87809d0fcad391e02f9338";

alter table tarot_cards drop constraint "FK_ae76002c2e16a09b47116bc1ad3";

alter table tarot_cards drop constraint "FK_b2a3b0dd9e38787980e103c7ff5";

alter table tarot_cards drop constraint "FK_7f2520b5595e28cb7468074cf23";

alter table tarot_cards drop constraint "FK_3a2a38bc7a6b5342f129d6190eb";

alter table tarot_cards drop constraint "FK_2447dac81e63812c38623bcf0b5";

alter table tarot_cards drop constraint "FK_62b0bf861471cc4847921cdfd4b";

alter table tarot_cards drop constraint "FK_5c142af7e7810bfb17bf693d5fa";

alter table playing_card_suits drop constraint "FK_ab949c3f0b60d217fa64039b316";

alter table lenormand_cards drop constraint "FK_21f1a80a79a2002260c74cee7a3";

alter table lenormand_cards drop constraint "FK_dad31afbb7c5de82a96b1f410f7";

alter table lenormand_cards drop constraint "FK_9cc88ebd458ace38d90daca2013";

alter table lenormand_cards drop constraint "FK_9b585f35fb2049795faa6178479";

alter table lenormand_cards drop constraint "FK_1a8a73ec7d2350f6ec4f7a11f40";

alter table lenormand_cards drop constraint "FK_90d05670f4326472190ba5e9516";

alter table lenormand_cards drop constraint "FK_19484a5392a6ed02f690dd94dff";

alter table lenormand_cards drop constraint "FK_b2c293687c2c4ead50804930a2f";

alter table lenormand_cards drop constraint "FK_f60e72d323273101c697ef7b1cf";

alter table lenormand_cards drop constraint "FK_9bb0e82415a97dc39d633b63ef6";

alter table lenormand_cards drop constraint "FK_314e9ce879ea0b9f9061644ff42";

alter table lenormand_cards drop constraint "FK_175ae156d92d5cd422b011a3d79";

alter table decans drop constraint "FK_20b8cf5fff318be244258bdb252";

alter table decans drop constraint "FK_76da89ef84ff656616020bff67d";

alter table card_suits drop constraint "FK_520554e35d4b3e1ca8d00be592b";

alter table card_ranks drop constraint "FK_bbb9792f140f5e58b7788ab568a";

comment on table tarot_cards is null;

drop table tarot_cards;

comment on table playing_card_suits is null;

drop table playing_card_suits;

comment on table lenormand_cards is null;

drop table lenormand_cards;

comment on table decans is null;

drop table decans;

comment on table card_suits is null;

drop table card_suits;

comment on table card_ranks is null;

drop table card_ranks;

comment on table card_decks is null;

drop table card_decks;
