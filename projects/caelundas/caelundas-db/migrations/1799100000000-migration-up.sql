set local lock_timeout = '10s';

set local statement_timeout = '5min';

update attributes as renamed set "key" = pair.new_key, "name" = pair.new_name, slug = split_part(pair.new_key, '_', -1)
from (
    values
        ('sign-portion_whole', 'sign-portion_whole-sign', 'Whole Sign'),
        ('simple-aspect_conjunct', 'simple-aspect_conjunction', 'Conjunction'),
        ('simple-aspect_opposite', 'simple-aspect_opposition', 'Opposition'),
        ('lunar-phase_new', 'lunar-phase_new-moon', 'New Moon'),
        ('lunar-phase_full', 'lunar-phase_full-moon', 'Full Moon'),
        ('body-class_lunar', 'body-class_lunar-point', 'Lunar Point'),
        ('body_cmb-dipole-apex', 'body_cmb-dipole-apex', 'CMB Dipole Apex')
) as pair (old_key, new_key, new_name)
where renamed."key" = pair.old_key;

update calendar_events set
    "name" = replace("name", 'Cmb Dipole Apex', 'CMB Dipole Apex'),
    note = replace(note, 'Cmb Dipole Apex', 'CMB Dipole Apex')
where strpos("name", 'Cmb Dipole Apex') > 0 or strpos(note, 'Cmb Dipole Apex') > 0;
