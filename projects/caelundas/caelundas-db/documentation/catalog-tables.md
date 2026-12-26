# Catalog tables

The measures catalog. Its `aggregate`, `expression` and `predicate` are no longer read by any statement.

## Measures

The 18 measures the migrations seed. Six of them merged across days and were stored
by the facts (`events`, `perfective-events`, `progressive-events`, `duration`,
`first-start` and `last-start`), but no table stores them since `1798200000000`; the
others are computed from the events. The unit `instant` is a point in
time, the start of an event, and is not an event kind.

| slug                                 | name                                 | unit     | icon                | note                                                                                         |
| ------------------------------------ | ------------------------------------ | -------- | ------------------- | -------------------------------------------------------------------------------------------- |
| clipped-duration                     | Clipped duration                     | duration | layers-2            | The events' lengths inside the period added up, in minutes; overlaps count once per event.   |
| covered-clipped-duration             | Covered clipped duration             | duration | layers              | How long inside the period at least one event is under way, in minutes; overlaps count once. |
| covered-duration                     | Covered duration                     | duration | layers              | How long at least one progressive event is under way, in minutes; overlaps count once.       |
| days-with-events                     | Days with events                     | count    | calendar-days       | The local days an event starts on, each counted once.                                        |
| duration                             | Duration                             | duration | timer               | The lengths of the events added up, in minutes; a perfective event lasts none.               |
| events                               | Events                               | count    | hash                | Events counted, one each.                                                                    |
| first-start                          | First start                          | instant  | arrow-left-to-line  | When the earliest event starts, in epoch milliseconds.                                       |
| last-start                           | Last start                           | instant  | arrow-right-to-line | When the latest event starts, in epoch milliseconds.                                         |
| longest-progressive-duration         | Longest progressive duration         | duration | arrow-up-to-line    | The length of the longest progressive event, in minutes.                                     |
| median-progressive-duration          | Median progressive duration          | duration | scale               | The middle length of the progressive events, in minutes, half shorter and half longer.       |
| perfective-events                    | Perfective events                    | count    | circle-dot          | Events that happen at a moment and last no time.                                             |
| period-length                        | Period length                        | duration | ruler               | The length of the period measured, in minutes.                                               |
| progressive-clipped-duration         | Progressive clipped duration         | duration | layers-2            | The Progressive events' lengths inside the period added up, in minutes.                      |
| progressive-covered-clipped-duration | Progressive covered clipped duration | duration | layers              | How long inside the period at least one Progressive event is under way, in minutes.          |
| progressive-events                   | Progressive events                   | count    | move-horizontal     | Events that last a while and have a start and an end.                                        |
| shortest-progressive-duration        | Shortest progressive duration        | duration | arrow-down-to-line  | The length of the shortest progressive event, in minutes.                                    |
| unique-attributes                    | Unique attributes                    | count    | tags                | The different attributes events carry directly, each counted once.                           |
| unique-names                         | Unique names                         | count    | fingerprint         | The different event names, each counted once.                                                |
