set local lock_timeout = '10s';

set local statement_timeout = '5min';

create index "IDX_c9bb82bf46817f61196947a664" on lexico.authors (era);

create index "IDX_9c72846ba6465ecf5c64889b7d" on lexico.authors (start_year);

create index "IDX_0c3216bb9e5fc49eeac82eadba" on lexico.authors (end_year);

create index "IDX_6c64b3df09e6774438aeca7e0b" on lexico.authors ("name");

create index "IDX_b113252bc909a617be507428f4" on lexico.texts (collection);

create index "IDX_fa96ab69770596a5b785418114" on lexico.texts (end_year);

create index "IDX_1d44ec83bfa5295cf65e838ed4" on lexico.texts (inscription_type);

create index "IDX_9f0177268a4ea307a6c10b49e7" on lexico.texts (line_count);

create index "IDX_c9e6b3e10ab5b5ffedb7c9952d" on lexico.texts (material);

create index "IDX_f0631396c58b440823c119cb98" on lexico.texts (print_year);

create index "IDX_9039f9c2ff6a85fd10615a152e" on lexico.texts (province);

create index "IDX_e7b3b7c7b6ff09bb28cb7df2a1" on lexico.texts (recognised_word_count);

create index "IDX_2a0c27529d76d715b395786a7a" on lexico.texts (start_year);

create index "IDX_4988c2efe1fb00bbb29bf6f8e7" on lexico.texts (word_count);

create index authors_name_trigram_index on lexico.authors using gin (LOWER("name") gin_trgm_ops);

create index authors_full_name_trigram_index on lexico.authors using gin (LOWER(full_name) gin_trgm_ops);

create index texts_title_trigram_index on lexico.texts using gin (LOWER(title) gin_trgm_ops);

create index texts_edition_trigram_index on lexico.texts using gin (LOWER(edition) gin_trgm_ops);

create index texts_editors_trigram_index on lexico.texts using gin (LOWER(editors) gin_trgm_ops);

create index texts_province_trigram_index on lexico.texts using gin (LOWER(province) gin_trgm_ops);

create index texts_find_spot_trigram_index on lexico.texts using gin (LOWER(find_spot) gin_trgm_ops);

create index texts_inscription_type_trigram_index on lexico.texts using gin (
    LOWER(inscription_type) gin_trgm_ops
);

create index texts_material_trigram_index on lexico.texts using gin (LOWER(material) gin_trgm_ops);
