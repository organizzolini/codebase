set local lock_timeout = '10s';

set local statement_timeout = '5min';

drop trigger mark_analytical_change on lexico.texts;

drop trigger mark_analytical_change on lexico.authors;

alter procedure lexico_analytical.ingest_analytical_data(text, text[], boolean, boolean) reset jit;

drop view lexico_analytical.texts_source;

drop view lexico_analytical.works_source;

drop view lexico_analytical.authors_source;

drop function lexico_analytical.title_sort_key(text);

drop function lexico_analytical.slug_title(text);

drop function lexico_analytical.kebab_slugs(text, text[], text[]);

drop table lexico_analytical.texts;

drop table lexico_analytical.works;

drop table lexico_analytical.authors;
