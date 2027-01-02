set local lock_timeout = '10s';

set local statement_timeout = '5min';

update enumerrans.number_tags as link set tag_id = entered.id
from (
    values
        (10, 'magnitude-10-99', 'magnitude-1-9'),
        (100, 'magnitude-100-999', 'magnitude-10-99'),
        (1000, 'magnitude-1000-9999', 'magnitude-100-999'),
        (10000, 'magnitude-10000-99999', 'magnitude-1000-9999'),
        (100000, 'magnitude-100000-999999', 'magnitude-10000-99999'),
        (1000000, 'magnitude-1000000-9999999', 'magnitude-100000-999999')
) as moved ("value", "left", entered)
inner join enumerrans.tags as previous on moved."left" = previous.slug
inner join enumerrans.tags as entered on moved.entered = entered.slug
where link."value" = moved."value" and link.tag_id = previous.id;

delete from enumerrans.tags
where slug = 'magnitude-1000000-9999999';

update enumerrans.tags as tag set slug = renamed.slug, "name" = renamed."name", note = renamed.note
from (
    values
        ('magnitude-1-9', 'magnitude-1-10', '1–10', 'A number from 1 to 10.'),
        ('magnitude-10-99', 'magnitude-11-100', '11–100', 'A number from 11 to 100.'),
        ('magnitude-100-999', 'magnitude-101-1000', '101–1,000', 'A number from 101 to 1,000.'),
        ('magnitude-1000-9999', 'magnitude-1001-10000', '1,001–10,000', 'A number from 1,001 to 10,000.'),
        ('magnitude-10000-99999', 'magnitude-10001-100000', '10,001–100,000', 'A number from 10,001 to 100,000.'),
        (
            'magnitude-100000-999999',
            'magnitude-100001-1000000',
            '100,001–1,000,000',
            'A number from 100,001 to 1,000,000.'
        )
) as renamed (retired, slug, "name", note)
where tag.slug = renamed.retired;

alter table enumerrans_analytical.numbers drop column magnitude_1_9;

alter table enumerrans_analytical.numbers drop column magnitude_10_99;

alter table enumerrans_analytical.numbers drop column magnitude_100_999;

alter table enumerrans_analytical.numbers drop column magnitude_1000_9999;

alter table enumerrans_analytical.numbers drop column magnitude_10000_99999;

alter table enumerrans_analytical.numbers drop column magnitude_100000_999999;

alter table enumerrans_analytical.numbers drop column magnitude_1000000_9999999;
