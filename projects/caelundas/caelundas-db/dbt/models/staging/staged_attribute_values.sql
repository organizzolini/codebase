-- Each value as the API names it: body-mars, of the attribute body.
select
    attribute_values.id as value_id,
    replace(attributes.key, '_', '-') as attribute_name,
    replace(attribute_values.key, '_', '-') as value_name
from {{ source("analytical", "attribute_edges") }} as edges
inner join
    {{ source("analytical", "attributes") }} as attributes on edges.source_node = attributes.id
inner join
    {{ source("analytical", "attributes") }} as attribute_values
    on edges.target_node = attribute_values.id
