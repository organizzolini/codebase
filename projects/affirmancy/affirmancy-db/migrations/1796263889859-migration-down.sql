set lock_timeout = '10s';

set statement_timeout = '5min';

alter table subjects drop constraint "FK_e99f9a3bce8b07c96010346fee4";

alter table solfeggios drop constraint "FK_260eb41a6debfaaa6ce21e6939f";

alter table sefirahs drop constraint "FK_3d4b03f6f0fc111f2b0be9ae150";

alter table sefirahs drop constraint "FK_14d74c97ab8b52e6c3b4832703f";

alter table sefirahs drop constraint "FK_6429a68cd5e798e97ba51261776";

alter table sefirahs drop constraint "FK_32340e54999266e5a509d71587d";

alter table runes drop constraint "FK_0d41e267b90cbd52f98b7d0558c";

alter table runes drop constraint "FK_c2a42a785f1759698d2cee8bb22";

alter table hebrew_letters drop constraint "FK_a06e634e6001f91f906a9890d6e";

alter table hebrew_letters drop constraint "FK_0c828ccb72d9cc8e2f31ed41bde";

alter table hebrew_letters drop constraint "FK_0491b109b92ff86a895e2d93745";

alter table hebrew_letters drop constraint "FK_9884f1bf7869518c437d3813506";

alter table hebrew_letters drop constraint "FK_c3f55a61780a46044e495fb07cd";

alter table hebrew_letters drop constraint "FK_5fbdcabf617fe1a4851aa36ddc0";

alter table hebrew_letters drop constraint "FK_b938a90d75812fb164825330ab7";

alter table chakras drop constraint "FK_e097bb9151b98d570e3a012d99e";

alter table chakras drop constraint "FK_04bc34be446ff0135121aec92c6";

alter table chakras drop constraint "FK_d4e733a5c754c6beeda948e7649";

alter table chakras drop constraint "FK_5360d38e849253e91d47c00a9b8";

alter table palm_lines drop constraint "FK_321a89ffa27ca7c3788cac6c90b";

alter table hand_regions drop constraint "FK_3668e9f77ae52f74093a385d823";

alter table hand_regions drop constraint "FK_340ed7a4c6df53ef7d4bb713448";

alter table hand_regions drop constraint "FK_c15fec7941b113ad5895b4668ed";

alter table hand_phalanxes drop constraint "FK_ded7577fe9c2b022b48bccd0572";

alter table hand_phalanxes drop constraint "FK_22fa4e97596f6603f4c24727491";

alter table grammatical_voice_examples drop constraint "FK_9e2c8b9397ef68fcd17b7bd9a80";

alter table grammatical_tense_examples drop constraint "FK_4f1bc916ce964ab9792fcf7b2d3";

alter table grammatical_polarity_examples drop constraint "FK_b4d2fe89116c6334e22306b7c96";

alter table grammatical_person_examples drop constraint "FK_947e8d500cc06db5a9e598994ce";

alter table grammatical_number_examples drop constraint "FK_ffee9484b451c15459e643ad4cb";

alter table grammatical_mood_examples drop constraint "FK_83c1b979760d5815c184680c292";

alter table grammatical_form_examples drop constraint "FK_4773c6eaa49ac5e8ba7b5348609";

alter table grammatical_deixis_examples drop constraint "FK_29a9dbf69ca64d5d46b06ec965d";

alter table grammatical_combinations drop constraint "FK_2fe3b5f727c70999d807392996b";

alter table grammatical_combinations drop constraint "FK_e7d6ca3cbc5e97296ea3e861064";

alter table grammatical_combinations drop constraint "FK_df72a93fcdfc745182b95e3358f";

alter table grammatical_combinations drop constraint "FK_b86094938f6837706c01cf98dfc";

alter table grammatical_combinations drop constraint "FK_7e1c2a21305506870b4262f1ffa";

alter table grammatical_combinations drop constraint "FK_1747c125f5d1cbeaf43a5788300";

alter table grammatical_combinations drop constraint "FK_3e4bf95d5cc43252e18249a5d31";

alter table grammatical_combinations drop constraint "FK_c9496429e1df92377172a6c25aa";

alter table grammatical_combinations drop constraint "FK_0ae921ed457ce8341a107e14869";

alter table grammatical_combination_examples drop constraint "FK_135f12b6dd8d89c21a7b1fe689d";

alter table grammatical_aspect_examples drop constraint "FK_010ec5b1b2318bcf1640ccaaf26";

alter table affirmations drop constraint "FK_a08a1792fd8654ee9d0ada57cb5";

alter table affirmations drop constraint "FK_9ac811f83abcc1497b7942061e5";

alter table numbers drop constraint "FK_fe2e603996c3c7df741cb9e6eac";

alter table metals drop constraint "FK_127f3cd2ab3b8e9f04a8eaf501d";

alter table kabbalah_worlds drop constraint "FK_545ca854d8cab41c89a5962606b";

alter table gemstones drop constraint "FK_90020a8c81f8c28683f825b24ad";

alter table gemstones drop constraint "FK_798553243bf8a0da9bdb7288b50";

alter table elements drop constraint "FK_e0c33dcf44c4faa9b6c87cf02d9";

alter table elements drop constraint "FK_ffb5ce3acc1693f529613fa012e";

alter table elements drop constraint "FK_98b8057eab7c17f78302eaaddc5";

alter table elements drop constraint "FK_ef82f596baff0afffc73d348fe5";

alter table elements drop constraint "FK_2ea88eb1c6a0d40407962b683b6";

alter table elements drop constraint "FK_ff52a1f66fa8fdcc3f38739021a";

alter table element_compositions drop constraint "FK_a5991c61dfd1238e837adb1e92c";

alter table element_compositions drop constraint "FK_e4330a32b5be0a9e1d1e042be3f";

alter table element_compositions drop constraint "FK_3ec83a2c11cf19293cec396b863";

alter table element_compositions drop constraint "FK_040be74c13a1814bf2955427d5e";

alter table colors drop constraint "FK_9e78bc8135deddb6e3cdceebc13";

alter table virtues drop constraint "FK_debd92fd5b2af68d01a218cbd7b";

alter table sins drop constraint "FK_f82d3067aff0815b5134e524604";

alter table sins drop constraint "FK_16a81950465011de2aa7171f95e";

alter table angelic_choirs drop constraint "FK_aec693c25b18a95fc2f98bdfc1e";

alter table angelic_choirs drop constraint "FK_0bdfbbd2b5e3bf086cdfc544726";

alter table tarot_cards drop constraint "FK_3fad2f95daf2bcc45f48505dbc4";

alter table tarot_cards drop constraint "FK_5a05d9a64fc4d05801517995148";

alter table tarot_cards drop constraint "FK_00f31040cd906765382319e91ae";

alter table tarot_cards drop constraint "FK_31bd1745d3b6b83e523c024b5f0";

alter table tarot_cards drop constraint "FK_2c96c87809d0fcad391e02f9338";

alter table tarot_cards drop constraint "FK_ae76002c2e16a09b47116bc1ad3";

alter table tarot_cards drop constraint "FK_b2a3b0dd9e38787980e103c7ff5";

alter table tarot_cards drop constraint "FK_7f2520b5595e28cb7468074cf23";

alter table tarot_cards drop constraint "FK_2447dac81e63812c38623bcf0b5";

alter table tarot_cards drop constraint "FK_3a2a38bc7a6b5342f129d6190eb";

alter table tarot_cards drop constraint "FK_62b0bf861471cc4847921cdfd4b";

alter table tarot_cards drop constraint "FK_5c142af7e7810bfb17bf693d5fa";

alter table playing_card_suits drop constraint "FK_ab949c3f0b60d217fa64039b316";

alter table lenormand_cards drop constraint "FK_21f1a80a79a2002260c74cee7a3";

alter table lenormand_cards drop constraint "FK_dad31afbb7c5de82a96b1f410f7";

alter table lenormand_cards drop constraint "FK_d6fac1b97ef8417cb2e32b35117";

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

alter table body_regions drop constraint "FK_cb0fc8fdd214f71cdfc1a01ddda";

alter table body_regions drop constraint "FK_0eefaceb30cabc7eb2ef3cc237c";

alter table weekdays drop constraint "FK_3633a96d5b73771f1caaaab5d71";

alter table weekdays drop constraint "FK_96ffd48fd1e1e32829095be6a56";

alter table polarities drop constraint "FK_aa6800233516fb3fc9731414c4b";

alter table modalities drop constraint "FK_8670f65054018b339e61af6c1a0";

alter table astrology_signs drop constraint "FK_a9ae5a938dda6428080a356caf0";

alter table astrology_signs drop constraint "FK_dfcd96d52b55a698ac95c792554";

alter table astrology_signs drop constraint "FK_947cf8be1ef1274422648360cad";

alter table astrology_signs drop constraint "FK_1c27215be748eb69f5594d29549";

alter table astrology_signs drop constraint "FK_92fad699452df2d74d06728dc08";

alter table astrology_signs drop constraint "FK_1b6cda2145dc1e80eb69414d702";

alter table astrology_signs drop constraint "FK_bb724c22cab826fa8e9110ed145";

alter table astrology_signs drop constraint "FK_bc74a8a1b6bd8081b0e49f309fd";

alter table astrology_planets drop constraint "FK_f3918cf355f1581a05c546b8038";

alter table astrology_planets drop constraint "FK_9e133060c93759c39cd77e9ca3d";

alter table astrology_nodes drop constraint "FK_7835192e2a7fd0d562cd67c14b6";

alter table astrology_houses drop constraint "FK_af8b419f493415442d297d0a6f2";

alter table astrology_asteroids drop constraint "FK_4e3ff5e2c60df24be38b0c8dd04";

alter table astrology_aspects drop constraint "FK_e957d28a52161550ae8d1ecb25a";

alter table astrology_aspects drop constraint "FK_8d0e56092339bb1df11fce3ebc0";

comment on table subjects is null;

drop index affirmancy."IDX_4d2d9d6792bc8fe0bf8d9f84aa";

drop index affirmancy."IDX_bdb61ee585f683e3e6e57ef00b";

drop table subjects;

comment on table subject_categories is null;

drop table subject_categories;

comment on table solfeggios is null;

drop table solfeggios;

comment on table sefirahs is null;

drop table sefirahs;

comment on table runes is null;

drop table runes;

comment on table rune_aetts is null;

drop table rune_aetts;

comment on table hebrew_letters is null;

drop table hebrew_letters;

comment on table hebrew_letter_classes is null;

drop table hebrew_letter_classes;

comment on table chakras is null;

drop table chakras;

comment on table palm_lines is null;

drop table palm_lines;

comment on table hand_regions is null;

drop table hand_regions;

comment on table hand_phalanxes is null;

drop table hand_phalanxes;

comment on table hand_fingers is null;

drop table hand_fingers;

comment on table grammatical_voices is null;

drop table grammatical_voices;

comment on table grammatical_voice_examples is null;

drop index affirmancy."IDX_874b2a98730de1891fd563ae67";

drop table grammatical_voice_examples;

comment on table grammatical_tenses is null;

drop table grammatical_tenses;

comment on table grammatical_tense_examples is null;

drop index affirmancy."IDX_a46e8839e30e65b2b273399b1f";

drop table grammatical_tense_examples;

comment on table grammatical_polarities is null;

drop table grammatical_polarities;

comment on table grammatical_polarity_examples is null;

drop index affirmancy."IDX_fde0e0ad9befcae91ab49d77c8";

drop table grammatical_polarity_examples;

comment on table grammatical_persons is null;

drop table grammatical_persons;

comment on table grammatical_person_examples is null;

drop index affirmancy."IDX_74bc75e41ad9a5fe773027f162";

drop table grammatical_person_examples;

comment on table grammatical_numbers is null;

drop table grammatical_numbers;

comment on table grammatical_number_examples is null;

drop index affirmancy."IDX_40a98778c182319ed55394ebc8";

drop table grammatical_number_examples;

comment on table grammatical_moods is null;

drop table grammatical_moods;

comment on table grammatical_mood_examples is null;

drop index affirmancy."IDX_5667c3e3ee18ee00401532d3f7";

drop table grammatical_mood_examples;

comment on table grammatical_forms is null;

drop table grammatical_forms;

comment on table grammatical_form_examples is null;

drop index affirmancy."IDX_109ca95ef4454a109898a2a023";

drop table grammatical_form_examples;

comment on table grammatical_deixis is null;

drop table grammatical_deixis;

comment on table grammatical_deixis_examples is null;

drop index affirmancy."IDX_a8a19eda6d33d039cddc876ae9";

drop table grammatical_deixis_examples;

comment on table grammatical_combinations is null;

drop table grammatical_combinations;

comment on table grammatical_combination_examples is null;

drop index affirmancy."IDX_6d3c2b104861777f7e0bec0ae9";

drop table grammatical_combination_examples;

comment on table grammatical_aspects is null;

drop table grammatical_aspects;

comment on table grammatical_aspect_examples is null;

drop index affirmancy."IDX_63c3f19cb6c2cebd3437e1f6a3";

drop table grammatical_aspect_examples;

comment on table affirmations is null;

drop index affirmancy."IDX_a08a1792fd8654ee9d0ada57cb";

drop table affirmations;

comment on table time_of_days is null;

drop table time_of_days;

comment on table seasons is null;

drop table seasons;

comment on table numbers is null;

drop table numbers;

comment on table metals is null;

drop table metals;

comment on table kabbalah_worlds is null;

drop table kabbalah_worlds;

comment on table gemstones is null;

drop table gemstones;

comment on table elements is null;

drop table elements;

comment on table element_operators is null;

drop table element_operators;

comment on table element_compositions is null;

drop table element_compositions;

comment on table directions is null;

drop table directions;

comment on table colors is null;

drop table colors;

comment on table virtues is null;

drop table virtues;

comment on table sins is null;

drop table sins;

comment on table choir_spheres is null;

drop table choir_spheres;

comment on table angelic_choirs is null;

drop table angelic_choirs;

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

comment on table body_regions is null;

drop table body_regions;

comment on table weekdays is null;

drop table weekdays;

comment on table polarities is null;

drop table polarities;

comment on table modalities is null;

drop table modalities;

comment on table astrology_signs is null;

drop table astrology_signs;

comment on table astrology_planets is null;

drop table astrology_planets;

comment on table astrology_nodes is null;

drop table astrology_nodes;

comment on table astrology_houses is null;

drop table astrology_houses;

comment on table astrology_asteroids is null;

drop table astrology_asteroids;

comment on table astrology_aspects is null;

drop table astrology_aspects;

comment on table aspect_classes is null;

drop table aspect_classes;
