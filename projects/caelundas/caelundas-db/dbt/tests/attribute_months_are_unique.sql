select "month", attribute_id
from {{ ref('attribute_months') }}
group by "month", attribute_id
having count(*) > 1
