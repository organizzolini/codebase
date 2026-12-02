set lock_timeout = '10s';

set statement_timeout = '5min';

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
