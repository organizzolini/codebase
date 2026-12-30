set local lock_timeout = '10s';

set local statement_timeout = '5min';

update attributes as renamed set "key" = pair.new_key, "name" = pair.new_name, slug = split_part(pair.new_key, '_', -1)
from (
    values
        ('sign-portion_whole-sign', 'sign-portion_whole', 'Whole'),
        ('simple-aspect_conjunction', 'simple-aspect_conjunct', 'Conjunct'),
        ('simple-aspect_opposition', 'simple-aspect_opposite', 'Opposite'),
        ('lunar-phase_new-moon', 'lunar-phase_new', 'New'),
        ('lunar-phase_full-moon', 'lunar-phase_full', 'Full'),
        ('body-class_lunar-point', 'body-class_lunar', 'Lunar'),
        ('body_cmb-dipole-apex', 'body_cmb-dipole-apex', 'Cmb Dipole Apex')
) as pair (old_key, new_key, new_name)
where renamed."key" = pair.old_key;

update calendar_events set
    "name" = replace("name", 'CMB Dipole Apex', 'Cmb Dipole Apex'),
    note = replace(note, 'CMB Dipole Apex', 'Cmb Dipole Apex')
where strpos("name", 'CMB Dipole Apex') > 0 or strpos(note, 'CMB Dipole Apex') > 0;
