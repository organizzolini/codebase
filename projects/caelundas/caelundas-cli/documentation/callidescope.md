<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/caelundas/caelundas-cli`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 1309 |
| Files | 248 |
| Calls traced | 1731 |
| Call stacks | 80 |
| Deepest stack | 16 |
| Stacks through recursion | 1 |
| Unfollowable calls | 40 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 16 |
| `maximumCallableBreadth` | 8 |

### Call stacks (depth)

**1. `DetectEventsCommand.run`** — depth ≥ 16 · decorated-method

```text
🚀 DetectEventsCommand.run(): Promise<void> [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/detect-events.command.ts:106]
   ↳ Runs the calendar pipeline: stores the perfective events a day at a time as each is detected, then the progressive…
  └─> DetectEventsCommand.storeByDay(…): Promise<DetectedCalendarEvent[]> [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/detect-events.command.ts:74]
     ↳ Stores each day's perfective events as detected, returning them all.
    └─> PerfectiveService.detectByDay(input: Input, options?: PerfectiveOptions): Generator<DetectedCalendarEvent[]> [projects/caelundas/caelundas-cli/src/modules/perfective/perfective.service.ts:216]
       ↳ Detects the perfective events one local day at a time, so a caller can store each day's events before the next day is…
      └─> PerfectiveService.detectDayEvents(…): { events: DetectedCalendarEvent[]; previousAspectBodies: AspectBodies[]; } [projects/caelundas/caelundas-cli/src/modules/perfective/perfective.service.ts:70]
         ↳ Sweeps one day minute-by-minute, aggregating perfective events and rolling aspect state forward.
        └─> PerfectiveService.detectMinuteEvents(…): { aspectBodies: AspectBodies[]; events: DetectedCalendarEvent[]; } [projects/caelundas/caelundas-cli/src/modules/perfective/perfective.service.ts:116]
           ↳ Detects all minute-level event families and returns both events and updated aspect-body state.
          └─> AspectsService.detect(…): { aspectBodies: AspectBodies[]; events: DetectedCalendarEvent[]; } [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/aspects.service.ts:221]
             ↳ Detects all aspect events at a minute: simple aspects first, then composites (triple through stellium) from the updated…
            └─> CompositeAspectsService.detect(args: CompositeAspectDetectorArguments): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/composite-aspects.service.ts:77]
               ↳ Runs composite-aspect detectors against current and previous aspect-body snapshots, kept to the compound bodies.
              └─> PolygramAspectsService.detect(args: CompositeAspectDetectorArguments): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/polygram-aspects/polygram-aspects.service.ts:73]
                 ↳ The stars that formed or dissolved between two snapshots of the aspects.
                └─> PolygramAspectsService.flatMap(…)(this: undefined, polygram: Polygram): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/polygram-aspects/polygram-aspects.service.ts:74]
                  └─> CompoundShapesService.detect(…): ShapeBoundary<Name>[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/compound-shapes/compound-shapes.service.ts:150]
                     ↳ The shapes that formed or dissolved at `minute`, from the edges of the minute before and the minute itself.
                    └─> CompoundShapesService.flatMap(…)(…): { name: Name; phase: "forming" | "perfective" | "dissolving"; timestamp: Moment; focalBody?: "jupiter" | "mars" | "mercury" | "moon" | "neptune" | "pluto" | "saturn" | ... 83 more ... | "supergalactic center"; bodies: ("jupiter" | ... 89 more ... | "supergalactic center")[]; }[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/compound-shapes/compound-shapes.service.ts:164]
                      └─> CompoundShapesService.placementsOf(shape: CompoundShape<string>, adjacency: Adjacency): Body[][] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/compound-shapes/compound-shapes.service.ts:103]
                         ↳ Every placement of `shape` in a prebuilt adjacency, once per body set.
                        └─> CompoundShapesService.placeNextPosition(…): void [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/compound-shapes/compound-shapes.service.ts:113]
                           ↳ Places the next position in every way the edges allow, recording each full placement.
                          └─> CompoundShapesService.placementKey(shape: CompoundShape<string>, assigned: readonly Body[]): string [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/compound-shapes/compound-shapes.service.ts:94]
                             ↳ One key per body set and focal body, so a symmetric shape is found once.
                            └─> AspectGraphService.canonicalBodyOrder(patternBodies: readonly Body[]): Body[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/aspect-graph/aspect-graph.service.ts:38]
                               ↳ Returns the bodies in the order `bodies` declares them, so a pattern found from edges in any order is titled the same…
                              └─> AspectGraphService.toSorted(…)(…): number [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/aspect-graph/aspect-graph.service.ts:40]
```

**2. `ProgressiveService.anonymous`** — depth ≥ 16 · orphan-root

```text
🚀 ProgressiveService.anonymous(): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/progressive.service.ts:180]
  └─> AspectsService.detectProgressive(events: DetectedCalendarEvent[], window?: SweepWindow): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/aspects.service.ts:258]
     ↳ Pairs forming and dissolving events into spans; given the sweep window, first completes the aspects it cuts off.
    └─> AspectsService.completeCompounds(…): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/aspects.service.ts:76]
       ↳ The compound boundaries the window cut off.
      └─> AspectEdgesService.findJoins(…): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspect-edges/aspect-edges.service.ts:414]
         ↳ The conjunctions by which another body joins a stellium between the window and a boundary replayed outside it, which…
        └─> AspectEdgesService.flatMap(…)(…): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspect-edges/aspect-edges.service.ts:441]
          └─> AspectEdgesService.completeGroup(group: AspectGroup, window: SweepWindow): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspect-edges/aspect-edges.service.ts:151]
             ↳ The boundary events one pair's aspect lacks, at the window start and end.
            └─> AspectEdgesService.flatMap(…)(…): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspect-edges/aspect-edges.service.ts:166]
              └─> AspectEdgesService.findEdge(…): AspectEdge | undefined [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspect-edges/aspect-edges.service.ts:181]
                 ↳ The edge of a pair's orb, searching from a window edge; the range's first or last minute when clipped.
                └─> AspectEdgesService.getOrbMarginAt(group: AspectBodies, minute: Moment): number [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspect-edges/aspect-edges.service.ts:291]
                   ↳ Degrees a pair can still close on its orb's edge at one minute.
                  └─> AspectEdgesService.longitude(body: Body): number [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspect-edges/aspect-edges.service.ts:293]
                    └─> EphemerisService.getCoordinatesAt(body: Body, minute: Moment): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:235]
                       ↳ A body's ecliptic coordinates at one minute.
                      └─> EphemerisCoordinateService.getCoordinatesAt(body: Body, minute: Moment): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:311]
                         ↳ A body's ecliptic coordinates at one minute, remembered, since the searches of one body's many pairs and zones probe…
                        └─> EphemerisCoordinateService.computeCoordinates(body: Body, minute: Moment): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:95]
                           ↳ A body's or point's ecliptic coordinates at one minute.
                          └─> EphemerisTimeService.dateToJulianDays(date: Moment): JulianDays [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-time/ephemeris-time.service.ts:82]
                             ↳ Converts a UTC moment to Julian Day ephemeris and universal time numbers.
                            └─> EphemerisTimeService.remember(…)(): JulianDays [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-time/ephemeris-time.service.ts:83]
                              └─> EphemerisTimeService.computeJulianDays(date: Moment): JulianDays [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-time/ephemeris-time.service.ts:34]
                                 ↳ Works out a UTC moment's Julian days; throws when utc_to_jd fails.
```

**3. `ProgressiveService.anonymous`** — depth ≥ 15 · orphan-root

```text
🚀 ProgressiveService.anonymous(): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/progressive.service.ts:195]
  └─> IngressesService.detectProgressive(events: DetectedCalendarEvent[], window?: SweepWindow): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/ingresses.service.ts:144]
     ↳ Pairs consecutive ingresses per body into sign stays; given the sweep window, also its edge stays and its decan and…
    └─> IngressStaysService.detect(events: DetectedCalendarEvent[], window: SweepWindow): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/modules/ingress-stays/ingress-stays.service.ts:177]
       ↳ Every ingress body's stays in each decan and half of a sign across a window, edges at their true minute.
      └─> IngressStaysService.flatMap(…)(…): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/modules/ingress-stays/ingress-stays.service.ts:181]
        └─> IngressStaysService.flatMap(…)(…): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/modules/ingress-stays/ingress-stays.service.ts:182]
          └─> IngressStaysService.getStays(…): ZoneStay[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/modules/ingress-stays/ingress-stays.service.ts:134]
             ↳ A body's stays in each slice, from the one underway at the window start to the one outlasting its end.
            └─> SignTransitsService.getZoneEntry(…): { index: number; start: Moment; } [projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/modules/sign-transits/sign-transits.service.ts:132]
               ↳ The zone a sweep's first stay was in, and the minute it began; the range's first minute when it ends first.
              └─> SignTransitsService.getZoneAt(body: Body, minute: Moment, size: number): number [projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/modules/sign-transits/sign-transits.service.ts:124]
                 ↳ The zone, a slice of `size` degrees counted from 0° Aries, a body is in at one minute.
                └─> SignTransitsService.getLongitudeAt(body: Body, minute: Moment): number [projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/modules/sign-transits/sign-transits.service.ts:116]
                   ↳ The ecliptic longitude of a body at one minute, sampled directly from the ephemeris.
                  └─> EphemerisService.getCoordinatesAt(body: Body, minute: Moment): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:235]
                     ↳ A body's ecliptic coordinates at one minute.
                    └─> EphemerisCoordinateService.getCoordinatesAt(body: Body, minute: Moment): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:311]
                       ↳ A body's ecliptic coordinates at one minute, remembered, since the searches of one body's many pairs and zones probe…
                      └─> EphemerisCoordinateService.computeCoordinates(body: Body, minute: Moment): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:95]
                         ↳ A body's or point's ecliptic coordinates at one minute.
                        └─> EphemerisTimeService.dateToJulianDays(date: Moment): JulianDays [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-time/ephemeris-time.service.ts:82]
                           ↳ Converts a UTC moment to Julian Day ephemeris and universal time numbers.
                          └─> EphemerisTimeService.remember(…)(): JulianDays [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-time/ephemeris-time.service.ts:83]
                            └─> EphemerisTimeService.computeJulianDays(date: Moment): JulianDays [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-time/ephemeris-time.service.ts:34]
                               ↳ Works out a UTC moment's Julian days; throws when utc_to_jd fails.
```

<details>
<summary>77 more call stacks</summary>

**4. `ProgressiveService.anonymous`** — depth ≥ 13 · orphan-root

```text
🚀 ProgressiveService.anonymous(): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/progressive.service.ts:184]
  └─> RetrogradesService.detectProgressive(events: DetectedCalendarEvent[], window?: SweepWindow): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/retrogrades/retrogrades.service.ts:475]
     ↳ Pairs a planet's stations into retrograde and direct periods; with the sweep window, edge stations complete the cut-off…
    └─> RetrogradesService.flatMap(…)(…): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/retrogrades/retrogrades.service.ts:481]
      └─> RetrogradesService.getEdgeStations(body: RetrogradeBody, window: SweepWindow): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/retrogrades/retrogrades.service.ts:142]
         ↳ The stations just outside a window: the one beginning its first stay, the one ending its last.
        └─> RetrogradesService.findStation(…): { kind: OrbitalDirection; minute: Moment; } | undefined [projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/retrogrades/retrogrades.service.ts:81]
           ↳ The station ending the stay a planet is in at `from`: probed daily, then scanned; the range's limit where it ends first.
          └─> RetrogradesService.isRetrogradeAt(body: RetrogradeBody, minute: Moment): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/retrogrades/retrogrades.service.ts:364]
             ↳ Whether a planet moves backward at a minute: its longitude falls over the next minute.
            └─> EphemerisService.getCoordinateEphemerisByBody(…): Partial<Record<"jupiter" | "mars" | "mercury" | "moon" | "neptune" | "pluto" | "saturn" | "sun" | "uranus" | "venus" | "astraea" | "ceres" | "chiron" | "eris" | "gonggong" | "haumea" | "hebe" | ... 73 more ... | "supergalactic center", CoordinateEphemeris>> [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:194]
               ↳ Computes minute-by-minute ecliptic coordinates for all requested bodies.
              └─> EphemerisCoordinateService.computeBodyMinutes(args: { body: Body; end: Moment; start: Moment; }): CoordinateEphemeris [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:246]
                 ↳ A body's ecliptic coordinates at every minute, each computed once, when it is first read.
                └─> EphemerisCoordinateService.once(…)(): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:259]
                  └─> EphemerisCoordinateService.computeCoordinates(body: Body, minute: Moment): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:95]
                     ↳ A body's or point's ecliptic coordinates at one minute.
                    └─> EphemerisTimeService.dateToJulianDays(date: Moment): JulianDays [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-time/ephemeris-time.service.ts:82]
                       ↳ Converts a UTC moment to Julian Day ephemeris and universal time numbers.
                      └─> EphemerisTimeService.remember(…)(): JulianDays [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-time/ephemeris-time.service.ts:83]
                        └─> EphemerisTimeService.computeJulianDays(date: Moment): JulianDays [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-time/ephemeris-time.service.ts:34]
                           ↳ Works out a UTC moment's Julian days; throws when utc_to_jd fails.
```

**5. `MetricExpressionsCommand.run`** — depth ≥ 11 · decorated-method

```text
🚀 MetricExpressionsCommand.run(…): Promise<void> [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/metric-expressions/metric-expressions.command.ts:64]
   ↳ Writes or checks the marker block of the Markdown file.
  └─> MetricExpressionsService.sync({ check, outputMarkdown }: MetricExpressionsSync): Promise<void> [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/metric-expressions/metric-expressions.service.ts:420]
     ↳ Writes the marker block from the database; with `check`, only fails when it differs.
    └─> MetricExpressionsService.spliceMetricExpressionsMarkdown(content: string | undefined, trees: readonly MetricExpressionTree[]): string [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/metric-expressions/metric-expressions.service.ts:391]
       ↳ Splices the block into `content` between its anchors, or after its prose.
      └─> MetricExpressionsService.renderMetricExpressionsBlock(trees: readonly MetricExpressionTree[]): string [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/metric-expressions/metric-expressions.service.ts:356]
         ↳ The generated block of the Markdown file: a table of the metrics and their infix expressions, each linking to its…
        └─> MetricExpressionsService.flatMap(…)(this: undefined, unit: string): string[] [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/metric-expressions/metric-expressions.service.ts:374]
          └─> MetricExpressionsService.renderFlowchart(trees: readonly MetricExpressionTree[]): string[] [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/metric-expressions/metric-expressions.service.ts:228]
             ↳ The metrics as one flowchart: a subgraph each, top to bottom inside, laid out in rows.
            └─> MetricExpressionsService.entriesOfMetric(…): MetricExpressionEntry[] [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/metric-expressions/metric-expressions.service.ts:93]
               ↳ A metric's nodes: its root, then its expression, or only its measure when that is all it reads.
              └─> MetricExpressionsService.entriesOf(…): void (cycle) [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/metric-expressions/metric-expressions.service.ts:64]
                 ↳ Adds the node, then its operands, numbering them when their order matters.
                └─> MetricExpressionsService.forEach(…)(child: MetricExpressionNode, index: number): void (cycle) [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/metric-expressions/metric-expressions.service.ts:79]
                  └─> MetricExpressionsService.labelOf(node: MetricExpressionNode): string [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/metric-expressions/metric-expressions.service.ts:119]
                     ↳ A node's text, with no HTML: `"` becomes `'` and angle brackets go.
                    └─> MetricExpressionsService.plainText(text: string): string [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/metric-expressions/metric-expressions.service.ts:202]
                       ↳ The text with `"` as `'` and angle brackets removed.
```

**6. `AspectEdgesService.measure`** — depth ≥ 10 · orphan-root

```text
🚀 AspectEdgesService.measure(minute: Moment): number [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspect-edges/aspect-edges.service.ts:247]
  └─> AspectEdgesService.map(…)(…): number [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspect-edges/aspect-edges.service.ts:249]
    └─> AspectEdgesService.getOrbMarginAt(group: AspectBodies, minute: Moment): number [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspect-edges/aspect-edges.service.ts:291]
       ↳ Degrees a pair can still close on its orb's edge at one minute.
      └─> AspectEdgesService.longitude(body: Body): number [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspect-edges/aspect-edges.service.ts:293]
        └─> EphemerisService.getCoordinatesAt(body: Body, minute: Moment): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:235]
           ↳ A body's ecliptic coordinates at one minute.
          └─> EphemerisCoordinateService.getCoordinatesAt(body: Body, minute: Moment): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:311]
             ↳ A body's ecliptic coordinates at one minute, remembered, since the searches of one body's many pairs and zones probe…
            └─> EphemerisCoordinateService.computeCoordinates(body: Body, minute: Moment): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:95]
               ↳ A body's or point's ecliptic coordinates at one minute.
              └─> EphemerisTimeService.dateToJulianDays(date: Moment): JulianDays [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-time/ephemeris-time.service.ts:82]
                 ↳ Converts a UTC moment to Julian Day ephemeris and universal time numbers.
                └─> EphemerisTimeService.remember(…)(): JulianDays [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-time/ephemeris-time.service.ts:83]
                  └─> EphemerisTimeService.computeJulianDays(date: Moment): JulianDays [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-time/ephemeris-time.service.ts:34]
                     ↳ Works out a UTC moment's Julian days; throws when utc_to_jd fails.
```

**7. `DetectEventsCommand.store`** — depth ≥ 10 · orphan-root

```text
🚀 DetectEventsCommand.store(events: DetectedCalendarEvent[]): Promise<void> [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/detect-events.command.ts:119]
  └─> CalendarEventsService.upsert(…): Promise<void> [projects/caelundas/caelundas-cli/src/modules/calendar-events/calendar-events.service.ts:280]
     ↳ Writes one observer's events in a single transaction, then rebuilds the read attribute trees, once it commits, unless…
    └─> CalendarEventsService.transaction(…)(manager: EntityManager): Promise<void> [projects/caelundas/caelundas-cli/src/modules/calendar-events/calendar-events.service.ts:307]
      └─> AttributesService.resolve(…): Promise<Map<string, string>> [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/attributes/attributes.service.ts:201]
         ↳ Maps each path to its last node's id, saving missing nodes in the caller's transaction.
        └─> GraphRepository.findConnectedComponents(options?: GraphFindOptions<Node>): Promise<GraphSubgraph<Node>[]> [projects/common/persistence/src/modules/graph-repository/graph-repository.entities.ts:425]
           ↳ The parts of the graph no edge joins, whichever way edges run: every node once, in two queries.
          └─> GraphRepository.findStored(options: GraphFindOptions<Node>): Promise<GraphSubgraph<Node>> [projects/common/persistence/src/modules/graph-repository/graph-repository.entities.ts:187]
             ↳ Every node, and every edge joining two of them.
            └─> GraphRepository.describeEdges(): GraphEdges [projects/common/persistence/src/modules/graph-repository/graph-repository.entities.ts:92]
               ↳ The edges walked: their repository, and the quoted names a walk needs.
              └─> GraphRepository.nameOf(property: string): string [projects/common/persistence/src/modules/graph-repository/graph-repository.entities.ts:103]
                └─> GraphRepository.quote(path: string): string [projects/common/persistence/src/modules/graph-repository/graph-repository.entities.ts:300]
                   ↳ Quotes a dotted path the way the connection's driver does.
                  └─> GraphRepository.map(…)(part: string): string [projects/common/persistence/src/modules/graph-repository/graph-repository.entities.ts:303]
```

**8. `PhasesEdgesService.detectAt`** — depth ≥ 10 · orphan-root

```text
🚀 PhasesEdgesService.detectAt(minute: moment.Moment): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/phases-edges/phases-edges.service.ts:249]
  └─> PhasesEdgesService.detectAt(…): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/phases-edges/phases-edges.service.ts:63]
     ↳ Detects the phase events a planet has at a minute, from the ephemeris a sweep would have read around it.
    └─> PhasesService.getMartianPhaseEvents(args: MartianPhaseEventArguments): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/phases/phases.service.ts:72]
       ↳ Produces Martian phase events for one minute using precomputed phase parameters.
      └─> MartianPhaseService.getMartianPhaseEvents(args: MartianPhaseEventArguments): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/phases/modules/martian-phase/martian-phase.service.ts:114]
         ↳ Produces Martian phase events for one minute using precomputed phase parameters.
        └─> MartianPhaseService.detectMartianPhases(parameters: PhaseParameters, minute: Moment): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/phases/modules/martian-phase/martian-phase.service.ts:48]
           ↳ Detects martian phases.
          └─> PhaseCalculationService.isMorningRise(args: RiseSetLongitudeArguments): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/phases/modules/phase-calculation/phase-calculation.service.ts:354]
             ↳ Determines whether planet rises in morning.
            └─> PhaseCalculationService.isMorning(args: CurrentLongitudeArguments): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/phases/modules/phase-calculation/phase-calculation.service.ts:347]
               ↳ Determines whether planet is in morning position (western).
              └─> PhaseCalculationService.isWestern(args: CurrentLongitudeArguments): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/phases/modules/phase-calculation/phase-calculation.service.ts:436]
                 ↳ Determines whether planet is west of sun, by the wrapped signed elongation.
                └─> PhaseCalculationService.getSignedElongation(args: CurrentLongitudeArguments): number [projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/phases/modules/phase-calculation/phase-calculation.service.ts:82]
                   ↳ Signed elongation of the planet from the Sun in (−180°, 180°]: positive east, negative west, wrapped across 0° Aries.
                  └─> MathService.normalizeDegrees(degrees: number): number [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/math/math.service.ts:206]
                     ↳ Normalizes an angle in degrees to [0, 360).
```

**9. `TwilightsEdgesService.stateAt`** — depth ≥ 10 · orphan-root

```text
🚀 TwilightsEdgesService.stateAt(minute: Moment): number [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/twilights-edges/twilights-edges.service.ts:89]
  └─> TwilightsEdgesService.getTwilightBand(input: Input, minute: Moment): number [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/twilights-edges/twilights-edges.service.ts:66]
     ↳ Which band of the twilights the Sun is in at a minute: below astronomical twilight, in it, in nautical twilight, or…
    └─> TwilightsEdgesService.getSunHorizon(input: Input, minute: Moment, margin: number): AzimuthElevationEphemeris [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/twilights-edges/twilights-edges.service.ts:45]
       ↳ The Sun's horizon positions at the observer, a minute either side.
      └─> EphemerisService.getAzimuthElevationEphemerisByBody(…): Partial<Record<"jupiter" | "mars" | "mercury" | "moon" | "neptune" | "pluto" | "saturn" | "sun" | "uranus" | "venus" | "astraea" | "ceres" | "chiron" | "eris" | "gonggong" | "haumea" | "hebe" | ... 73 more ... | "supergalactic center", AzimuthElevationEphemeris>> [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:150]
         ↳ Computes minute-by-minute horizontal coordinates (azimuth, apparent elevation) for the requested bodies at the…
        └─> EphemerisHorizonService.computeAzimuthElevationForBody(…): AzimuthElevationEphemeris [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-horizon/ephemeris-horizon.service.ts:43]
           ↳ Minute-by-minute azimuth and apparent elevation for a body at the observer's location; azimuth runs clockwise from…
          └─> EphemerisHorizonService.computeAzimuthElevationForMinute(…): HorizonPosition [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-horizon/ephemeris-horizon.service.ts:70]
             ↳ Horizontal coordinates for a body at one moment, with parallax applied; Swiss Ephemeris measures azimuth from South, so…
            └─> EphemerisCoordinateService.getTopocentricBodyCoordinates(…): { distance: number; latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:332]
               ↳ Apparent ecliptic position from sea level rather than Earth's center; `set_topo` is global state, so it is set on every…
              └─> EphemerisCoordinateService.computeBodyCoordinates(…): { distance: number; distanceSpeed: number; latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:69]
                 ↳ Computes body ecliptic coordinates (longitude, latitude, distance) with the given flags.
                └─> EphemerisConstantsService.assertSwissEphemerisResult(result: { error: string; flag: number; }, subject: SwissEphemerisSubject): void [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-constants/ephemeris-constants.service.ts:67]
                   ↳ Throws unless a `calc` or `pheno_ut` result came from the Swiss Ephemeris files; a built-in fallback throws…
                  └─> EphemerisUnavailableError.constructor(…): EphemerisUnavailableError [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.constants.ts:213]
```

**10. `SimpleAspectsService.detect`** — depth ≥ 9 · orphan-root

```text
🚀 SimpleAspectsService.detect(pair: BodyPairMinute): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/simple-aspects/simple-aspects.service.ts:98]
  └─> SimpleAspectsService.detectForPair(pair: BodyPairMinute): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/simple-aspects/simple-aspects.service.ts:48]
     ↳ The events one pair has at a minute, at most one from each family.
    └─> SimpleAspectsService.flatMap(…)(…): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/simple-aspects/simple-aspects.service.ts:63]
      └─> AspectsUtilitiesService.findAspectPhase(…): { aspect: Aspect; phase: AspectPhase; } | null [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/aspects-utilities.service.ts:250]
         ↳ The first of the aspects a pair is forming, perfecting or dissolving, read across three minutes; conjunctions and…
        └─> AspectsUtilitiesService.getAspectPhase(…): "forming" | "perfective" | "dissolving" | null [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/aspects-utilities.service.ts:151]
           ↳ Resolves whether the aspect is entering, exacting, or leaving orb at the current minute.
          └─> AspectsUtilitiesService.isPerfective(…): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/aspects-utilities.service.ts:191]
             ↳ Checks whether the aspect becomes exact between the previous and current minute.
            └─> AspectsUtilitiesService.isSignedOffsetSignChange(args: { aspectAngle: number; longitudes: LongitudesWindow; }): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/aspects-utilities.service.ts:223]
               ↳ Detects perfection when the signed offset from the aspect angle changes sign; the orb gate keeps the ±180° wrap out.
              └─> AspectsUtilitiesService.getSignedOffset(…): number [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/aspects-utilities.service.ts:177]
                 ↳ Signed offset of body 1 from body 2 relative to an aspect angle, wrapped to [−180°, 180°).
                └─> MathService.normalizeDegrees(degrees: number): number [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/math/math.service.ts:206]
                   ↳ Normalizes an angle in degrees to [0, 360).
```

**11. `AspectEdgesService.measure`** — depth ≥ 9 · orphan-root

```text
🚀 AspectEdgesService.measure(minute: Moment): number [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspect-edges/aspect-edges.service.ts:203]
  └─> AspectEdgesService.getOrbMarginAt(group: AspectBodies, minute: Moment): number [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspect-edges/aspect-edges.service.ts:291]
     ↳ Degrees a pair can still close on its orb's edge at one minute.
    └─> AspectEdgesService.longitude(body: Body): number [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspect-edges/aspect-edges.service.ts:293]
      └─> EphemerisService.getCoordinatesAt(body: Body, minute: Moment): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:235]
         ↳ A body's ecliptic coordinates at one minute.
        └─> EphemerisCoordinateService.getCoordinatesAt(body: Body, minute: Moment): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:311]
           ↳ A body's ecliptic coordinates at one minute, remembered, since the searches of one body's many pairs and zones probe…
          └─> EphemerisCoordinateService.computeCoordinates(body: Body, minute: Moment): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:95]
             ↳ A body's or point's ecliptic coordinates at one minute.
            └─> EphemerisTimeService.dateToJulianDays(date: Moment): JulianDays [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-time/ephemeris-time.service.ts:82]
               ↳ Converts a UTC moment to Julian Day ephemeris and universal time numbers.
              └─> EphemerisTimeService.remember(…)(): JulianDays [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-time/ephemeris-time.service.ts:83]
                └─> EphemerisTimeService.computeJulianDays(date: Moment): JulianDays [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-time/ephemeris-time.service.ts:34]
                   ↳ Works out a UTC moment's Julian days; throws when utc_to_jd fails.
```

**12. `RetrogradesService.isInside`** — depth ≥ 9 · orphan-root

```text
🚀 RetrogradesService.isInside(minute: moment.Moment): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/retrogrades/retrogrades.service.ts:96]
  └─> RetrogradesService.isRetrogradeAt(body: RetrogradeBody, minute: Moment): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/retrogrades/retrogrades.service.ts:364]
     ↳ Whether a planet moves backward at a minute: its longitude falls over the next minute.
    └─> EphemerisService.getCoordinateEphemerisByBody(…): Partial<Record<"jupiter" | "mars" | "mercury" | "moon" | "neptune" | "pluto" | "saturn" | "sun" | "uranus" | "venus" | "astraea" | "ceres" | "chiron" | "eris" | "gonggong" | "haumea" | "hebe" | ... 73 more ... | "supergalactic center", CoordinateEphemeris>> [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:194]
       ↳ Computes minute-by-minute ecliptic coordinates for all requested bodies.
      └─> EphemerisCoordinateService.computeBodyMinutes(args: { body: Body; end: Moment; start: Moment; }): CoordinateEphemeris [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:246]
         ↳ A body's ecliptic coordinates at every minute, each computed once, when it is first read.
        └─> EphemerisCoordinateService.once(…)(): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:259]
          └─> EphemerisCoordinateService.computeCoordinates(body: Body, minute: Moment): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:95]
             ↳ A body's or point's ecliptic coordinates at one minute.
            └─> EphemerisTimeService.dateToJulianDays(date: Moment): JulianDays [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-time/ephemeris-time.service.ts:82]
               ↳ Converts a UTC moment to Julian Day ephemeris and universal time numbers.
              └─> EphemerisTimeService.remember(…)(): JulianDays [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-time/ephemeris-time.service.ts:83]
                └─> EphemerisTimeService.computeJulianDays(date: Moment): JulianDays [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-time/ephemeris-time.service.ts:34]
                   ↳ Works out a UTC moment's Julian days; throws when utc_to_jd fails.
```

**13. `AnnualSolarCycleEdgesService.detectAt`** — depth ≥ 9 · orphan-root

```text
🚀 AnnualSolarCycleEdgesService.detectAt(minute: Moment): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/annual-solar-cycle-edges/annual-solar-cycle-edges.service.ts:123]
  └─> AnnualSolarCycleEdgesService.detectPointAt(minute: Moment): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/annual-solar-cycle-edges/annual-solar-cycle-edges.service.ts:59]
     ↳ Detects the point of the year reached at a minute.
    └─> EphemerisService.getCoordinateEphemerisByBody(…): Partial<Record<"jupiter" | "mars" | "mercury" | "moon" | "neptune" | "pluto" | "saturn" | "sun" | "uranus" | "venus" | "astraea" | "ceres" | "chiron" | "eris" | "gonggong" | "haumea" | "hebe" | ... 73 more ... | "supergalactic center", CoordinateEphemeris>> [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:194]
       ↳ Computes minute-by-minute ecliptic coordinates for all requested bodies.
      └─> EphemerisCoordinateService.computeBodyMinutes(args: { body: Body; end: Moment; start: Moment; }): CoordinateEphemeris [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:246]
         ↳ A body's ecliptic coordinates at every minute, each computed once, when it is first read.
        └─> EphemerisCoordinateService.once(…)(): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:259]
          └─> EphemerisCoordinateService.computeCoordinates(body: Body, minute: Moment): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:95]
             ↳ A body's or point's ecliptic coordinates at one minute.
            └─> EphemerisTimeService.dateToJulianDays(date: Moment): JulianDays [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-time/ephemeris-time.service.ts:82]
               ↳ Converts a UTC moment to Julian Day ephemeris and universal time numbers.
              └─> EphemerisTimeService.remember(…)(): JulianDays [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-time/ephemeris-time.service.ts:83]
                └─> EphemerisTimeService.computeJulianDays(date: Moment): JulianDays [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-time/ephemeris-time.service.ts:34]
                   ↳ Works out a UTC moment's Julian days; throws when utc_to_jd fails.
```

**14. `AnnualSolarCycleEdgesService.stateAt`** — depth ≥ 9 · orphan-root

```text
🚀 AnnualSolarCycleEdgesService.stateAt(minute: Moment): number [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/annual-solar-cycle-edges/annual-solar-cycle-edges.service.ts:124]
  └─> AnnualSolarCycleEdgesService.getSunLongitude(minute: Moment): number [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/annual-solar-cycle-edges/annual-solar-cycle-edges.service.ts:88]
     ↳ The Sun's ecliptic longitude at a minute.
    └─> EphemerisService.getCoordinateEphemerisByBody(…): Partial<Record<"jupiter" | "mars" | "mercury" | "moon" | "neptune" | "pluto" | "saturn" | "sun" | "uranus" | "venus" | "astraea" | "ceres" | "chiron" | "eris" | "gonggong" | "haumea" | "hebe" | ... 73 more ... | "supergalactic center", CoordinateEphemeris>> [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:194]
       ↳ Computes minute-by-minute ecliptic coordinates for all requested bodies.
      └─> EphemerisCoordinateService.computeBodyMinutes(args: { body: Body; end: Moment; start: Moment; }): CoordinateEphemeris [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:246]
         ↳ A body's ecliptic coordinates at every minute, each computed once, when it is first read.
        └─> EphemerisCoordinateService.once(…)(): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:259]
          └─> EphemerisCoordinateService.computeCoordinates(body: Body, minute: Moment): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:95]
             ↳ A body's or point's ecliptic coordinates at one minute.
            └─> EphemerisTimeService.dateToJulianDays(date: Moment): JulianDays [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-time/ephemeris-time.service.ts:82]
               ↳ Converts a UTC moment to Julian Day ephemeris and universal time numbers.
              └─> EphemerisTimeService.remember(…)(): JulianDays [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-time/ephemeris-time.service.ts:83]
                └─> EphemerisTimeService.computeJulianDays(date: Moment): JulianDays [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-time/ephemeris-time.service.ts:34]
                   ↳ Works out a UTC moment's Julian days; throws when utc_to_jd fails.
```

**15. `DailyCyclesEdgesService.detectAt`** — depth ≥ 9 · orphan-root

```text
🚀 DailyCyclesEdgesService.detectAt(minute: Moment): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/daily-cycles-edges/daily-cycles-edges.service.ts:71]
  └─> DailyCyclesEdgesService.getMoonHorizon(input: Input, minute: Moment): AzimuthElevationEphemeris [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/daily-cycles-edges/daily-cycles-edges.service.ts:47]
     ↳ The Moon's horizon positions at the observer, a minute either side.
    └─> EphemerisService.getAzimuthElevationEphemerisByBody(…): Partial<Record<"jupiter" | "mars" | "mercury" | "moon" | "neptune" | "pluto" | "saturn" | "sun" | "uranus" | "venus" | "astraea" | "ceres" | "chiron" | "eris" | "gonggong" | "haumea" | "hebe" | ... 73 more ... | "supergalactic center", AzimuthElevationEphemeris>> [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:150]
       ↳ Computes minute-by-minute horizontal coordinates (azimuth, apparent elevation) for the requested bodies at the…
      └─> EphemerisHorizonService.computeAzimuthElevationForBody(…): AzimuthElevationEphemeris [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-horizon/ephemeris-horizon.service.ts:43]
         ↳ Minute-by-minute azimuth and apparent elevation for a body at the observer's location; azimuth runs clockwise from…
        └─> EphemerisHorizonService.computeAzimuthElevationForMinute(…): HorizonPosition [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-horizon/ephemeris-horizon.service.ts:70]
           ↳ Horizontal coordinates for a body at one moment, with parallax applied; Swiss Ephemeris measures azimuth from South, so…
          └─> EphemerisCoordinateService.getTopocentricBodyCoordinates(…): { distance: number; latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:332]
             ↳ Apparent ecliptic position from sea level rather than Earth's center; `set_topo` is global state, so it is set on every…
            └─> EphemerisCoordinateService.computeBodyCoordinates(…): { distance: number; distanceSpeed: number; latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:69]
               ↳ Computes body ecliptic coordinates (longitude, latitude, distance) with the given flags.
              └─> EphemerisConstantsService.assertSwissEphemerisResult(result: { error: string; flag: number; }, subject: SwissEphemerisSubject): void [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-constants/ephemeris-constants.service.ts:67]
                 ↳ Throws unless a `calc` or `pheno_ut` result came from the Swiss Ephemeris files; a built-in fallback throws…
                └─> EphemerisUnavailableError.constructor(…): EphemerisUnavailableError [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.constants.ts:213]
```

**16. `DailyCyclesEdgesService.stateAt`** — depth ≥ 9 · orphan-root

```text
🚀 DailyCyclesEdgesService.stateAt(minute: Moment): boolean [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/daily-cycles-edges/daily-cycles-edges.service.ts:78]
  └─> DailyCyclesEdgesService.getMoonHorizon(input: Input, minute: Moment): AzimuthElevationEphemeris [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/daily-cycles-edges/daily-cycles-edges.service.ts:47]
     ↳ The Moon's horizon positions at the observer, a minute either side.
    └─> EphemerisService.getAzimuthElevationEphemerisByBody(…): Partial<Record<"jupiter" | "mars" | "mercury" | "moon" | "neptune" | "pluto" | "saturn" | "sun" | "uranus" | "venus" | "astraea" | "ceres" | "chiron" | "eris" | "gonggong" | "haumea" | "hebe" | ... 73 more ... | "supergalactic center", AzimuthElevationEphemeris>> [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:150]
       ↳ Computes minute-by-minute horizontal coordinates (azimuth, apparent elevation) for the requested bodies at the…
      └─> EphemerisHorizonService.computeAzimuthElevationForBody(…): AzimuthElevationEphemeris [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-horizon/ephemeris-horizon.service.ts:43]
         ↳ Minute-by-minute azimuth and apparent elevation for a body at the observer's location; azimuth runs clockwise from…
        └─> EphemerisHorizonService.computeAzimuthElevationForMinute(…): HorizonPosition [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-horizon/ephemeris-horizon.service.ts:70]
           ↳ Horizontal coordinates for a body at one moment, with parallax applied; Swiss Ephemeris measures azimuth from South, so…
          └─> EphemerisCoordinateService.getTopocentricBodyCoordinates(…): { distance: number; latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:332]
             ↳ Apparent ecliptic position from sea level rather than Earth's center; `set_topo` is global state, so it is set on every…
            └─> EphemerisCoordinateService.computeBodyCoordinates(…): { distance: number; distanceSpeed: number; latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:69]
               ↳ Computes body ecliptic coordinates (longitude, latitude, distance) with the given flags.
              └─> EphemerisConstantsService.assertSwissEphemerisResult(result: { error: string; flag: number; }, subject: SwissEphemerisSubject): void [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-constants/ephemeris-constants.service.ts:67]
                 ↳ Throws unless a `calc` or `pheno_ut` result came from the Swiss Ephemeris files; a built-in fallback throws…
                └─> EphemerisUnavailableError.constructor(…): EphemerisUnavailableError [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.constants.ts:213]
```

**17. `DeclinationAspectsEdgesService.measure`** — depth ≥ 9 · orphan-root

```text
🚀 DeclinationAspectsEdgesService.measure(minute: Moment): number [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/declination-aspects-edges/declination-aspects-edges.service.ts:94]
  └─> DeclinationAspectsEdgesService.getDeclinationsAt(minute: Moment, bodies: readonly Body[]): Map<Body, number> [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/declination-aspects-edges/declination-aspects-edges.service.ts:112]
     ↳ The bodies' declinations at one minute.
    └─> DeclinationAspectsEdgesService.map(…)(…): ["jupiter" | "mars" | "mercury" | "moon" | "neptune" | "pluto" | "saturn" | "sun" | "uranus" | "venus" | "astraea" | "ceres" | "chiron" | "eris" | "gonggong" | "haumea" | "hebe" | ... 73 more ... | "supergalactic center", { ...; }] [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/declination-aspects-edges/declination-aspects-edges.service.ts:121]
      └─> EphemerisService.getCoordinatesAt(body: Body, minute: Moment): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:235]
         ↳ A body's ecliptic coordinates at one minute.
        └─> EphemerisCoordinateService.getCoordinatesAt(body: Body, minute: Moment): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:311]
           ↳ A body's ecliptic coordinates at one minute, remembered, since the searches of one body's many pairs and zones probe…
          └─> EphemerisCoordinateService.computeCoordinates(body: Body, minute: Moment): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:95]
             ↳ A body's or point's ecliptic coordinates at one minute.
            └─> EphemerisTimeService.dateToJulianDays(date: Moment): JulianDays [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-time/ephemeris-time.service.ts:82]
               ↳ Converts a UTC moment to Julian Day ephemeris and universal time numbers.
              └─> EphemerisTimeService.remember(…)(): JulianDays [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-time/ephemeris-time.service.ts:83]
                └─> EphemerisTimeService.computeJulianDays(date: Moment): JulianDays [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-time/ephemeris-time.service.ts:34]
                   ↳ Works out a UTC moment's Julian days; throws when utc_to_jd fails.
```

**18. `MonthlyLunarCycleEdgesService.detectAt`** — depth ≥ 9 · orphan-root

```text
🚀 MonthlyLunarCycleEdgesService.detectAt(minute: Moment): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/monthly-lunar-cycle-edges/monthly-lunar-cycle-edges.service.ts:127]
  └─> MonthlyLunarCycleEdgesService.detectPhaseAt(minute: Moment): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/monthly-lunar-cycle-edges/monthly-lunar-cycle-edges.service.ts:59]
     ↳ Detects the phase beginning at a minute, from the elongation around it.
    └─> EphemerisService.getCoordinateEphemerisByBody(…): Partial<Record<"jupiter" | "mars" | "mercury" | "moon" | "neptune" | "pluto" | "saturn" | "sun" | "uranus" | "venus" | "astraea" | "ceres" | "chiron" | "eris" | "gonggong" | "haumea" | "hebe" | ... 73 more ... | "supergalactic center", CoordinateEphemeris>> [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:194]
       ↳ Computes minute-by-minute ecliptic coordinates for all requested bodies.
      └─> EphemerisCoordinateService.computeBodyMinutes(args: { body: Body; end: Moment; start: Moment; }): CoordinateEphemeris [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:246]
         ↳ A body's ecliptic coordinates at every minute, each computed once, when it is first read.
        └─> EphemerisCoordinateService.once(…)(): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:259]
          └─> EphemerisCoordinateService.computeCoordinates(body: Body, minute: Moment): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:95]
             ↳ A body's or point's ecliptic coordinates at one minute.
            └─> EphemerisTimeService.dateToJulianDays(date: Moment): JulianDays [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-time/ephemeris-time.service.ts:82]
               ↳ Converts a UTC moment to Julian Day ephemeris and universal time numbers.
              └─> EphemerisTimeService.remember(…)(): JulianDays [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-time/ephemeris-time.service.ts:83]
                └─> EphemerisTimeService.computeJulianDays(date: Moment): JulianDays [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-time/ephemeris-time.service.ts:34]
                   ↳ Works out a UTC moment's Julian days; throws when utc_to_jd fails.
```

**19. `MonthlyLunarCycleEdgesService.stateAt`** — depth ≥ 9 · orphan-root

```text
🚀 MonthlyLunarCycleEdgesService.stateAt(minute: Moment): number [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/monthly-lunar-cycle-edges/monthly-lunar-cycle-edges.service.ts:128]
  └─> MonthlyLunarCycleEdgesService.getElongation(minute: Moment): number [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/monthly-lunar-cycle-edges/monthly-lunar-cycle-edges.service.ts:84]
     ↳ The Moon's elongation from the Sun at a minute, in [0, 360): its apparent ecliptic longitude minus the Sun's.
    └─> EphemerisService.getCoordinateEphemerisByBody(…): Partial<Record<"jupiter" | "mars" | "mercury" | "moon" | "neptune" | "pluto" | "saturn" | "sun" | "uranus" | "venus" | "astraea" | "ceres" | "chiron" | "eris" | "gonggong" | "haumea" | "hebe" | ... 73 more ... | "supergalactic center", CoordinateEphemeris>> [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:194]
       ↳ Computes minute-by-minute ecliptic coordinates for all requested bodies.
      └─> EphemerisCoordinateService.computeBodyMinutes(args: { body: Body; end: Moment; start: Moment; }): CoordinateEphemeris [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:246]
         ↳ A body's ecliptic coordinates at every minute, each computed once, when it is first read.
        └─> EphemerisCoordinateService.once(…)(): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:259]
          └─> EphemerisCoordinateService.computeCoordinates(body: Body, minute: Moment): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:95]
             ↳ A body's or point's ecliptic coordinates at one minute.
            └─> EphemerisTimeService.dateToJulianDays(date: Moment): JulianDays [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-time/ephemeris-time.service.ts:82]
               ↳ Converts a UTC moment to Julian Day ephemeris and universal time numbers.
              └─> EphemerisTimeService.remember(…)(): JulianDays [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-time/ephemeris-time.service.ts:83]
                └─> EphemerisTimeService.computeJulianDays(date: Moment): JulianDays [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-time/ephemeris-time.service.ts:34]
                   ↳ Works out a UTC moment's Julian days; throws when utc_to_jd fails.
```

**20. `PhasesEdgesService.isInside`** — depth ≥ 9 · orphan-root

```text
🚀 PhasesEdgesService.isInside(minute: moment.Moment): boolean [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/phases-edges/phases-edges.service.ts:130]
  └─> PhasesEdgesService.getVisibility(planet: Body, minute: Moment): number [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/phases-edges/phases-edges.service.ts:215]
     ↳ Whether a planet is out of the Sun's glare at a minute: 0 within 6° of it, 1 east (evening), 2 west (morning).
    └─> EphemerisService.getCoordinateEphemerisByBody(…): Partial<Record<"jupiter" | "mars" | "mercury" | "moon" | "neptune" | "pluto" | "saturn" | "sun" | "uranus" | "venus" | "astraea" | "ceres" | "chiron" | "eris" | "gonggong" | "haumea" | "hebe" | ... 73 more ... | "supergalactic center", CoordinateEphemeris>> [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:194]
       ↳ Computes minute-by-minute ecliptic coordinates for all requested bodies.
      └─> EphemerisCoordinateService.computeBodyMinutes(args: { body: Body; end: Moment; start: Moment; }): CoordinateEphemeris [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:246]
         ↳ A body's ecliptic coordinates at every minute, each computed once, when it is first read.
        └─> EphemerisCoordinateService.once(…)(): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:259]
          └─> EphemerisCoordinateService.computeCoordinates(body: Body, minute: Moment): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:95]
             ↳ A body's or point's ecliptic coordinates at one minute.
            └─> EphemerisTimeService.dateToJulianDays(date: Moment): JulianDays [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-time/ephemeris-time.service.ts:82]
               ↳ Converts a UTC moment to Julian Day ephemeris and universal time numbers.
              └─> EphemerisTimeService.remember(…)(): JulianDays [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-time/ephemeris-time.service.ts:83]
                └─> EphemerisTimeService.computeJulianDays(date: Moment): JulianDays [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-time/ephemeris-time.service.ts:34]
                   ↳ Works out a UTC moment's Julian days; throws when utc_to_jd fails.
```

**21. `PhasesEdgesService.stateAt`** — depth ≥ 9 · orphan-root

```text
🚀 PhasesEdgesService.stateAt(minute: moment.Moment): number [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/phases-edges/phases-edges.service.ts:254]
  └─> PhasesEdgesService.getVisibility(planet: Body, minute: Moment): number [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/phases-edges/phases-edges.service.ts:215]
     ↳ Whether a planet is out of the Sun's glare at a minute: 0 within 6° of it, 1 east (evening), 2 west (morning).
    └─> EphemerisService.getCoordinateEphemerisByBody(…): Partial<Record<"jupiter" | "mars" | "mercury" | "moon" | "neptune" | "pluto" | "saturn" | "sun" | "uranus" | "venus" | "astraea" | "ceres" | "chiron" | "eris" | "gonggong" | "haumea" | "hebe" | ... 73 more ... | "supergalactic center", CoordinateEphemeris>> [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:194]
       ↳ Computes minute-by-minute ecliptic coordinates for all requested bodies.
      └─> EphemerisCoordinateService.computeBodyMinutes(args: { body: Body; end: Moment; start: Moment; }): CoordinateEphemeris [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:246]
         ↳ A body's ecliptic coordinates at every minute, each computed once, when it is first read.
        └─> EphemerisCoordinateService.once(…)(): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:259]
          └─> EphemerisCoordinateService.computeCoordinates(body: Body, minute: Moment): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:95]
             ↳ A body's or point's ecliptic coordinates at one minute.
            └─> EphemerisTimeService.dateToJulianDays(date: Moment): JulianDays [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-time/ephemeris-time.service.ts:82]
               ↳ Converts a UTC moment to Julian Day ephemeris and universal time numbers.
              └─> EphemerisTimeService.remember(…)(): JulianDays [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-time/ephemeris-time.service.ts:83]
                └─> EphemerisTimeService.computeJulianDays(date: Moment): JulianDays [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-time/ephemeris-time.service.ts:34]
                   ↳ Works out a UTC moment's Julian days; throws when utc_to_jd fails.
```

**22. `TwilightsEdgesService.detectAt`** — depth ≥ 9 · orphan-root

```text
🚀 TwilightsEdgesService.detectAt(minute: Moment): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/twilights-edges/twilights-edges.service.ts:84]
  └─> TwilightsEdgesService.getSunHorizon(input: Input, minute: Moment, margin: number): AzimuthElevationEphemeris [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/twilights-edges/twilights-edges.service.ts:45]
     ↳ The Sun's horizon positions at the observer, a minute either side.
    └─> EphemerisService.getAzimuthElevationEphemerisByBody(…): Partial<Record<"jupiter" | "mars" | "mercury" | "moon" | "neptune" | "pluto" | "saturn" | "sun" | "uranus" | "venus" | "astraea" | "ceres" | "chiron" | "eris" | "gonggong" | "haumea" | "hebe" | ... 73 more ... | "supergalactic center", AzimuthElevationEphemeris>> [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:150]
       ↳ Computes minute-by-minute horizontal coordinates (azimuth, apparent elevation) for the requested bodies at the…
      └─> EphemerisHorizonService.computeAzimuthElevationForBody(…): AzimuthElevationEphemeris [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-horizon/ephemeris-horizon.service.ts:43]
         ↳ Minute-by-minute azimuth and apparent elevation for a body at the observer's location; azimuth runs clockwise from…
        └─> EphemerisHorizonService.computeAzimuthElevationForMinute(…): HorizonPosition [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-horizon/ephemeris-horizon.service.ts:70]
           ↳ Horizontal coordinates for a body at one moment, with parallax applied; Swiss Ephemeris measures azimuth from South, so…
          └─> EphemerisCoordinateService.getTopocentricBodyCoordinates(…): { distance: number; latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:332]
             ↳ Apparent ecliptic position from sea level rather than Earth's center; `set_topo` is global state, so it is set on every…
            └─> EphemerisCoordinateService.computeBodyCoordinates(…): { distance: number; distanceSpeed: number; latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:69]
               ↳ Computes body ecliptic coordinates (longitude, latitude, distance) with the given flags.
              └─> EphemerisConstantsService.assertSwissEphemerisResult(result: { error: string; flag: number; }, subject: SwissEphemerisSubject): void [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-constants/ephemeris-constants.service.ts:67]
                 ↳ Throws unless a `calc` or `pheno_ut` result came from the Swiss Ephemeris files; a built-in fallback throws…
                └─> EphemerisUnavailableError.constructor(…): EphemerisUnavailableError [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.constants.ts:213]
```

**23. `SkyfieldCommand.run`** — depth 8 · decorated-method

```text
🚀 SkyfieldCommand.run(_passedParameters: string[], options?: SkyfieldCommandOptions): Promise<void> [projects/caelundas/caelundas-cli/src/modules/skyfield/skyfield.command.ts:83]
   ↳ Ingests the four files, downloading each one no option names.
  └─> SkyfieldService.ingest(files: SkyfieldFiles): Promise<SkyfieldRows> [projects/caelundas/caelundas-cli/src/modules/skyfield/skyfield.service.ts:98]
     ↳ Reads the four files, builds the rows and replaces the tables' rows with them, returning what was written.
    └─> SkyfieldRowsService.buildSkyfieldRows(sources: SkyfieldSources): SkyfieldRows [projects/caelundas/caelundas-cli/src/modules/skyfield/modules/skyfield-rows/skyfield-rows.service.ts:204]
       ↳ Builds the skyfield's rows from the four files: stars as bright as the eye sees, plus any fainter one a figure joins.
      └─> SkyfieldRowsService.traceConstellationEdges(text: string, index: StarIndex): ReadonlyMap<string, ConstellationEdgeRow[]> [projects/caelundas/caelundas-cli/src/modules/skyfield/modules/skyfield-rows/skyfield-rows.service.ts:372]
         ↳ Reads figures as segments between catalog stars by Hipparcos number, grouped by constellation, dropping ends with no…
        └─> SkyfieldRowsService.map(…)(vertex: [number, number]): CatalogStar | undefined [projects/caelundas/caelundas-cli/src/modules/skyfield/modules/skyfield-rows/skyfield-rows.service.ts:383]
          └─> SkyfieldRowsService.findStar(index: StarIndex, vertex: readonly [number, number]): CatalogStar | undefined [projects/caelundas/caelundas-cli/src/modules/skyfield/modules/skyfield-rows/skyfield-rows.service.ts:241]
             ↳ The catalog star a vertex of a figure lies on, within the tolerance, or nothing.
            └─> SkyfieldRowsService.map(…)(star: CatalogStar): { separation: number; star: CatalogStar; } [projects/caelundas/caelundas-cli/src/modules/skyfield/modules/skyfield-rows/skyfield-rows.service.ts:250]
              └─> SkyfieldRowsService.measureSeparation(star: CatalogStar, [longitude, latitude]: readonly [number, number]): number [projects/caelundas/caelundas-cli/src/modules/skyfield/modules/skyfield-rows/skyfield-rows.service.ts:69]
                 ↳ The degrees between a star and a vertex, along the sky, close enough for the small separations matching compares.
```

**24. `SignTransitsService.measure`** — depth ≥ 8 · orphan-root

```text
🚀 SignTransitsService.measure(minute: Moment): number [projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/modules/sign-transits/sign-transits.service.ts:72]
  └─> SignTransitsService.getLongitudeAt(body: Body, minute: Moment): number [projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/modules/sign-transits/sign-transits.service.ts:116]
     ↳ The ecliptic longitude of a body at one minute, sampled directly from the ephemeris.
    └─> EphemerisService.getCoordinatesAt(body: Body, minute: Moment): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:235]
       ↳ A body's ecliptic coordinates at one minute.
      └─> EphemerisCoordinateService.getCoordinatesAt(body: Body, minute: Moment): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:311]
         ↳ A body's ecliptic coordinates at one minute, remembered, since the searches of one body's many pairs and zones probe…
        └─> EphemerisCoordinateService.computeCoordinates(body: Body, minute: Moment): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:95]
           ↳ A body's or point's ecliptic coordinates at one minute.
          └─> EphemerisTimeService.dateToJulianDays(date: Moment): JulianDays [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-time/ephemeris-time.service.ts:82]
             ↳ Converts a UTC moment to Julian Day ephemeris and universal time numbers.
            └─> EphemerisTimeService.remember(…)(): JulianDays [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-time/ephemeris-time.service.ts:83]
              └─> EphemerisTimeService.computeJulianDays(date: Moment): JulianDays [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-time/ephemeris-time.service.ts:34]
                 ↳ Works out a UTC moment's Julian days; throws when utc_to_jd fails.
```

**25. `ProgressiveService.anonymous`** — depth 8 · orphan-root

```text
🚀 ProgressiveService.anonymous(): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/progressive.service.ts:202]
  └─> PhasesService.detectProgressive(events: DetectedCalendarEvent[]): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/phases/phases.service.ts:44]
     ↳ Pairs planetary rise and set events into visibility spans, and the widening and closing halves of each apparition,…
    └─> InnerPlanetPhaseService.detectProgressive(events: DetectedCalendarEvent[]): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/phases/modules/inner-planet-phase/inner-planet-phase.service.ts:104]
       ↳ The spans each planet is visible for, from each rise to its set.
      └─> InnerPlanetPhaseService.flatMap(…)(…): { description: string; end: Moment; start: Moment; summary: string; tags: string[]; }[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/phases/modules/inner-planet-phase/inner-planet-phase.service.ts:105]
        └─> InnerPlanetPhaseService.flatMap(…)(…): { description: string; end: Moment; start: Moment; summary: string; tags: string[]; }[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/phases/modules/inner-planet-phase/inner-planet-phase.service.ts:111]
          └─> ProgressiveUtilitiesService.pairProgressiveEvents(…): [DetectedCalendarEvent, DetectedCalendarEvent][] [projects/caelundas/caelundas-cli/src/modules/progressive-utilities/progressive-utilities.service.ts:96]
             ↳ Pairs each beginning with the earliest unused ending no later than the next beginning; unpaired events are dropped and…
            └─> ProgressiveUtilitiesService.pairInStartOrder(…): [DetectedCalendarEvent, DetectedCalendarEvent][] [projects/caelundas/caelundas-cli/src/modules/progressive-utilities/progressive-utilities.service.ts:33]
               ↳ Walks both lists in start order, pairing each beginning with the first ending at or after it unless the next beginning…
              └─> ProgressiveUtilitiesService.byStart(first: DetectedCalendarEvent, second: DetectedCalendarEvent): number [projects/caelundas/caelundas-cli/src/modules/progressive-utilities/progressive-utilities.service.ts:37]
```

**26. `TripleAspectsService.detectProgressive`** — depth 8 · orphan-root

```text
🚀 TripleAspectsService.detectProgressive(events: DetectedCalendarEvent[]): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/triple-aspects/triple-aspects.service.ts:76]
   ↳ Builds duration events by pairing forming/dissolving events per triple-aspect group key.
  └─> TripleAspectsComposerService.pairProgressiveGroup(groupEvents: DetectedCalendarEvent[]): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/triple-aspects/modules/triple-aspects-composer/triple-aspects-composer.service.ts:379]
     ↳ Pairs one triple-aspect group's boundaries into spans, one per occurrence.
    └─> TripleAspectsComposerService.flatMap(…)(…): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/triple-aspects/modules/triple-aspects-composer/triple-aspects-composer.service.ts:389]
      └─> TripleAspectsComposerService.buildProgressiveEvent(…): DetectedCalendarEvent | null [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/triple-aspects/modules/triple-aspects-composer/triple-aspects-composer.service.ts:207]
         ↳ Builds one triple-aspect duration event from a forming/dissolving pair.
        └─> TripleAspectsComposerService.buildProgressiveBodiesMeta(…): ProgressiveBodiesMeta | null [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/triple-aspects/modules/triple-aspects-composer/triple-aspects-composer.service.ts:57]
           ↳ Builds progressive bodies meta.
          └─> TripleAspectsComposerService.resolveProgressiveMeta(…): ProgressiveBodiesMeta | null [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/triple-aspects/modules/triple-aspects-composer/triple-aspects-composer.service.ts:156]
             ↳ Resolves progressive meta.
            └─> TripleAspectsComposerService.resolveTripleBody(displayName: string): Body | undefined [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/triple-aspects/modules/triple-aspects-composer/triple-aspects-composer.service.ts:195]
               ↳ Inverts a display name to a body tracked by triple aspects.
              └─> EphemerisConstantsService.bodyFromDisplayName(displayName: string): Body | undefined [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-constants/ephemeris-constants.service.ts:97]
                 ↳ Inverts `bodyDisplayName`: returns the body a display name belongs to, or `undefined` when the name is not a body's…
```

**27. `AnnualSolarCycleEdgesService.detectAt`** — depth ≥ 8 · orphan-root

```text
🚀 AnnualSolarCycleEdgesService.detectAt(minute: Moment): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/annual-solar-cycle-edges/annual-solar-cycle-edges.service.ts:133]
  └─> AnnualSolarCycleEdgesService.detectApsisAt(minute: Moment): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/annual-solar-cycle-edges/annual-solar-cycle-edges.service.ts:51]
     ↳ Detects the apsis at a minute, from the Sun's radial speed around it.
    └─> AnnualSolarCycleEdgesService.getSunDistance(minute: Moment, margin: number): DistanceEphemeris [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/annual-solar-cycle-edges/annual-solar-cycle-edges.service.ts:75]
       ↳ The Sun's distance and radial speed at a minute and as many either side.
      └─> EphemerisService.getDistanceEphemerisByBody(…): Partial<Record<"jupiter" | "mars" | "mercury" | "moon" | "neptune" | "pluto" | "saturn" | "sun" | "uranus" | "venus" | "astraea" | "ceres" | "chiron" | "eris" | "gonggong" | "haumea" | "hebe" | ... 73 more ... | "supergalactic center", DistanceEphemeris>> [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:245]
         ↳ Computes minute-by-minute geocentric distance for the requested bodies.
        └─> EphemerisCoordinateService.computeDistanceForBody(…): DistanceEphemeris [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:270]
           ↳ Geocentric distance for a body per minute, in AU from calc() data[2]; throws when calc fails.
          └─> EphemerisTimeService.dateToJulianDays(date: Moment): JulianDays [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-time/ephemeris-time.service.ts:82]
             ↳ Converts a UTC moment to Julian Day ephemeris and universal time numbers.
            └─> EphemerisTimeService.remember(…)(): JulianDays [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-time/ephemeris-time.service.ts:83]
              └─> EphemerisTimeService.computeJulianDays(date: Moment): JulianDays [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-time/ephemeris-time.service.ts:34]
                 ↳ Works out a UTC moment's Julian days; throws when utc_to_jd fails.
```

**28. `MonthlyLunarCycleEdgesService.detectAt`** — depth ≥ 8 · orphan-root

```text
🚀 MonthlyLunarCycleEdgesService.detectAt(minute: Moment): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/monthly-lunar-cycle-edges/monthly-lunar-cycle-edges.service.ts:134]
  └─> MonthlyLunarCycleEdgesService.detectApsisAt(minute: Moment): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/monthly-lunar-cycle-edges/monthly-lunar-cycle-edges.service.ts:49]
     ↳ Detects the apsis at a minute, from the Moon's radial speed around it.
    └─> MonthlyLunarCycleEdgesService.getMoonDistance(minute: Moment, margin: number): DistanceEphemeris [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/monthly-lunar-cycle-edges/monthly-lunar-cycle-edges.service.ts:106]
       ↳ The Moon's distance and radial speed at a minute and as many minutes either side.
      └─> EphemerisService.getDistanceEphemerisByBody(…): Partial<Record<"jupiter" | "mars" | "mercury" | "moon" | "neptune" | "pluto" | "saturn" | "sun" | "uranus" | "venus" | "astraea" | "ceres" | "chiron" | "eris" | "gonggong" | "haumea" | "hebe" | ... 73 more ... | "supergalactic center", DistanceEphemeris>> [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:245]
         ↳ Computes minute-by-minute geocentric distance for the requested bodies.
        └─> EphemerisCoordinateService.computeDistanceForBody(…): DistanceEphemeris [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:270]
           ↳ Geocentric distance for a body per minute, in AU from calc() data[2]; throws when calc fails.
          └─> EphemerisTimeService.dateToJulianDays(date: Moment): JulianDays [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-time/ephemeris-time.service.ts:82]
             ↳ Converts a UTC moment to Julian Day ephemeris and universal time numbers.
            └─> EphemerisTimeService.remember(…)(): JulianDays [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-time/ephemeris-time.service.ts:83]
              └─> EphemerisTimeService.computeJulianDays(date: Moment): JulianDays [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-time/ephemeris-time.service.ts:34]
                 ↳ Works out a UTC moment's Julian days; throws when utc_to_jd fails.
```

**29. `ProgressiveService.anonymous`** — depth 7 · orphan-root

```text
🚀 ProgressiveService.anonymous(): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/progressive.service.ts:190]
  └─> DeclinationAspectsService.detectProgressive(events: DetectedCalendarEvent[]): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/declination-aspects/declination-aspects.service.ts:151]
     ↳ Spans from each pair's forming to its dissolving.
    └─> ProgressiveAspectService.buildSpans(…): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/progressive-aspect/progressive-aspect.service.ts:39]
       ↳ Pairs the forming and dissolving events of each two bodies' aspect into spans, for the aspects of one family.
      └─> ProgressiveAspectService.flatMap(…)(…): { description: string; end: Moment; start: Moment; summary: string; tags: string[]; }[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/progressive-aspect/progressive-aspect.service.ts:62]
        └─> ProgressiveUtilitiesService.pairProgressiveEvents(…): [DetectedCalendarEvent, DetectedCalendarEvent][] [projects/caelundas/caelundas-cli/src/modules/progressive-utilities/progressive-utilities.service.ts:96]
           ↳ Pairs each beginning with the earliest unused ending no later than the next beginning; unpaired events are dropped and…
          └─> ProgressiveUtilitiesService.pairInStartOrder(…): [DetectedCalendarEvent, DetectedCalendarEvent][] [projects/caelundas/caelundas-cli/src/modules/progressive-utilities/progressive-utilities.service.ts:33]
             ↳ Walks both lists in start order, pairing each beginning with the first ending at or after it unless the next beginning…
            └─> ProgressiveUtilitiesService.byStart(first: DetectedCalendarEvent, second: DetectedCalendarEvent): number [projects/caelundas/caelundas-cli/src/modules/progressive-utilities/progressive-utilities.service.ts:37]
```

**30. `ProgressiveService.anonymous`** — depth 7 · orphan-root

```text
🚀 ProgressiveService.anonymous(): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/progressive.service.ts:192]
  └─> EclipsesService.detectProgressive(events: DetectedCalendarEvent[]): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/eclipses.service.ts:98]
     ↳ Builds progressive event spans for eclipse periods.
    └─> EclipseEventService.detectProgressive(events: DetectedCalendarEvent[]): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/eclipse-event/eclipse-event.service.ts:172]
       ↳ Builds progressive event spans for eclipse periods.
      └─> EclipseEventService.getProgressiveEventsForFrame(…): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/eclipse-event/eclipse-event.service.ts:117]
         ↳ Derives progressive frame.
        └─> ProgressiveUtilitiesService.pairProgressiveEvents(…): [DetectedCalendarEvent, DetectedCalendarEvent][] [projects/caelundas/caelundas-cli/src/modules/progressive-utilities/progressive-utilities.service.ts:96]
           ↳ Pairs each beginning with the earliest unused ending no later than the next beginning; unpaired events are dropped and…
          └─> ProgressiveUtilitiesService.pairInStartOrder(…): [DetectedCalendarEvent, DetectedCalendarEvent][] [projects/caelundas/caelundas-cli/src/modules/progressive-utilities/progressive-utilities.service.ts:33]
             ↳ Walks both lists in start order, pairing each beginning with the first ending at or after it unless the next beginning…
            └─> ProgressiveUtilitiesService.byStart(first: DetectedCalendarEvent, second: DetectedCalendarEvent): number [projects/caelundas/caelundas-cli/src/modules/progressive-utilities/progressive-utilities.service.ts:37]
```

**31. `ProgressiveService.anonymous`** — depth ≥ 7 · orphan-root

```text
🚀 ProgressiveService.anonymous(): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/progressive.service.ts:201]
  └─> TwilightsService.detectProgressive(detectedEvents: DetectedCalendarEvent[]): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/twilights.service.ts:67]
     ↳ Generates span events for the six twilight periods, daylight and night.
    └─> TwilightsComposerService.buildDawnProgressiveEvents(…): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/modules/twilights-composer/twilights-composer.service.ts:31]
       ↳ Builds morning twilight intervals from astronomical to nautical and nautical to civil.
      └─> TwilightsComposerService.pairAndBuild(…): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/modules/twilights-composer/twilights-composer.service.ts:113]
         ↳ Pairs beginnings/endings via progressive utilities and maps each pair through `builder`.
        └─> ProgressiveUtilitiesService.pairProgressiveEvents(…): [DetectedCalendarEvent, DetectedCalendarEvent][] [projects/caelundas/caelundas-cli/src/modules/progressive-utilities/progressive-utilities.service.ts:96]
           ↳ Pairs each beginning with the earliest unused ending no later than the next beginning; unpaired events are dropped and…
          └─> ProgressiveUtilitiesService.pairInStartOrder(…): [DetectedCalendarEvent, DetectedCalendarEvent][] [projects/caelundas/caelundas-cli/src/modules/progressive-utilities/progressive-utilities.service.ts:33]
             ↳ Walks both lists in start order, pairing each beginning with the first ending at or after it unless the next beginning…
            └─> ProgressiveUtilitiesService.byStart(first: DetectedCalendarEvent, second: DetectedCalendarEvent): number [projects/caelundas/caelundas-cli/src/modules/progressive-utilities/progressive-utilities.service.ts:37]
```

**32. `PolygramAspectsService.detectProgressive`** — depth 7 · orphan-root

```text
🚀 PolygramAspectsService.detectProgressive(events: DetectedCalendarEvent[]): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/polygram-aspects/polygram-aspects.service.ts:82]
   ↳ Spans from each star's forming to its dissolving.
  └─> PolygramAspectsService.flatMap(…)(this: undefined, { aspectTag }: Polygram): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/polygram-aspects/polygram-aspects.service.ts:83]
    └─> PolygramAspectsService.flatMap(…)(…): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/polygram-aspects/polygram-aspects.service.ts:89]
      └─> ProgressiveUtilitiesService.pairCompoundBoundaries(…): [DetectedCalendarEvent, DetectedCalendarEvent][] [projects/caelundas/caelundas-cli/src/modules/progressive-utilities/progressive-utilities.service.ts:73]
         ↳ Pairs a compound pattern's forming and dissolving boundaries into occurrences; a boundary repeated in a minute counts…
        └─> ProgressiveUtilitiesService.pairProgressiveEvents(…): [DetectedCalendarEvent, DetectedCalendarEvent][] [projects/caelundas/caelundas-cli/src/modules/progressive-utilities/progressive-utilities.service.ts:96]
           ↳ Pairs each beginning with the earliest unused ending no later than the next beginning; unpaired events are dropped and…
          └─> ProgressiveUtilitiesService.pairInStartOrder(…): [DetectedCalendarEvent, DetectedCalendarEvent][] [projects/caelundas/caelundas-cli/src/modules/progressive-utilities/progressive-utilities.service.ts:33]
             ↳ Walks both lists in start order, pairing each beginning with the first ending at or after it unless the next beginning…
            └─> ProgressiveUtilitiesService.byStart(first: DetectedCalendarEvent, second: DetectedCalendarEvent): number [projects/caelundas/caelundas-cli/src/modules/progressive-utilities/progressive-utilities.service.ts:37]
```

**33. `AnnualSolarCycleEdgesService.stateAt`** — depth ≥ 7 · orphan-root

```text
🚀 AnnualSolarCycleEdgesService.stateAt(minute: Moment): boolean [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/annual-solar-cycle-edges/annual-solar-cycle-edges.service.ts:134]
  └─> AnnualSolarCycleEdgesService.getSunDistance(minute: Moment, margin: number): DistanceEphemeris [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/annual-solar-cycle-edges/annual-solar-cycle-edges.service.ts:75]
     ↳ The Sun's distance and radial speed at a minute and as many either side.
    └─> EphemerisService.getDistanceEphemerisByBody(…): Partial<Record<"jupiter" | "mars" | "mercury" | "moon" | "neptune" | "pluto" | "saturn" | "sun" | "uranus" | "venus" | "astraea" | "ceres" | "chiron" | "eris" | "gonggong" | "haumea" | "hebe" | ... 73 more ... | "supergalactic center", DistanceEphemeris>> [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:245]
       ↳ Computes minute-by-minute geocentric distance for the requested bodies.
      └─> EphemerisCoordinateService.computeDistanceForBody(…): DistanceEphemeris [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:270]
         ↳ Geocentric distance for a body per minute, in AU from calc() data[2]; throws when calc fails.
        └─> EphemerisTimeService.dateToJulianDays(date: Moment): JulianDays [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-time/ephemeris-time.service.ts:82]
           ↳ Converts a UTC moment to Julian Day ephemeris and universal time numbers.
          └─> EphemerisTimeService.remember(…)(): JulianDays [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-time/ephemeris-time.service.ts:83]
            └─> EphemerisTimeService.computeJulianDays(date: Moment): JulianDays [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-time/ephemeris-time.service.ts:34]
               ↳ Works out a UTC moment's Julian days; throws when utc_to_jd fails.
```

**34. `MonthlyLunarCycleEdgesService.stateAt`** — depth ≥ 7 · orphan-root

```text
🚀 MonthlyLunarCycleEdgesService.stateAt(minute: Moment): boolean [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/monthly-lunar-cycle-edges/monthly-lunar-cycle-edges.service.ts:135]
  └─> MonthlyLunarCycleEdgesService.getMoonDistance(minute: Moment, margin: number): DistanceEphemeris [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/monthly-lunar-cycle-edges/monthly-lunar-cycle-edges.service.ts:106]
     ↳ The Moon's distance and radial speed at a minute and as many minutes either side.
    └─> EphemerisService.getDistanceEphemerisByBody(…): Partial<Record<"jupiter" | "mars" | "mercury" | "moon" | "neptune" | "pluto" | "saturn" | "sun" | "uranus" | "venus" | "astraea" | "ceres" | "chiron" | "eris" | "gonggong" | "haumea" | "hebe" | ... 73 more ... | "supergalactic center", DistanceEphemeris>> [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:245]
       ↳ Computes minute-by-minute geocentric distance for the requested bodies.
      └─> EphemerisCoordinateService.computeDistanceForBody(…): DistanceEphemeris [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:270]
         ↳ Geocentric distance for a body per minute, in AU from calc() data[2]; throws when calc fails.
        └─> EphemerisTimeService.dateToJulianDays(date: Moment): JulianDays [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-time/ephemeris-time.service.ts:82]
           ↳ Converts a UTC moment to Julian Day ephemeris and universal time numbers.
          └─> EphemerisTimeService.remember(…)(): JulianDays [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-time/ephemeris-time.service.ts:83]
            └─> EphemerisTimeService.computeJulianDays(date: Moment): JulianDays [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-time/ephemeris-time.service.ts:34]
               ↳ Works out a UTC moment's Julian days; throws when utc_to_jd fails.
```

**35. `AspectsUtilitiesService.getValue`** — depth 6 · orphan-root

```text
🚀 AspectsUtilitiesService.getValue({ body1, body2 }: { body1: Body; body2: Body; }): AspectBodies | null [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/aspects-utilities.service.ts:305]
  └─> AspectsUtilitiesService.find(…)(…): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/aspects-utilities.service.ts:309]
    └─> AspectsUtilitiesService.every(…)(instant: "previous" | "current"): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/aspects-utilities.service.ts:310]
      └─> AspectsUtilitiesService.isAspect(…): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/aspects-utilities.service.ts:341]
         ↳ Returns `true` when the angular separation between two bodies falls within the configured orb for the given aspect.
        └─> MathService.getAngle(longitude1: Longitude, longitude2: Longitude): number [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/math/math.service.ts:53]
           ↳ Shortest angular distance between two longitudes, in [0, 180]; wraps around 0°/360°.
          └─> MathService.normalizeDegrees(degrees: number): number [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/math/math.service.ts:206]
             ↳ Normalizes an angle in degrees to [0, 360).
```

**36. `AspectScheduleService.constructor`** — depth ≥ 6 · orphan-root

```text
🚀 AspectScheduleService.constructor(…): AspectScheduleService [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspect-schedule/aspect-schedule.service.ts:28]
  └─> AspectsUtilitiesService.scanUniqueBodyPairs(…): Result[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/aspects-utilities.service.ts:77]
     ↳ Iterates each tracked unordered body pair exactly once and collects callback results.
    └─> AspectsUtilitiesService.listTrackedPairs(bodies: readonly Body[]): readonly { body1: Body; body2: Body; }[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/aspects-utilities.service.ts:57]
       ↳ The tracked pairs of each list of bodies, listed once: a sweep scans the same list at every minute.
      └─> AspectsUtilitiesService.flatMap(…)(…): { body1: "jupiter" | "mars" | "mercury" | "moon" | "neptune" | "pluto" | "saturn" | "sun" | "uranus" | "venus" | "astraea" | "ceres" | "chiron" | "eris" | "gonggong" | "haumea" | "hebe" | ... 73 more ... | "supergalactic center"; body2: "jupiter" | ... 89 more ... | "supergalactic center"; }[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/aspects-utilities.service.ts:62]
        └─> AspectsUtilitiesService.filter(…)(…): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/aspects-utilities.service.ts:65]
          └─> AspectsUtilitiesService.isTrackedAspectPair(body1: Body, body2: Body): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/aspects-utilities.service.ts:49]
             ↳ Whether the tiers let two bodies aspect each other; symmetric.
```

**37. `ProgressiveService.anonymous`** — depth 6 · orphan-root

```text
🚀 ProgressiveService.anonymous(): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/progressive.service.ts:205]
  └─> AnnualSolarCycleService.detectProgressive(events: DetectedCalendarEvent[]): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/annual-solar-cycle/annual-solar-cycle.service.ts:220]
     ↳ Pairs apsis events into advancing and retreating spans, and the points of the year into seasons, intervals, Wheel spans…
    └─> AnnualSolarCycleService.getAdvancingProgressiveEvents(…): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/annual-solar-cycle/annual-solar-cycle.service.ts:62]
       ↳ Pairs aphelion-to-perihelion markers into Solar Advancing duration events.
      └─> ProgressiveUtilitiesService.pairProgressiveEvents(…): [DetectedCalendarEvent, DetectedCalendarEvent][] [projects/caelundas/caelundas-cli/src/modules/progressive-utilities/progressive-utilities.service.ts:96]
         ↳ Pairs each beginning with the earliest unused ending no later than the next beginning; unpaired events are dropped and…
        └─> ProgressiveUtilitiesService.pairInStartOrder(…): [DetectedCalendarEvent, DetectedCalendarEvent][] [projects/caelundas/caelundas-cli/src/modules/progressive-utilities/progressive-utilities.service.ts:33]
           ↳ Walks both lists in start order, pairing each beginning with the first ending at or after it unless the next beginning…
          └─> ProgressiveUtilitiesService.byStart(first: DetectedCalendarEvent, second: DetectedCalendarEvent): number [projects/caelundas/caelundas-cli/src/modules/progressive-utilities/progressive-utilities.service.ts:37]
```

**38. `QuadrupleAspectsComposerService.checkPatternExists`** — depth 6 · orphan-root

```text
🚀 QuadrupleAspectsComposerService.checkPatternExists(edges: AspectBodies[]): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quadruple-aspects/modules/quadruple-aspects-composer/quadruple-aspects-composer.service.ts:238]
  └─> QuadrupleAspectsBaseService.checkGrandCrossPattern(…): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quadruple-aspects/modules/quadruple-aspects-base/quadruple-aspects-base.service.ts:127]
     ↳ Checks grand cross pattern.
    └─> QuadrupleAspectsBaseService.verifyGrandCrossSquares(…): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quadruple-aspects/modules/quadruple-aspects-base/quadruple-aspects-base.service.ts:361]
       ↳ Verifies grand cross squares.
      └─> QuadrupleAspectsBaseService.haveAspect(…): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quadruple-aspects/modules/quadruple-aspects-base/quadruple-aspects-base.service.ts:289]
         ↳ Returns `true` when an undirected body pair has the requested aspect in the edge set.
        └─> AspectGraphService.haveAspect(…): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/aspect-graph/aspect-graph.service.ts:105]
           ↳ Returns `true` when an undirected body pair has the requested aspect in the edge set.
          └─> AspectGraphService.some(…)(edge: AspectBodies): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/aspect-graph/aspect-graph.service.ts:113]
```

**39. `QuadrupleAspectsService.detectProgressive`** — depth 6 · orphan-root

```text
🚀 QuadrupleAspectsService.detectProgressive(events: DetectedCalendarEvent[]): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quadruple-aspects/quadruple-aspects.service.ts:72]
   ↳ Pairs forming and dissolving events per body quartet into progressive events spanning the active period.
  └─> QuadrupleAspectsService.groupBy(…)(event: DetectedCalendarEvent): string [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quadruple-aspects/quadruple-aspects.service.ts:79]
    └─> QuadrupleAspectsBaseService.makeProgressiveGroupKey(event: DetectedCalendarEvent): string [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quadruple-aspects/modules/quadruple-aspects-base/quadruple-aspects-base.service.ts:301]
       ↳ Makes progressive group key.
      └─> QuadrupleAspectsBaseService.filter(…)(tag: string): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quadruple-aspects/modules/quadruple-aspects-base/quadruple-aspects-base.service.ts:303]
        └─> QuadrupleAspectsBaseService.map(…)(…): string [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quadruple-aspects/modules/quadruple-aspects-base/quadruple-aspects-base.service.ts:305]
          └─> EphemerisConstantsService.bodyDisplayName(body: string): string [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-constants/ephemeris-constants.service.ts:89]
             ↳ Names a body as every summary, description and tag does, via lodash start case.
```

**40. `StelliumService.detectProgressive`** — depth 6 · orphan-root

```text
🚀 StelliumService.detectProgressive(events: DetectedCalendarEvent[]): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/stellium/stellium.service.ts:283]
   ↳ Converts instantaneous stellium events into progressive events spanning each stellium's active period.
  └─> StelliumService.groupBy(…)(event: DetectedCalendarEvent): string [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/stellium/stellium.service.ts:288]
    └─> StelliumService.stelliumGroupKey(event: DetectedCalendarEvent): string [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/stellium/stellium.service.ts:245]
       ↳ Handles stellium group key.
      └─> StelliumService.filter(…)(tag: string): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/stellium/stellium.service.ts:247]
        └─> StelliumService.map(…)(…): string [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/stellium/stellium.service.ts:249]
          └─> EphemerisConstantsService.bodyDisplayName(body: string): string [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-constants/ephemeris-constants.service.ts:89]
             ↳ Names a body as every summary, description and tag does, via lodash start case.
```

**41. `AttributeMapService.constructor`** — depth 5 · orphan-root

```text
🚀 AttributeMapService.constructor(ephemerisConstantsService: EphemerisConstantsService): AttributeMapService [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/attribute-paths/modules/attribute-map/attribute-map.service.ts:64]
  └─> AttributeMapService.buildSharedAttributeMap(): AttributeMap [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/attribute-paths/modules/attribute-map/attribute-map.service.ts:235]
     ↳ The bodies, signs and focal bodies, over the fixed shared tags.
    └─> AttributeMapService.map(…)(…): [string, readonly AttributePath[]] [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/attribute-paths/modules/attribute-map/attribute-map.service.ts:239]
      └─> AttributeMapService.bodyPaths(body: Body): readonly AttributePath[] [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/attribute-paths/modules/attribute-map/attribute-map.service.ts:354]
         ↳ A body with its type, class and polarity.
        └─> EphemerisConstantsService.bodyDisplayName(body: string): string [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-constants/ephemeris-constants.service.ts:89]
           ↳ Names a body as every summary, description and tag does, via lodash start case.
```

**42. `AttributeMetadataService.constructor`** — depth ≥ 5 · orphan-root

```text
🚀 AttributeMetadataService.constructor(ephemerisConstantsService: EphemerisConstantsService): AttributeMetadataService [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/attributes/modules/attribute-metadata/attribute-metadata.service.ts:41]
  └─> AttributeMetadataService.bodyValues(): AttributeDefinition[] [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/attributes/modules/attribute-metadata/attribute-metadata.service.ts:92]
     ↳ Every body events carry, sectioned by its type.
    └─> AttributeMetadataService.map(…)(…): { icon: string; name: string; note: string; section: string; } [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/attributes/modules/attribute-metadata/attribute-metadata.service.ts:95]
      └─> AttributeMetadataService.bodyNote(body: Body): string [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/attributes/modules/attribute-metadata/attribute-metadata.service.ts:80]
         ↳ A body's note: its own, or what a planet's orbital point is.
        └─> EphemerisConstantsService.bodyDisplayName(body: string): string [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-constants/ephemeris-constants.service.ts:89]
           ↳ Names a body as every summary, description and tag does, via lodash start case.
```

**43. `SimpleAspectsService.getLongitudesWindow`** — depth ≥ 5 · orphan-root

```text
🚀 SimpleAspectsService.getLongitudesWindow(…): { current: number; next: number; previous: number; } [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/simple-aspects/simple-aspects.service.ts:111]
  └─> AspectCalculationSupportService.getLongitudesWindowForBody(…): { current: number; next: number; previous: number; } [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/aspect-calculation-support/aspect-calculation-support.service.ts:89]
     ↳ Returns previous/current/next longitudes for one body from a body-keyed ephemeris map.
    └─> EphemerisService.getLongitudesWindow(…): { current: number; next: number; previous: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:349]
       ↳ Ecliptic longitudes at the previous, current and next minute, in one call; throws when any timestamp is missing.
      └─> EphemerisTimeService.toEphemerisTimestamp(minute: Moment): string [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-time/ephemeris-time.service.ts:105]
         ↳ The ISO 8601 UTC string an ephemeris is keyed by, the same as the moment's `toISOString()` but without the clone and…
        └─> EphemerisTimeService.remember(…)(): string [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-time/ephemeris-time.service.ts:106]
```

**44. `ProgressiveService.anonymous`** — depth 5 · orphan-root

```text
🚀 ProgressiveService.anonymous(): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/progressive.service.ts:199]
  └─> MonthlyLunarCycleService.detectProgressive(events: DetectedCalendarEvent[]): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/monthly-lunar-cycle/monthly-lunar-cycle.service.ts:296]
     ↳ Pairs consecutive lunar phases into spans, and apsides into the Moon's advancing and retreating.
    └─> MonthlyLunarCycleService.getMonthlyLunarCycleProgressiveEvent(…): DetectedCalendarEvent | null [projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/monthly-lunar-cycle/monthly-lunar-cycle.service.ts:189]
       ↳ Derives monthly lunar cycle progressive event.
      └─> MonthlyLunarCycleService.extractLunarPhaseFromTags(tags: string[], enteringSummary: string): LunarPhase | null [projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/monthly-lunar-cycle/monthly-lunar-cycle.service.ts:66]
         ↳ Reads the lunar phase from entering event tags; null, with a warning, when the tag is missing or unknown.
        └─> MonthlyLunarCycleService.map(…)(…): string [projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/monthly-lunar-cycle/monthly-lunar-cycle.service.ts:71]
```

**45. `QuadrupleAspectsComposerService.checkPatternExists`** — depth 5 · orphan-root

```text
🚀 QuadrupleAspectsComposerService.checkPatternExists(edges: AspectBodies[]): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quadruple-aspects/modules/quadruple-aspects-composer/quadruple-aspects-composer.service.ts:291]
  └─> QuadrupleAspectsBaseService.checkKitePattern(…): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quadruple-aspects/modules/quadruple-aspects-base/quadruple-aspects-base.service.ts:163]
     ↳ Checks kite pattern.
    └─> QuadrupleAspectsBaseService.haveAspect(…): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quadruple-aspects/modules/quadruple-aspects-base/quadruple-aspects-base.service.ts:289]
       ↳ Returns `true` when an undirected body pair has the requested aspect in the edge set.
      └─> AspectGraphService.haveAspect(…): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/aspect-graph/aspect-graph.service.ts:105]
         ↳ Returns `true` when an undirected body pair has the requested aspect in the edge set.
        └─> AspectGraphService.some(…)(edge: AspectBodies): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/aspect-graph/aspect-graph.service.ts:113]
```

**46. `TripleAspectsDetectorService.checkPatternExists`** — depth 5 · orphan-root

```text
🚀 TripleAspectsDetectorService.checkPatternExists(edges: AspectBodies[]): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/triple-aspects/modules/triple-aspects-detector/triple-aspects-detector.service.ts:62]
  └─> TripleAspectsDetectorService.isGrandTrine(…): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/triple-aspects/modules/triple-aspects-detector/triple-aspects-detector.service.ts:198]
     ↳ Determines whether grand trine.
    └─> TripleAspectsComposerService.haveAspect(…): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/triple-aspects/modules/triple-aspects-composer/triple-aspects-composer.service.ts:367]
       ↳ Returns `true` when an undirected body pair has the requested aspect in the edge set.
      └─> AspectGraphService.haveAspect(…): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/aspect-graph/aspect-graph.service.ts:105]
         ↳ Returns `true` when an undirected body pair has the requested aspect in the edge set.
        └─> AspectGraphService.some(…)(edge: AspectBodies): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/aspect-graph/aspect-graph.service.ts:113]
```

**47. `TripleAspectsDetectorService.checkPatternExists`** — depth 5 · orphan-root

```text
🚀 TripleAspectsDetectorService.checkPatternExists(edges: AspectBodies[]): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/triple-aspects/modules/triple-aspects-detector/triple-aspects-detector.service.ts:112]
  └─> TripleAspectsDetectorService.isTSquare(…): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/triple-aspects/modules/triple-aspects-detector/triple-aspects-detector.service.ts:230]
     ↳ Determines whether the current edge set forms a t square pattern.
    └─> TripleAspectsComposerService.haveAspect(…): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/triple-aspects/modules/triple-aspects-composer/triple-aspects-composer.service.ts:367]
       ↳ Returns `true` when an undirected body pair has the requested aspect in the edge set.
      └─> AspectGraphService.haveAspect(…): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/aspect-graph/aspect-graph.service.ts:105]
         ↳ Returns `true` when an undirected body pair has the requested aspect in the edge set.
        └─> AspectGraphService.some(…)(edge: AspectBodies): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/aspect-graph/aspect-graph.service.ts:113]
```

**48. `TripleAspectsDetectorService.checkPatternExists`** — depth 5 · orphan-root

```text
🚀 TripleAspectsDetectorService.checkPatternExists(edges: AspectBodies[]): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/triple-aspects/modules/triple-aspects-detector/triple-aspects-detector.service.ts:163]
  └─> TripleAspectsDetectorService.isYod(…): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/triple-aspects/modules/triple-aspects-detector/triple-aspects-detector.service.ts:262]
     ↳ Determines whether yod.
    └─> TripleAspectsComposerService.haveAspect(…): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/triple-aspects/modules/triple-aspects-composer/triple-aspects-composer.service.ts:367]
       ↳ Returns `true` when an undirected body pair has the requested aspect in the edge set.
      └─> AspectGraphService.haveAspect(…): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/aspect-graph/aspect-graph.service.ts:105]
         ↳ Returns `true` when an undirected body pair has the requested aspect in the edge set.
        └─> AspectGraphService.some(…)(edge: AspectBodies): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/aspect-graph/aspect-graph.service.ts:113]
```

**49. `ProgressiveService.anonymous`** — depth 4 · orphan-root

```text
🚀 ProgressiveService.anonymous(): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/progressive.service.ts:187]
  └─> DailyCyclesService.detectProgressive(events: DetectedCalendarEvent[]): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles.service.ts:152]
     ↳ Pairs each moonrise with the moonset after it into the span the Moon is up, and each moonset with the moonrise after it…
    └─> DailyCyclesService.flatMap(…)(…): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles.service.ts:161]
      └─> DailyCyclesBuilderService.getMoonUpDurationEvent(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles-builder.service.ts:313]
         ↳ Builds the span the Moon is above the horizon, from moonrise to moonset.
```

**50. `EphemerisDownloadCommand.run`** — depth 3 · decorated-method

```text
🚀 EphemerisDownloadCommand.run(): Promise<void> [projects/caelundas/caelundas-cli/src/modules/ephemeris-download/ephemeris-download.command.ts:42]
   ↳ Downloads the data files.
  └─> EphemerisDownloadService.download(): Promise<void> [projects/caelundas/caelundas-cli/src/modules/ephemeris-download/ephemeris-download.service.ts:86]
     ↳ Downloads every data file that is not already present.
    └─> EphemerisDownloadService.resolveEphemerisDirectory(): string [projects/caelundas/caelundas-cli/src/modules/ephemeris-download/ephemeris-download.service.ts:131]
       ↳ The absolute directory the data files live in, from the working directory.
```

**51. `map(…)`** — depth 3 · orphan-root

```text
🚀 map(…)(…): ["jupiter" | "mars" | "mercury" | "moon" | "neptune" | "pluto" | "saturn" | "sun" | "uranus" | "venus" | "astraea" | "ceres" | "chiron" | "eris" | "gonggong" | "haumea" | "hebe" | ... 73 more ... | "supergalactic center", ReadonlySet<...>] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/aspects.constants.ts:237]
  └─> filter(…)(…): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/aspects.constants.ts:241]
    └─> isTrackedTier(body1: Body, body2: Body): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/aspects.constants.ts:33]
       ↳ Whether the tiers pair two bodies, in either order.
```

**52. `flatMap(…)`** — depth ≥ 3 · orphan-root

```text
🚀 flatMap(…)(…): AttributeDefinition[] [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/attributes/modules/attribute-metadata/attribute-metadata-cycles.constants.ts:157]
  └─> family(…): AttributeDefinition[] [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/attributes/modules/attribute-metadata/attribute-metadata.utilities.ts:18]
     ↳ Values sharing an icon or an icon rule, from names to notes.
    └─> map(…)(…): { section?: string; icon: string; name: string; note: string; } [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/attributes/modules/attribute-metadata/attribute-metadata.utilities.ts:23]
```

**53. `flatMap(…)`** — depth ≥ 3 · orphan-root

```text
🚀 flatMap(…)(…): AttributeDefinition[] [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/attributes/modules/attribute-metadata/attribute-metadata.constants.ts:115]
  └─> family(…): AttributeDefinition[] [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/attributes/modules/attribute-metadata/attribute-metadata.utilities.ts:18]
     ↳ Values sharing an icon or an icon rule, from names to notes.
    └─> map(…)(…): { section?: string; icon: string; name: string; note: string; } [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/attributes/modules/attribute-metadata/attribute-metadata.utilities.ts:23]
```

**54. `flatMap(…)`** — depth ≥ 3 · orphan-root

```text
🚀 flatMap(…)(…): AttributeDefinition[] [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/attributes/modules/attribute-metadata/attribute-metadata.constants.ts:150]
  └─> family(…): AttributeDefinition[] [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/attributes/modules/attribute-metadata/attribute-metadata.utilities.ts:18]
     ↳ Values sharing an icon or an icon rule, from names to notes.
    └─> map(…)(…): { section?: string; icon: string; name: string; note: string; } [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/attributes/modules/attribute-metadata/attribute-metadata.utilities.ts:23]
```

**55. `AspectScheduleService.getQuietMinutes`** — depth 3 · orphan-root

```text
🚀 AspectScheduleService.getQuietMinutes({ bodies: [body1, body2], degreesPerDay }: ScheduledPair): number [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspect-schedule/aspect-schedule.service.ts:87]
  └─> AspectScheduleService.getQuietMinutes(separation: number, degreesPerDay: number): number [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspect-schedule/aspect-schedule.service.ts:56]
     ↳ Minutes a pair at this separation surely keeps its aspects for.
    └─> BoundarySearchService.getLeapMinutes(distanceDegrees: number, speedDegreesPerDay: number): number [projects/caelundas/caelundas-cli/src/modules/boundary-search/boundary-search.service.ts:233]
       ↳ Minutes a body moving at most `speedDegreesPerDay` surely stays inside a boundary `distanceDegrees` away, with a safety…
```

**56. `DeclinationAspectsService.constructor`** — depth 3 · orphan-root

```text
🚀 DeclinationAspectsService.constructor(…): DeclinationAspectsService [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/declination-aspects/declination-aspects.service.ts:33]
  └─> MathService.getCombinations<T>(array: T[], combinationSize: number): T[][] [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/math/math.service.ts:89]
     ↳ All k-element combinations of an array, by recursive backtracking.
    └─> MathService.combine(start: number, chosen: T[]): void [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/math/math.service.ts:93]
       ↳ Recursively builds fixed-size combinations by extending the current selection in order.
```

**57. `CompoundShapesService.checkPatternExists`** — depth 3 · orphan-root

```text
🚀 CompoundShapesService.checkPatternExists(edges: AspectBodies[]): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/compound-shapes/compound-shapes.service.ts:169]
  └─> CompoundShapesService.holdsUpTo(…): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/compound-shapes/compound-shapes.service.ts:77]
     ↳ Whether every edge among the placed positions is in the adjacency.
    └─> CompoundShapesService.every(…)([from, to, aspect]: ShapeEdge): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/compound-shapes/compound-shapes.service.ts:82]
```

**58. `main`** — depth 2 · module-bootstrap

```text
🚀 main(): Promise<void> [projects/caelundas/caelundas-cli/src/caelundas-cli.main.ts:8]
   ↳ Bootstraps the NestJS CLI application via `nest-commander`, wiring up pino logging before the module initializes.
  └─> createCommandFactoryOptions(…): Readonly<CommandFactoryRunOptions> [projects/caelundas/caelundas-cli/src/caelundas-cli.constants.ts:14]
     ↳ Builds the options for `CommandFactory.run`, creating the logger when called.
```

**59. `main`** — depth 2 · module-bootstrap

```text
🚀 main(): Promise<void> [projects/caelundas/caelundas-cli/src/ephemeris-download-cli.main.ts:8]
   ↳ Bootstraps the ephemeris download application.
  └─> createCommandFactoryOptions(…): Readonly<CommandFactoryRunOptions> [projects/caelundas/caelundas-cli/src/caelundas-cli.constants.ts:14]
     ↳ Builds the options for `CommandFactory.run`, creating the logger when called.
```

**60. `flatMap(…)`** — depth 2 · orphan-root

```text
🚀 flatMap(…)(…): { kind: "aphelion" | "empty focus" | "north node" | "perihelion" | "south node"; name: "jupiter aphelion" | "jupiter empty focus" | "jupiter north node" | "jupiter perihelion" | ... 35 more ... | "venus south node"; planet: "jupiter" | ... 6 more ... | "venus"; symbol: string; }[] [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-constants/symbol-ephemeris.constants.ts:153]
  └─> map(…)(…): { kind: "aphelion" | "empty focus" | "north node" | "perihelion" | "south node"; name: "jupiter aphelion" | "jupiter empty focus" | "jupiter north node" | "jupiter perihelion" | ... 35 more ... | "venus south node"; planet: "jupiter" | ... 6 more ... | "venus"; symbol: string; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-constants/symbol-ephemeris.constants.ts:154]
```

**61. `EphemerisConstantsService.map(…)`** — depth 2 · orphan-root

```text
🚀 EphemerisConstantsService.map(…)(…): [string, "jupiter" | "mars" | "mercury" | "moon" | "neptune" | "pluto" | "saturn" | "sun" | "uranus" | "venus" | "astraea" | "ceres" | "chiron" | "eris" | "gonggong" | "haumea" | ... 74 more ... | "supergalactic center"] [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-constants/ephemeris-constants.service.ts:47]
  └─> EphemerisConstantsService.bodyDisplayName(body: string): string [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-constants/ephemeris-constants.service.ts:89]
     ↳ Names a body as every summary, description and tag does, via lodash start case.
```

**62. `named`** — depth 2 · orphan-root

```text
🚀 named(…): Record<string, readonly AttributePath[]> [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/attribute-paths/modules/attribute-map/attribute-map.utilities.ts:14]
   ↳ Each value of a field under the raw tag of the same name.
  └─> map(…)(name: string): [string, [string, string][]] [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/attribute-paths/modules/attribute-map/attribute-map.utilities.ts:18]
```

**63. `none`** — depth 2 · orphan-root

```text
🚀 none(names: readonly string[]): Record<string, readonly AttributePath[]> [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/attribute-paths/modules/attribute-map/attribute-map.utilities.ts:22]
   ↳ Raw tags that classify nothing on their own.
  └─> map(…)(name: string): [string, never[]] [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/attribute-paths/modules/attribute-map/attribute-map.utilities.ts:25]
```

**64. `renamed`** — depth 2 · orphan-root

```text
🚀 renamed(…): Record<string, readonly AttributePath[]> [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/attribute-paths/modules/attribute-map/attribute-map.utilities.ts:29]
   ↳ Each raw tag under the value of a field that `values` renames it to.
  └─> map(…)([rawTag, value]: [string, string]): [string, [string, string][]] [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/attribute-paths/modules/attribute-map/attribute-map.utilities.ts:34]
```

**65. `EphemerisService.constructor`** — depth 2 · orphan-root

```text
🚀 EphemerisService.constructor(…): EphemerisService [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:39]
  └─> initializeSwissEphemeris(directory: string): void [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.constants.ts:229]
     ↳ Points the Swiss Ephemeris at its data files at startup.
```

**66. `AspectEdgesService.leapMinutes`** — depth 2 · orphan-root

```text
🚀 AspectEdgesService.leapMinutes(_minute: Moment, margin: number): number [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspect-edges/aspect-edges.service.ts:200]
  └─> BoundarySearchService.getLeapMinutes(distanceDegrees: number, speedDegreesPerDay: number): number [projects/caelundas/caelundas-cli/src/modules/boundary-search/boundary-search.service.ts:233]
     ↳ Minutes a body moving at most `speedDegreesPerDay` surely stays inside a boundary `distanceDegrees` away, with a safety…
```

**67. `AspectEdgesService.leapMinutes`** — depth 2 · orphan-root

```text
🚀 AspectEdgesService.leapMinutes(_minute: Moment, margin: number): number [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspect-edges/aspect-edges.service.ts:244]
  └─> BoundarySearchService.getLeapMinutes(distanceDegrees: number, speedDegreesPerDay: number): number [projects/caelundas/caelundas-cli/src/modules/boundary-search/boundary-search.service.ts:233]
     ↳ Minutes a body moving at most `speedDegreesPerDay` surely stays inside a boundary `distanceDegrees` away, with a safety…
```

**68. `AspectScheduleService.getValue`** — depth 2 · orphan-root

```text
🚀 AspectScheduleService.getValue({ body1, body2 }: { body1: Body; body2: Body; }): ScheduledPair [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspect-schedule/aspect-schedule.service.ts:37]
  └─> EphemerisConstantsService.getMaximumRelativeSpeed(body1: Body, body2: Body): number [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-constants/ephemeris-constants.service.ts:102]
     ↳ The most degrees a day two bodies can close on each other.
```

**69. `flatMap(…)`** — depth 2 · orphan-root

```text
🚀 flatMap(…)(…): { decan: "1" | "2" | "3"; sign: "aquarius" | "aries" | "cancer" | "capricorn" | "gemini" | "leo" | "libra" | "pisces" | "sagittarius" | "scorpio" | "taurus" | "virgo"; }[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/ingresses.constants.ts:61]
  └─> map(…)(…): { decan: "1" | "2" | "3"; sign: "aquarius" | "aries" | "cancer" | "capricorn" | "gemini" | "leo" | "libra" | "pisces" | "sagittarius" | "scorpio" | "taurus" | "virgo"; } [projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/ingresses.constants.ts:62]
```

**70. `flatMap(…)`** — depth 2 · orphan-root

```text
🚀 flatMap(…)(…): { half: "1" | "2"; sign: "aquarius" | "aries" | "cancer" | "capricorn" | "gemini" | "leo" | "libra" | "pisces" | "sagittarius" | "scorpio" | "taurus" | "virgo"; }[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/ingresses.constants.ts:66]
  └─> map(…)(…): { half: "1" | "2"; sign: "aquarius" | "aries" | "cancer" | "capricorn" | "gemini" | "leo" | "libra" | "pisces" | "sagittarius" | "scorpio" | "taurus" | "virgo"; } [projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/ingresses.constants.ts:67]
```

**71. `SignTransitsService.leapMinutes`** — depth 2 · orphan-root

```text
🚀 SignTransitsService.leapMinutes(_minute: Moment, longitude: number): number [projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/modules/sign-transits/sign-transits.service.ts:63]
  └─> BoundarySearchService.getLeapMinutes(distanceDegrees: number, speedDegreesPerDay: number): number [projects/caelundas/caelundas-cli/src/modules/boundary-search/boundary-search.service.ts:233]
     ↳ Minutes a body moving at most `speedDegreesPerDay` surely stays inside a boundary `distanceDegrees` away, with a safety…
```

**72. `IngressesService.getQuietMinutes`** — depth 2 · orphan-root

```text
🚀 IngressesService.getQuietMinutes(…): number [projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/ingresses.service.ts:96]
  └─> EphemerisService.getCoordinateFromEphemeris(…): number [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:218]
     ↳ Safely extracts coordinate data (longitude or latitude) from ephemeris at a timestamp.
```

**73. `TwilightsComposerService.builder`** — depth 2 · orphan-root

```text
🚀 TwilightsComposerService.builder(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/modules/twilights-composer/twilights-composer.service.ts:39]
  └─> TwilightsBuilderService.getAstronomicalTwilightMorningDurationEvent(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/modules/twilights-builder/twilights-builder.service.ts:120]
     ↳ Builds morning astronomical-twilight interval from transition boundaries.
```

**74. `TwilightsComposerService.builder`** — depth 2 · orphan-root

```text
🚀 TwilightsComposerService.builder(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/modules/twilights-composer/twilights-composer.service.ts:49]
  └─> TwilightsBuilderService.getNauticalTwilightMorningDurationEvent(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/modules/twilights-builder/twilights-builder.service.ts:171]
     ↳ Builds morning nautical-twilight interval from transition boundaries.
```

**75. `TwilightsComposerService.builder`** — depth 2 · orphan-root

```text
🚀 TwilightsComposerService.builder(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/modules/twilights-composer/twilights-composer.service.ts:79]
  └─> TwilightsBuilderService.getDaylightDurationEvent(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/modules/twilights-builder/twilights-builder.service.ts:139]
     ↳ Builds daylight interval between civil dawn and civil dusk boundaries.
```

**76. `TwilightsComposerService.builder`** — depth 2 · orphan-root

```text
🚀 TwilightsComposerService.builder(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/modules/twilights-composer/twilights-composer.service.ts:89]
  └─> TwilightsBuilderService.getNauticalTwilightEveningDurationEvent(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/modules/twilights-builder/twilights-builder.service.ts:155]
     ↳ Builds evening nautical-twilight interval from transition boundaries.
```

**77. `TwilightsComposerService.builder`** — depth 2 · orphan-root

```text
🚀 TwilightsComposerService.builder(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/modules/twilights-composer/twilights-composer.service.ts:99]
  └─> TwilightsBuilderService.getAstronomicalTwilightEveningDurationEvent(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/modules/twilights-builder/twilights-builder.service.ts:101]
     ↳ Builds evening astronomical-twilight interval from transition boundaries.
```

**78. `TwilightsService.builder`** — depth 2 · orphan-root

```text
🚀 TwilightsService.builder(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/twilights.service.ts:97]
  └─> TwilightsBuilderService.getNightDurationEvent(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/modules/twilights-builder/twilights-builder.service.ts:187]
     ↳ Builds night interval spanning from astronomical dusk to next astronomical dawn.
```

**79. `DeclinationAspectsEdgesService.leapMinutes`** — depth 2 · orphan-root

```text
🚀 DeclinationAspectsEdgesService.leapMinutes(_minute: Moment, margin: number): number [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/declination-aspects-edges/declination-aspects-edges.service.ts:91]
  └─> BoundarySearchService.getLeapMinutes(distanceDegrees: number, speedDegreesPerDay: number): number [projects/caelundas/caelundas-cli/src/modules/boundary-search/boundary-search.service.ts:233]
     ↳ Minutes a body moving at most `speedDegreesPerDay` surely stays inside a boundary `distanceDegrees` away, with a safety…
```

**80. `PhasesEdgesService.isBoundary`** — depth 2 · orphan-root

```text
🚀 PhasesEdgesService.isBoundary(event: DetectedCalendarEvent): boolean [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/phases-edges/phases-edges.service.ts:250]
  └─> PhasesEdgesService.some(…)(tag: string): boolean [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/phases-edges/phases-edges.service.ts:251]
```

</details>

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `EphemerisCoordinateService.computeCoordinates` | 8 | `EphemerisTimeService.dateToJulianDays`, `EphemerisConstantsService.isCalculatedPoint`, `EphemerisCoordinateService.computeBodyCoordinates`, `EphemerisCoordinateService.computeLunarPerigeeCoordinate`, `EphemerisCoordinateService.isDeepSkyPoint`, `EphemerisCoordinateService.computeDeepSkyCoordinate`, `EphemerisCoordinateService.computeOrbitalPointCoordinate`, `EphemerisCoordinateService.computeRegularCalculatedPointCoordinate` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:95` |
| `EclipseTopocentricService.getTopocentricEvents` | 8 | `EclipseTopocentricService.isInProgressGeocentrically(…)`, `EclipseTopocentricService.isInProgressGeocentrically`, `EclipseTopocentricService.isInProgressGeocentrically(…)`, `EclipseGeometryService.getAllTopocentricSamples`, `EclipseTopocentricService.getSolarTopocentricPhases`, `EclipseTopocentricService.continueSolarOccurrence`, `EclipseTopocentricService.getLunarTopocentricPhases`, `EclipseTopocentricService.buildTopocentricEvents` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/eclipse-topocentric/eclipse-topocentric.service.ts:370` |
| `AnnualSolarCycleEventsService.getAutumnEvents` | 8 | `AnnualSolarCycleEventsService.isAutumnalEquinox`, `AnnualSolarCycleEventsService.buildAutumnalEquinoxEvent`, `AnnualSolarCycleEventsService.isNinthHexadecan`, `AnnualSolarCycleEventsService.buildNinthHexadecanEvent`, `AnnualSolarCycleEventsService.isSamhain`, `AnnualSolarCycleEventsService.buildSamhainEvent`, `AnnualSolarCycleEventsService.isEleventhHexadecan`, `AnnualSolarCycleEventsService.buildEleventhHexadecanEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/annual-solar-cycle/annual-solar-cycle-events.service.ts:60` |

<details>
<summary>786 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `AnnualSolarCycleEventsService.getSpringEvents` | 8 | `AnnualSolarCycleEventsService.isVernalEquinox`, `AnnualSolarCycleEventsService.buildVernalEquinoxEvent`, `AnnualSolarCycleEventsService.isFirstHexadecan`, `AnnualSolarCycleEventsService.buildFirstHexadecanEvent`, `AnnualSolarCycleEventsService.isBeltane`, `AnnualSolarCycleEventsService.buildBeltaneEvent`, `AnnualSolarCycleEventsService.isThirdHexadecan`, `AnnualSolarCycleEventsService.buildThirdHexadecanEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/annual-solar-cycle/annual-solar-cycle-events.service.ts:81` |
| `AnnualSolarCycleEventsService.getSummerEvents` | 8 | `AnnualSolarCycleEventsService.isSummerSolstice`, `AnnualSolarCycleEventsService.buildSummerSolsticeEvent`, `AnnualSolarCycleEventsService.isFifthHexadecan`, `AnnualSolarCycleEventsService.buildFifthHexadecanEvent`, `AnnualSolarCycleEventsService.isLammas`, `AnnualSolarCycleEventsService.buildLammasEvent`, `AnnualSolarCycleEventsService.isSeventhHexadecan`, `AnnualSolarCycleEventsService.buildSeventhHexadecanEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/annual-solar-cycle/annual-solar-cycle-events.service.ts:102` |
| `AnnualSolarCycleEventsService.getWinterEvents` | 8 | `AnnualSolarCycleEventsService.isWinterSolstice`, `AnnualSolarCycleEventsService.buildWinterSolsticeEvent`, `AnnualSolarCycleEventsService.isThirteenthHexadecan`, `AnnualSolarCycleEventsService.buildThirteenthHexadecanEvent`, `AnnualSolarCycleEventsService.isImbolc`, `AnnualSolarCycleEventsService.buildImbolcEvent`, `AnnualSolarCycleEventsService.isFifteenthHexadecan`, `AnnualSolarCycleEventsService.buildFifteenthHexadecanEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/annual-solar-cycle/annual-solar-cycle-events.service.ts:123` |
| `ProgressiveService.getEventsWithEdges` | 8 | `AnnualSolarCycleEdgesService.findEdgeEvents`, `DailyCyclesEdgesService.findEdgeEvents`, `DeclinationAspectsEdgesService.findEdgeEvents`, `EclipsesEdgesService.findEdgeEvents`, `MonthlyLunarCycleEdgesService.findEdgeEvents`, `PhasesEdgesService.findEdgeEvents`, `TwilightsEdgesService.findEdgeEvents`, `BoundarySearchService.withEdgeEvents` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/progressive.service.ts:89` |
| `DetectEventsCommand.run` | 8 | `EphemerisService.verifyFiles`, `InputService.parse`, `DetectEventsCommand.storeByDay`, `ProgressiveService.detect`, `DetectEventsCommand.storeInChunks`, `DetectEventsCommand.storeBoundaries`, `CalendarEventsService.seedKnownAttributes`, `CalendarEventsService.refreshAttributeTrees` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/detect-events.command.ts:106` |
| `AttributePathsService.classifyEvent` | 7 | `AttributePathsService.mappedPaths`, `AttributePathsService.sortBy(…)`, `AttributePathsService.uniqBy(…)`, `AttributePathsService.eclipsePaths`, `AttributePathsService.ingressPaths`, `AttributePathsService.seasonSpanPaths`, `AttributePathsService.timePaths` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/attribute-paths/attribute-paths.service.ts:211` |
| `CompositeAspectsService.detect` | 7 | `CompositeAspectsService.keepCompoundAspects`, `CompositeAspectsService.isUnchanged`, `PolygramAspectsService.detect`, `QuadrupleAspectsService.detect`, `StelliumService.detect`, `TripleAspectsService.detect`, `CompositeAspectsService.compoundEventKey` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/composite-aspects.service.ts:77` |
| `AnnualSolarCycleService.detectProgressive` | 7 | `AnnualSolarCycleService.filter(…)`, `AnnualSolarCycleService.filter(…)`, `AnnualSolarCycleService.filter(…)`, `AnnualSolarCycleService.getAdvancingProgressiveEvents`, `AnnualSolarCycleService.getRetreatingProgressiveEvents`, `AnnualSolarCycleService.sortBy(…)`, `AnnualSolarCycleService.flatMap(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/annual-solar-cycle/annual-solar-cycle.service.ts:220` |
| `InnerPlanetPhaseService.listEveningPhases` | 7 | `PhaseCalculationService.isEastwardConjunction`, `PhaseCalculationService.isEveningRise`, `PhaseCalculationService.isEasternElongation`, `PhaseCalculationService.isEasternBrightest`, `PhaseCalculationService.isEveningSet`, `InnerPlanetPhaseService.map(…)`, `InnerPlanetPhaseService.filter(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/phases/modules/inner-planet-phase/inner-planet-phase.service.ts:74` |
| `InnerPlanetPhaseService.listMorningPhases` | 7 | `PhaseCalculationService.isWestwardConjunction`, `PhaseCalculationService.isMorningRise`, `PhaseCalculationService.isWesternBrightest`, `PhaseCalculationService.isWesternElongation`, `PhaseCalculationService.isMorningSet`, `InnerPlanetPhaseService.map(…)`, `InnerPlanetPhaseService.filter(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/phases/modules/inner-planet-phase/inner-planet-phase.service.ts:88` |
| `MartianPhaseService.detectMartianPhases` | 7 | `PhaseCalculationService.isMorningRise`, `PhaseCalculationService.isMorningSet`, `PhaseCalculationService.isEveningRise`, `PhaseCalculationService.isEveningSet`, `PhaseCalculationService.isOpposition`, `PhaseCalculationService.isWestwardConjunction`, `MartianPhaseService.buildMartianPhaseEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/phases/modules/martian-phase/martian-phase.service.ts:48` |
| `RetrogradesService.flatMap(…)` | 7 | `EphemerisConstantsService.bodyDisplayName`, `RetrogradesService.getEdgeStations`, `RetrogradesService.filter(…)`, `RetrogradesService.filter(…)`, `RetrogradesService.map(…)`, `ProgressiveUtilitiesService.pairProgressiveEvents`, `RetrogradesService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/retrogrades/retrogrades.service.ts:481` |
| `PerfectiveService.ephemerisNeedsFor` | 7 | `PerfectiveService.map(…)`, `PerfectiveService.filter(…)`, `PerfectiveService.filter(…)`, `PerfectiveService.filter(…)`, `PerfectiveService.filter(…)`, `PerfectiveService.some(…)`, `PerfectiveService.filter(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/perfective.service.ts:248` |
| `SkyfieldRowsService.buildSkyfieldRows` | 7 | `SkyfieldRowsService.parseStarCatalog`, `SkyfieldRowsService.traceConstellationEdges`, `SkyfieldRowsService.indexStars`, `SkyfieldRowsService.parseConstellations`, `SkyfieldRowsService.parseConstellationBoundaries`, `SkyfieldRowsService.map(…)`, `SkyfieldRowsService.filter(…)` | `projects/caelundas/caelundas-cli/src/modules/skyfield/modules/skyfield-rows/skyfield-rows.service.ts:204` |
| `AttributeMapService.constructor` | 6 | `AttributeMapService.buildSharedAttributeMap`, `AttributeMapService.buildPlanetaryCycleAttributeMaps`, `AttributeMapService.buildSolarYearAttributeMap`, `AttributeMapService.buildCompoundAspectAttributeMap`, `AttributeMapService.buildLunarPhaseAttributeMap`, `AttributeMapService.buildSimpleAspectAttributeMap` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/attribute-paths/modules/attribute-map/attribute-map.service.ts:64` |
| `AttributeMapService.buildCompoundAspectAttributeMap` | 6 | `AttributeMapService.map(…)`, `AttributeMapService.flatMap(…)`, `AttributeMapService.aspectStages`, `AttributeMapService.map(…)`, `AttributeMapService.map(…)`, `AttributeMapService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/attribute-paths/modules/attribute-map/attribute-map.service.ts:127` |
| `AttributeMapService.buildSolarYearAttributeMap` | 6 | `AttributeMapService.map(…)`, `AttributeMapService.map(…)`, `AttributeMapService.map(…)`, `AttributeMapService.map(…)`, `AttributeMapService.map(…)`, `AttributeMapService.mapValues(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/attribute-paths/modules/attribute-map/attribute-map.service.ts:295` |
| `AttributePathsService.dignityPaths` | 6 | `AttributePathsService.find(…)`, `AttributePathsService.map(…)`, `AttributePathsService.find(…)`, `AttributePathsService.map(…)`, `EphemerisConstantsService.isSign`, `AttributePathsService.find(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/attribute-paths/attribute-paths.service.ts:41` |
| `CalendarEventsService.upsert` | 6 | `CalendarEventsService.openEdges`, `CalendarEventsService.tidyText`, `CalendarEventsService.calendarEventKey`, `AttributePathsService.classifyEvent`, `CalendarEventsService.transaction(…)`, `CalendarEventsService.refreshAttributeTrees` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/calendar-events.service.ts:280` |
| `CalendarEventsService.transaction(…)` | 6 | `AttributesService.resolve`, `CalendarEventsService.flatMap(…)`, `CalendarEventsService.writeRows`, `CalendarEventsService.map(…)`, `CalendarEventsService.replaceAttributeLinks`, `CalendarEventsService.toAttributeLinks` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/calendar-events.service.ts:307` |
| `EclipseClassificationService.getSolarEclipseType` | 6 | `EclipseClassificationService.isInProgress(…)`, `EclipseClassificationService.isInProgress`, `EclipseClassificationService.getClosestApproach(…)`, `EclipseClassificationService.getClosestApproach`, `EclipseClassificationService.getGamma`, `EclipseClassificationService.getUmbralRadius` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/eclipse-classification/eclipse-classification.service.ts:192` |
| `EclipseCalculationService.getGeocentricEvents` | 6 | `EclipseCalculationService.getSolarEclipsePhases`, `EclipseCalculationService.getLunarEclipsePhases`, `EclipseCalculationService.continueOccurrence`, `EclipseClassificationService.getSolarEclipseType`, `EclipseClassificationService.getLunarEclipseType`, `EclipseCalculationService.buildGeocentricEclipseEvents` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/eclipse-calculation/eclipse-calculation.service.ts:170` |
| `IngressesService.detectProgressive` | 6 | `IngressesComposerService.groupSignIngressEventsByBody`, `IngressesComposerService.filterSignIngressEvents`, `IngressesService.flatMap(…)`, `IngressesService.filter(…)`, `IngressesService.flatMap(…)`, `IngressStaysService.detect` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/ingresses.service.ts:144` |
| `RetrogradesService.getStationDirections` | 6 | `RetrogradesService.longitudeAt`, `RetrogradesService.beside`, `RetrogradesService.getNextLongitudes`, `RetrogradesService.getPreviousLongitudes`, `RetrogradesService.isRetrograde`, `RetrogradesService.isDirect` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/retrogrades/retrogrades.service.ts:236` |
| `OrbitalEventsService.detect` | 6 | `RetrogradesService.detect`, `IngressesService.detect`, `OrbitalEventsService.detectLunarCycle`, `AnnualSolarCycleService.detect`, `EphemerisService.getBodyEphemeris`, `OrbitalEventsService.detectPlanetaryPhases` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/orbital-events.service.ts:112` |
| `TwilightsDetectorService.buildDawnEvents` | 6 | `TwilightsDetectorService.isAstronomicalDawn`, `TwilightsBuilderService.buildAstronomicalDawnEvent`, `TwilightsDetectorService.isNauticalDawn`, `TwilightsBuilderService.buildNauticalDawnEvent`, `TwilightsDetectorService.isCivilDawn`, `TwilightsBuilderService.buildCivilDawnEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/modules/twilights-detector/twilights-detector.service.ts:36` |
| `TwilightsDetectorService.buildDuskEvents` | 6 | `TwilightsDetectorService.isCivilDusk`, `TwilightsBuilderService.buildCivilDuskEvent`, `TwilightsDetectorService.isNauticalDusk`, `TwilightsBuilderService.buildNauticalDuskEvent`, `TwilightsDetectorService.isAstronomicalDusk`, `TwilightsBuilderService.buildAstronomicalDuskEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/modules/twilights-detector/twilights-detector.service.ts:58` |
| `EclipsesEdgesService.isUnderway` | 6 | `EphemerisService.computeAllEphemerides`, `EclipseCalculationService.getAllEclipseCoordinates`, `EphemerisService.getBodyEphemeris`, `EclipsesEdgesService.some(…)`, `EclipseGeometryService.getLunarContactGeometry`, `EclipseGeometryService.getSolarContactGeometry` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/eclipses-edges/eclipses-edges.service.ts:105` |
| `PhasesEdgesService.detectAt` | 6 | `EphemerisService.getCoordinateEphemerisByBody`, `EphemerisService.getBodyEphemeris`, `EphemerisService.getIlluminationEphemerisByBody`, `PhasesEdgesService.find(…)`, `PhasesService.getMartianPhaseEvents`, `PhasesService.getInnerPlanetPhaseEvents` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/phases-edges/phases-edges.service.ts:63` |
| `PhasesEdgesService.findElongation` | 6 | `PhasesEdgesService.getVisibility`, `PhasesEdgesService.search`, `PhasesEdgesService.findPeak`, `PhasesEdgesService.find(…)`, `PhasesEdgesService.detectAt`, `BoundarySearchService.clip` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/phases-edges/phases-edges.service.ts:113` |
| `MetricExpressionsService.renderFlowchart` | 6 | `MetricExpressionsService.entriesOfMetric`, `MetricExpressionsService.plainText`, `MetricExpressionsService.map(…)`, `MetricExpressionsService.nodeLines`, `MetricExpressionsService.map(…)`, `MetricExpressionsService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/metric-expressions/metric-expressions.service.ts:228` |
| `AttributeMetadataService.constructor` | 5 | `AttributeMetadataService.bodyValues`, `AttributeMetadataService.focalValues`, `AttributeMetadataService.map(…)`, `rows`, `AttributeMetadataService.flatMap(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/attributes/modules/attribute-metadata/attribute-metadata.service.ts:41` |
| `EphemerisAggregationService.processNonCalculatedPointBodyMinute` | 5 | `EphemerisTimeService.dateToJulianDays`, `EphemerisCoordinateService.getBodyCoordinatesWithDistance`, `EphemerisConstantsService.isHorizonBody`, `EphemerisHorizonService.computeAzimuthElevationForMinute`, `EphemerisPhenomenaService.computePhenoForMinute` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-aggregation/ephemeris-aggregation.service.ts:100` |
| `EphemerisService.computeAllEphemerides` | 5 | `EphemerisService.getAggregationService`, `EphemerisAggregationService.buildEphemerisFeatureSets`, `EphemerisAggregationService.buildEphemerisEntries`, `EphemerisAggregationService.accumulateBodyEphemeris`, `EphemerisAggregationService.entriesToEphemerides` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:99` |
| `ProgressiveAspectService.buildSpans` | 5 | `ProgressiveAspectService.map(…)`, `ProgressiveAspectService.map(…)`, `ProgressiveAspectService.groupBy(…)`, `ProgressiveAspectService.filter(…)`, `ProgressiveAspectService.flatMap(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/progressive-aspect/progressive-aspect.service.ts:39` |
| `AspectEdgesService.buildBoundaryEvent` | 5 | `AspectEdgesService.filter(…)`, `AspectEdgesService.getEphemerisAround`, `AspectEdgesService.clipEphemeris`, `AspectEdgesService.find(…)`, `SimpleAspectsService.detect` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspect-edges/aspect-edges.service.ts:66` |
| `AspectEdgesService.findEdge` | 5 | `AspectEdgesService.getOrbMarginAt`, `AspectEdgesService.every(…)`, `EphemerisConstantsService.getMaximumRelativeSpeed`, `BoundarySearchService.getLimit`, `BoundarySearchService.find` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspect-edges/aspect-edges.service.ts:181` |
| `AspectsService.detectProgressive` | 5 | `AspectEdgesService.complete`, `AspectsService.completeCompounds`, `SimpleAspectsService.detectProgressive`, `AspectsService.filter(…)`, `CompositeAspectsService.detectProgressive` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/aspects.service.ts:258` |
| `EclipseClassificationService.getLunarEclipseType` | 5 | `EclipseClassificationService.isInProgress(…)`, `EclipseClassificationService.isInProgress`, `EclipseClassificationService.getClosestApproach(…)`, `EclipseClassificationService.getClosestApproach`, `EclipseGeometryService.getDiscAngles` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/eclipse-classification/eclipse-classification.service.ts:153` |
| `EclipseEventService.getProgressiveEventsForFrame` | 5 | `EclipseEventService.filter(…)`, `EclipseEventService.filter(…)`, `EclipseEventService.filter(…)`, `ProgressiveUtilitiesService.pairProgressiveEvents`, `EclipseEventService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/eclipse-event/eclipse-event.service.ts:117` |
| `IngressStaysService.getChangeMinutes` | 5 | `EphemerisConstantsService.bodyDisplayName`, `IngressStaysService.filter(…)`, `IngressStaysService.map(…)`, `IngressStaysService.uniqBy(…)`, `IngressStaysService.sortBy(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/modules/ingress-stays/ingress-stays.service.ts:108` |
| `IngressStaysService.getStays` | 5 | `SignTransitsService.getZoneEntry`, `SignTransitsService.getZoneExit`, `IngressStaysService.map(…)`, `IngressStaysService.filter(…)`, `IngressStaysService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/modules/ingress-stays/ingress-stays.service.ts:134` |
| `IngressesService.buildWindowSpansForBody` | 5 | `SignTransitsService.getEntry`, `IngressesComposerService.buildProgressiveSpansForBody`, `EphemerisConstantsService.bodyDisplayName`, `IngressesComposerService.buildSignEntryEvent`, `SignTransitsService.getExit` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/ingresses.service.ts:65` |
| `IngressesService.getDecanIngressEvents` | 5 | `EphemerisService.getBodyEphemeris`, `IngressesComposerService.getLongitudes`, `IngressesComposerService.isSignIngress`, `IngressesComposerService.isDecanIngress`, `IngressesComposerService.buildDecanIngressEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/ingresses.service.ts:187` |
| `TwilightsService.detectProgressive` | 5 | `TwilightsService.filter(…)`, `TwilightsService.getEventsByTag`, `TwilightsComposerService.buildDawnProgressiveEvents`, `TwilightsComposerService.buildDuskProgressiveEvents`, `TwilightsComposerService.pairAndBuild` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/twilights.service.ts:67` |
| `PerfectiveService.detectDayEvents` | 5 | `EphemerisService.getEphemerides`, `PerfectiveService.ephemerisNeedsFor`, `AspectsService.seed`, `DatetimeService.generateMinutes`, `PerfectiveService.detectMinuteEvents` | `projects/caelundas/caelundas-cli/src/modules/perfective/perfective.service.ts:70` |
| `StelliumService.composeStelliums` | 5 | `StelliumService.findStelliumsByKey`, `StelliumService.map(…)`, `StelliumService.missingFrom`, `StelliumService.map(…)`, `StelliumService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/stellium/stellium.service.ts:83` |
| `StelliumService.extendCliques` | 5 | `StelliumService.maxBy(…)`, `StelliumService.neighborsOf`, `StelliumService.filter(…)`, `StelliumService.filter(…)`, `StelliumService.filter(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/stellium/stellium.service.ts:149` |
| `TripleAspectsDetectorService.composeTSquares` | 5 | `AspectGraphService.unionAspectBodies`, `TripleAspectsDetectorService.groupAspectsByType`, `TripleAspectsDetectorService.canonicalPair`, `TripleAspectsComposerService.findBodiesWithAspectTo`, `TripleAspectsDetectorService.checkTSquareFocalBody` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/triple-aspects/modules/triple-aspects-detector/triple-aspects-detector.service.ts:332` |
| `TripleAspectsDetectorService.composeYods` | 5 | `AspectGraphService.unionAspectBodies`, `TripleAspectsDetectorService.groupAspectsByType`, `TripleAspectsDetectorService.canonicalPair`, `TripleAspectsComposerService.findBodiesWithAspectTo`, `TripleAspectsDetectorService.checkYodApexBody` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/triple-aspects/modules/triple-aspects-detector/triple-aspects-detector.service.ts:387` |
| `TripleAspectsService.detect` | 5 | `TripleAspectsDetectorService.composeTSquares`, `TripleAspectsDetectorService.composeYods`, `TripleAspectsDetectorService.composeGrandTrines`, `TripleAspectsService.flatMap(…)`, `CompoundShapesService.detect` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/triple-aspects/triple-aspects.service.ts:37` |
| `MetricExpressionsService.nodeLines` | 5 | `MetricExpressionsService.filter(…)`, `MetricExpressionsService.reference`, `MetricExpressionsService.map(…)`, `MetricExpressionsService.map(…)`, `MetricExpressionsService.filter(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/metric-expressions/metric-expressions.service.ts:150` |
| `AttributeMapService.buildSimpleAspectAttributeMap` | 4 | `AttributeMapService.aspectStages`, `AttributeMapService.map(…)`, `AttributeMapService.map(…)`, `AttributeMapService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/attribute-paths/modules/attribute-map/attribute-map.service.ts:261` |
| `AttributesService.ensurePath` | 4 | `AttributesService.pathNodes`, `AttributePathsService.attributeNodeKey`, `AttributesService.saveNode`, `AttributesService.syncFields` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/attributes/attributes.service.ts:68` |
| `AttributesService.pathNodes` | 4 | `AttributeMetadataService.rootOf`, `AttributeMetadataService.rootFields`, `AttributePathsService.attributeSlugPath`, `AttributeMetadataService.attributeFields` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/attributes/attributes.service.ts:94` |
| `AttributesService.resolve` | 4 | `GraphRepository.findConnectedComponents`, `AttributesService.recordGraph`, `AttributePathsService.attributePathKey`, `AttributesService.ensurePath` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/attributes/attributes.service.ts:201` |
| `EphemerisPhenomenaService.computeIlluminationForBody` | 4 | `EphemerisConstantsService.getSwissEphemerisConstantForBody`, `EphemerisTimeService.generateMinutes`, `EphemerisTimeService.dateToJulianDays`, `EphemerisConstantsService.assertSwissEphemerisResult` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-phenomena/ephemeris-phenomena.service.ts:48` |
| `EphemerisAggregationService.accumulateBodyEphemeris` | 4 | `EphemerisConstantsService.isCalculatedPoint`, `EphemerisCoordinateService.computeBodyMinutes`, `EphemerisConstantsService.getSwissEphemerisConstantForBody`, `EphemerisAggregationService.computeNonCalculatedPointBodyMinutes` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-aggregation/ephemeris-aggregation.service.ts:154` |
| `ProgressiveAspectService.flatMap(…)` | 4 | `ProgressiveAspectService.labelsOf`, `ProgressiveAspectService.map(…)`, `ProgressiveUtilitiesService.pairProgressiveEvents`, `ProgressiveAspectService.withTag` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/progressive-aspect/progressive-aspect.service.ts:62` |
| `AspectEdgesService.clipEphemeris` | 4 | `EphemerisService.getBodyEphemeris`, `EphemerisService.getCoordinateFromEphemeris`, `AspectEdgesService.find(…)`, `AspectEdgesService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspect-edges/aspect-edges.service.ts:106` |
| `AspectEdgesService.complete` | 4 | `AspectEdgesService.getEphemerisAround`, `SimpleAspectsService.detectActive`, `AspectEdgesService.flatMap(…)`, `AspectEdgesService.groupBoundaries` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspect-edges/aspect-edges.service.ts:386` |
| `AspectsService.detectCompoundEdges` | 4 | `AspectsService.groupBy(…)`, `AspectsService.filter(…)`, `AspectsService.flatMap(…)`, `AspectsService.toSorted(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/aspects.service.ts:101` |
| `DailyCyclesService.getMoonriseAndLunarZenithEvents` | 4 | `DailyCyclesBuilderService.isRise`, `DailyCyclesBuilderService.buildMoonriseEvent`, `MathService.isMaximum`, `DailyCyclesBuilderService.buildLunarZenithEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles.service.ts:40` |
| `DailyCyclesService.getMoonsetAndLunarNadirEvents` | 4 | `DailyCyclesBuilderService.isSet`, `DailyCyclesBuilderService.buildMoonsetEvent`, `MathService.isMinimum`, `DailyCyclesBuilderService.buildLunarNadirEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles.service.ts:57` |
| `DailyCyclesService.getSunriseAndSolarZenithEvents` | 4 | `DailyCyclesBuilderService.isRise`, `DailyCyclesBuilderService.buildSunriseEvent`, `MathService.isMaximum`, `DailyCyclesBuilderService.buildSolarZenithEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles.service.ts:74` |
| `DailyCyclesService.getSunsetAndSolarNadirEvents` | 4 | `DailyCyclesBuilderService.isSet`, `DailyCyclesBuilderService.buildSunsetEvent`, `MathService.isMinimum`, `DailyCyclesBuilderService.buildSolarNadirEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles.service.ts:91` |
| `EclipseTopocentricService.getClosestVisibleApproach` | 4 | `EclipseGeometryService.getTopocentricSample`, `EclipseGeometryService.getTopocentricSolarContactGeometry`, `EclipseTopocentricService.getVisibilityMargin`, `EclipseTopocentricService.getClosestApproach` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/eclipse-topocentric/eclipse-topocentric.service.ts:191` |
| `EclipseTopocentricService.getSolarTopocentricPhases` | 4 | `EclipseGeometryService.getTopocentricSolarContactGeometry`, `EclipseTopocentricService.getVisiblePhases`, `EclipseTopocentricService.getVisibilityMargin`, `MathService.isMinimum` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/eclipse-topocentric/eclipse-topocentric.service.ts:331` |
| `EclipseCalculationService.getContactPhases` | 4 | `MathService.crossesUpwardNearCurrent`, `EclipseCalculationService.values(…)`, `EclipseCalculationService.values`, `EclipseCalculationService.values(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/eclipse-calculation/eclipse-calculation.service.ts:115` |
| `EclipseCalculationService.getSolarEclipsePhases` | 4 | `EclipseGeometryService.getSolarContactGeometry`, `MathService.isMinimum`, `EclipseClassificationService.getSolarGamma`, `EclipseCalculationService.getContactPhases` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/eclipse-calculation/eclipse-calculation.service.ts:249` |
| `AnnualSolarCycleService.getPointSpanEvents` | 4 | `AnnualSolarCycleService.filter(…)`, `AnnualSolarCycleService.sortBy(…)`, `AnnualSolarCycleService.filter(…)`, `AnnualSolarCycleService.flatMap(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/annual-solar-cycle/annual-solar-cycle.service.ts:114` |
| `AnnualSolarCycleService.getSolarApsisEvents` | 4 | `AnnualSolarCycleService.getSolarDistanceSpeeds`, `AnnualSolarCycleService.getNearestApsisMinute`, `AnnualSolarCycleEventsService.buildAphelionEvent`, `AnnualSolarCycleEventsService.buildPerihelionEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/annual-solar-cycle/annual-solar-cycle.service.ts:281` |
| `IngressesService.getQuietMinutes` | 4 | `EphemerisService.getCoordinateFromEphemeris`, `EphemerisService.getBodyEphemeris`, `BoundarySearchService.getLeapMinutes`, `IngressesService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/ingresses.service.ts:96` |
| `IngressesService.detect` | 4 | `IngressesService.listDueBodies`, `IngressesService.getSignIngressEvents`, `IngressesService.getDecanIngressEvents`, `IngressesService.getPeakIngressEvents` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/ingresses.service.ts:124` |
| `IngressesService.getPeakIngressEvents` | 4 | `EphemerisService.getBodyEphemeris`, `IngressesComposerService.getLongitudes`, `IngressesComposerService.isPeakIngress`, `IngressesComposerService.buildPeakIngressEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/ingresses.service.ts:250` |
| `IngressesService.getSignIngressEvents` | 4 | `EphemerisService.getBodyEphemeris`, `IngressesComposerService.getLongitudes`, `IngressesComposerService.isSignIngress`, `IngressesComposerService.buildSignIngressEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/ingresses.service.ts:309` |
| `MonthlyLunarCycleService.detectProgressive` | 4 | `MonthlyLunarCycleService.filter(…)`, `MonthlyLunarCycleService.sortBy(…)`, `MonthlyLunarCycleService.getMonthlyLunarCycleProgressiveEvent`, `MonthlyLunarCycleService.getApsisProgressiveEvents` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/monthly-lunar-cycle/monthly-lunar-cycle.service.ts:296` |
| `ElongationSpansService.flatMap(…)` | 4 | `ElongationSpansService.filter(…)`, `ElongationSpansService.map(…)`, `ProgressiveUtilitiesService.pairProgressiveEvents`, `ElongationSpansService.withTag` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/phases/modules/elongation-spans/elongation-spans.service.ts:88` |
| `InnerPlanetPhaseService.getInnerPlanetPhaseEvents` | 4 | `PhaseCalculationService.gatherPhaseParameters`, `InnerPlanetPhaseService.map(…)`, `InnerPlanetPhaseService.listMorningPhases`, `InnerPlanetPhaseService.listEveningPhases` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/phases/modules/inner-planet-phase/inner-planet-phase.service.ts:136` |
| `RetrogradesService.findStation` | 4 | `RetrogradesService.isRetrogradeAt`, `BoundarySearchService.getLimit`, `BoundarySearchService.find`, `RetrogradesService.scanForStation` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/retrogrades/retrogrades.service.ts:81` |
| `RetrogradesService.isRetrogradeAt` | 4 | `EphemerisService.getBodyEphemeris`, `EphemerisService.getCoordinateEphemerisByBody`, `EphemerisService.getCoordinateFromEphemeris`, `MathService.normalizeForComparison` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/retrogrades/retrogrades.service.ts:364` |
| `PerfectiveService.detectMinuteEvents` | 4 | `AspectsService.detect`, `DeclinationAspectsService.detect`, `PerfectiveService.detectObservationalEvents`, `OrbitalEventsService.detect` | `projects/caelundas/caelundas-cli/src/modules/perfective/perfective.service.ts:116` |
| `PerfectiveService.detectObservationalEvents` | 4 | `EclipsesService.detect`, `EphemerisService.getBodyEphemeris`, `DailyCyclesService.detect`, `TwilightsService.detect` | `projects/caelundas/caelundas-cli/src/modules/perfective/perfective.service.ts:145` |
| `ProgressiveService.detect` | 4 | `ProgressiveService.getSweepWindow`, `ProgressiveService.getEventsWithEdges`, `ProgressiveService.flatMap(…)`, `ProgressiveService.filter(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/progressive.service.ts:164` |
| `QuadrupleAspectsBaseService.checkGrandCrossPattern` | 4 | `QuadrupleAspectsBaseService.groupAspectsByType`, `QuadrupleAspectsBaseService.haveAspect`, `QuadrupleAspectsBaseService.buildGrandCrossOppositeMap`, `QuadrupleAspectsBaseService.verifyGrandCrossSquares` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quadruple-aspects/modules/quadruple-aspects-base/quadruple-aspects-base.service.ts:127` |
| `QuadrupleAspectsComposerService.composeKites` | 4 | `AspectGraphService.unionAspectBodies`, `QuadrupleAspectsBaseService.groupAspectsByType`, `AspectGraphService.findTriangles`, `QuadrupleAspectsComposerService.collectKiteEventsForGrandTrine` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quadruple-aspects/modules/quadruple-aspects-composer/quadruple-aspects-composer.service.ts:180` |
| `QuadrupleAspectsComposerService.tryBuildGrandCross` | 4 | `AspectGraphService.canonicalBodyOrder`, `QuadrupleAspectsBaseService.buildGrandCrossOppositeMap`, `QuadrupleAspectsBaseService.verifyGrandCrossSquares`, `QuadrupleAspectsComposerService.resolveGrandCrossEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quadruple-aspects/modules/quadruple-aspects-composer/quadruple-aspects-composer.service.ts:324` |
| `QuadrupleAspectsComposerService.tryBuildKite` | 4 | `QuadrupleAspectsComposerService.involvesBody`, `QuadrupleAspectsBaseService.getOtherBody`, `QuadrupleAspectsBaseService.haveAspect`, `QuadrupleAspectsComposerService.resolveKiteEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quadruple-aspects/modules/quadruple-aspects-composer/quadruple-aspects-composer.service.ts:370` |
| `QuadrupleAspectsService.detect` | 4 | `QuadrupleAspectsComposerService.composeGrandCrosses`, `QuadrupleAspectsComposerService.composeKites`, `QuadrupleAspectsService.flatMap(…)`, `CompoundShapesService.detect` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quadruple-aspects/quadruple-aspects.service.ts:39` |
| `StelliumService.findStelliumCliques` | 4 | `StelliumService.buildConjunctionNeighbors`, `StelliumService.extendCliques`, `StelliumService.map(…)`, `StelliumService.filter(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/stellium/stellium.service.ts:187` |
| `StelliumService.findStelliumsByKey` | 4 | `StelliumService.groupAspectsByType`, `AspectGraphService.unionAspectBodies`, `StelliumService.map(…)`, `StelliumService.findStelliumCliques` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/stellium/stellium.service.ts:205` |
| `StelliumService.detectProgressive` | 4 | `StelliumService.filter(…)`, `StelliumService.groupBy(…)`, `ProgressiveUtilitiesService.pairCompoundBoundaries`, `StelliumService.buildProgressiveStelliumEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/stellium/stellium.service.ts:283` |
| `TripleAspectsComposerService.buildProgressiveBodiesMeta` | 4 | `TripleAspectsComposerService.map(…)`, `TripleAspectsComposerService.filter(…)`, `TripleAspectsComposerService.resolveAspectType`, `TripleAspectsComposerService.resolveProgressiveMeta` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/triple-aspects/modules/triple-aspects-composer/triple-aspects-composer.service.ts:57` |
| `TripleAspectsDetectorService.composeGrandTrines` | 4 | `AspectGraphService.unionAspectBodies`, `TripleAspectsDetectorService.groupAspectsByType`, `AspectGraphService.findTriangles`, `TripleAspectsDetectorService.checkGrandTrineTriplet` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/triple-aspects/modules/triple-aspects-detector/triple-aspects-detector.service.ts:296` |
| `EclipsesEdgesService.findEdgeEvents` | 4 | `EclipsesEdgesService.map(…)`, `EclipsesEdgesService.filter(…)`, `EclipsesEdgesService.flatMap(…)`, `EclipsesEdgesService.filter(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/eclipses-edges/eclipses-edges.service.ts:148` |
| `MetricExpressionsService.nodeOf` | 4 | `MetricExpressionsService.measureNodeOf`, `MetricExpressionsService.metricNodeOf`, `MetricExpressionsService.map(…)`, `MetricExpressionsService.toSorted(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/metric-expressions/metric-expressions.service.ts:178` |
| `MetricExpressionsService.renderTable` | 4 | `MetricExpressionsService.map(…)`, `MetricExpressionsService.line`, `MetricExpressionsService.map(…)`, `MetricExpressionsService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/metric-expressions/metric-expressions.service.ts:266` |
| `MetricExpressionsService.renderMetricExpressionsBlock` | 4 | `MetricExpressionsService.map(…)`, `MetricExpressionsService.renderTable`, `MetricExpressionsService.map(…)`, `MetricExpressionsService.flatMap(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/metric-expressions/metric-expressions.service.ts:356` |
| `MetricExpressionsService.sync` | 4 | `MetricExpressionsService.readCurrent`, `MetricExpressionsService.spliceMetricExpressionsMarkdown`, `MetricExpressionsService.read`, `MetricExpressionsCheckError.constructor` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/metric-expressions/metric-expressions.service.ts:420` |
| `SkyfieldRowsService.findStar` | 4 | `SkyfieldRowsService.toBand`, `SkyfieldRowsService.flatMap(…)`, `SkyfieldRowsService.toSorted(…)`, `SkyfieldRowsService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/skyfield/modules/skyfield-rows/skyfield-rows.service.ts:241` |
| `SkyfieldService.ingest` | 4 | `SkyfieldRowsService.buildSkyfieldRows`, `SkyfieldSourcesService.read`, `SkyfieldService.transaction(…)`, `SkyfieldService.reduce(…)` | `projects/caelundas/caelundas-cli/src/modules/skyfield/skyfield.service.ts:98` |
| `AttributeMapService.buildSharedAttributeMap` | 3 | `AttributeMapService.map(…)`, `AttributeMapService.map(…)`, `AttributeMapService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/attribute-paths/modules/attribute-map/attribute-map.service.ts:235` |
| `AttributeMapService.map(…)` | 3 | `AttributeMapService.aspectValues`, `AttributeMapService.aspectType`, `AttributeMapService.natureAndHarmonic` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/attribute-paths/modules/attribute-map/attribute-map.service.ts:274` |
| `flatMap(…)` | 3 | `family`, `byLastWord`, `filter(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/attributes/modules/attribute-metadata/attribute-metadata-cycles.constants.ts:157` |
| `EphemerisDownloadService.download` | 3 | `EphemerisDownloadService.resolveEphemerisDirectory`, `EphemerisDownloadService.isEphemerisFilePresent`, `EphemerisDownloadService.fetchFile` | `projects/caelundas/caelundas-cli/src/modules/ephemeris-download/ephemeris-download.service.ts:86` |
| `EphemerisCoordinateService.computeBodyMinutes` | 3 | `EphemerisTimeService.generateMinutes`, `EphemerisTimeService.toEphemerisTimestamp`, `EphemerisCoordinateService.once(…)` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:246` |
| `EphemerisCoordinateService.computeDistanceForBody` | 3 | `EphemerisTimeService.generateMinutes`, `EphemerisTimeService.dateToJulianDays`, `EphemerisCoordinateService.computeBodyCoordinates` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:270` |
| `EphemerisHorizonService.computeAzimuthElevationForBody` | 3 | `EphemerisTimeService.generateMinutes`, `EphemerisTimeService.dateToJulianDays`, `EphemerisHorizonService.computeAzimuthElevationForMinute` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-horizon/ephemeris-horizon.service.ts:43` |
| `EphemerisService.getAzimuthElevationEphemerisByBody` | 3 | `EphemerisHorizonService.computeAzimuthElevationForBody`, `EphemerisService.getHorizonService`, `EphemerisAggregationService.entriesToRecord` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:150` |
| `EphemerisService.getCoordinateEphemerisByBody` | 3 | `EphemerisCoordinateService.computeBodyMinutes`, `EphemerisService.getCoordinateService`, `EphemerisAggregationService.entriesToRecord` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:194` |
| `EphemerisService.getDistanceEphemerisByBody` | 3 | `EphemerisCoordinateService.computeDistanceForBody`, `EphemerisService.getCoordinateService`, `EphemerisAggregationService.entriesToRecord` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:245` |
| `EphemerisService.getIlluminationEphemerisByBody` | 3 | `EphemerisPhenomenaService.computeIlluminationForBody`, `EphemerisService.getPhenomenaService`, `EphemerisAggregationService.entriesToRecord` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:323` |
| `BoundarySearchService.find` | 3 | `BoundarySearchService.read`, `BoundarySearchService.getNextProbe`, `BoundarySearchService.narrow` | `projects/caelundas/caelundas-cli/src/modules/boundary-search/boundary-search.service.ts:152` |
| `BoundarySearchService.flatMap(…)` | 3 | `BoundarySearchService.findBeyondLimit`, `BoundarySearchService.detectBoundary`, `BoundarySearchService.clip` | `projects/caelundas/caelundas-cli/src/modules/boundary-search/boundary-search.service.ts:214` |
| `ProgressiveUtilitiesService.pairCompoundBoundaries` | 3 | `ProgressiveUtilitiesService.filter(…)`, `ProgressiveUtilitiesService.pairProgressiveEvents`, `ProgressiveUtilitiesService.boundariesFor` | `projects/caelundas/caelundas-cli/src/modules/progressive-utilities/progressive-utilities.service.ts:73` |
| `AspectEdgesService.findNearestJoin` | 3 | `AspectEdgesService.every(…)`, `AspectEdgesService.map(…)`, `BoundarySearchService.find` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspect-edges/aspect-edges.service.ts:218` |
| `AspectEdgesService.parseBoundary` | 3 | `AspectEdgesService.getBodies`, `AspectEdgesService.find(…)`, `AspectEdgesService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspect-edges/aspect-edges.service.ts:351` |
| `AspectEdgesService.findJoins` | 3 | `AspectEdgesService.flatMap(…)`, `AspectEdgesService.flatMap(…)`, `AspectEdgesService.filter(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspect-edges/aspect-edges.service.ts:414` |
| `AspectEdgesService.flatMap(…)` | 3 | `AspectEdgesService.getBodies`, `AspectEdgesService.findNearestJoin`, `AspectEdgesService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspect-edges/aspect-edges.service.ts:420` |
| `AspectScheduleService.getQuietMinutes` | 3 | `AspectScheduleService.getQuietMinutes`, `MathService.getAngle`, `AspectScheduleService.longitudeOf` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspect-schedule/aspect-schedule.service.ts:87` |
| `AspectsService.flatMap(…)` | 3 | `AspectsService.computeAspectBodies`, `AspectsService.some(…)`, `CompositeAspectsService.detect` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/aspects.service.ts:119` |
| `AspectsService.parseSimpleAspectEvent` | 3 | `AspectsService.map(…)`, `AspectsService.extractEventBodies`, `AspectsService.find(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/aspects.service.ts:169` |
| `AspectsService.computeAspectBodies` | 3 | `AspectsService.map(…)`, `AspectsService.map(…)`, `AspectsService.applyEventToMap` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/aspects.service.ts:200` |
| `AspectsService.detect` | 3 | `AspectsService.detectSimpleAspects`, `AspectsService.computeAspectBodies`, `CompositeAspectsService.detect` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/aspects.service.ts:221` |
| `DeclinationAspectsService.flatMap(…)` | 3 | `DeclinationAspectsService.detectPhase`, `DeclinationAspectsService.getOffset`, `DeclinationAspectsService.buildEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/declination-aspects/declination-aspects.service.ts:130` |
| `DeclinationAspectsService.map(…)` | 3 | `EphemerisService.getBodyEphemeris`, `MathService.getDeclination`, `DeclinationAspectsService.coordinate` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/declination-aspects/declination-aspects.service.ts:171` |
| `DailyCyclesService.detectProgressive` | 3 | `DailyCyclesService.sortBy(…)`, `DailyCyclesService.filter(…)`, `DailyCyclesService.flatMap(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles.service.ts:152` |
| `DailyCyclesService.getDailyLunarCycleEvents` | 3 | `DailyCyclesService.getWindows`, `DailyCyclesService.getMoonriseAndLunarZenithEvents`, `DailyCyclesService.getMoonsetAndLunarNadirEvents` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles.service.ts:198` |
| `DailyCyclesService.getDailySolarCycleEvents` | 3 | `DailyCyclesService.getWindows`, `DailyCyclesService.getSunriseAndSolarZenithEvents`, `DailyCyclesService.getSunsetAndSolarNadirEvents` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles.service.ts:219` |
| `EclipseGeometryService.getLunarContactGeometry` | 3 | `EclipseGeometryService.getDiscAngles`, `EclipseGeometryService.getAngularSeparation`, `EclipseGeometryService.getAntisolarPoint` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/eclipse-geometry/eclipse-geometry.service.ts:270` |
| `EclipseGeometryService.getSolarContactGeometry` | 3 | `EclipseGeometryService.getDiscAngles`, `EclipseGeometryService.getAngularSeparation`, `EclipseGeometryService.getSunPosition` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/eclipse-geometry/eclipse-geometry.service.ts:296` |
| `EclipseCalculationService.getLunarEclipsePhases` | 3 | `EclipseGeometryService.getLunarContactGeometry`, `MathService.isMinimum`, `EclipseCalculationService.getContactPhases` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/eclipse-calculation/eclipse-calculation.service.ts:226` |
| `EclipsesService.detect` | 3 | `EclipseCalculationService.getAllEclipseCoordinates`, `EclipseCalculationService.getGeocentricEvents`, `EclipseCalculationService.getTopocentricEventsForDetect` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/eclipses.service.ts:42` |
| `AnnualSolarCycleService.flatMap(…)` | 3 | `AnnualSolarCycleService.find(…)`, `AnnualSolarCycleService.some(…)`, `AnnualSolarCycleService.getPointSpanEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/annual-solar-cycle/annual-solar-cycle.service.ts:124` |
| `AnnualSolarCycleService.getAnnualSolarCycleEvents` | 3 | `EphemerisService.getCoordinateFromEphemeris`, `AnnualSolarCycleEventsService.getVernalToAutumnalEvents`, `AnnualSolarCycleEventsService.getAutumnalToVernalEvents` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/annual-solar-cycle/annual-solar-cycle.service.ts:246` |
| `SignTransitsService.getZoneEntry` | 3 | `SignTransitsService.getZoneAt`, `SignTransitsService.findBoundary`, `BoundarySearchService.getLimit` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/modules/sign-transits/sign-transits.service.ts:132` |
| `SignTransitsService.getZoneExit` | 3 | `SignTransitsService.findBoundary`, `SignTransitsService.getZoneAt`, `BoundarySearchService.getLimit` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/modules/sign-transits/sign-transits.service.ts:168` |
| `IngressStaysService.flatMap(…)` | 3 | `IngressStaysService.map(…)`, `IngressStaysService.getStays`, `IngressStaysService.getChangeMinutes` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/modules/ingress-stays/ingress-stays.service.ts:182` |
| `IngressesComposerService.buildDecanIngressEventObject` | 3 | `IngressesComposerService.getSign`, `IngressesComposerService.resolveDecan`, `EphemerisConstantsService.bodyDisplayName` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/modules/ingresses-composer/ingresses-composer.service.ts:105` |
| `IngressesComposerService.extractSignAndBodyFromTags` | 3 | `IngressesComposerService.find(…)`, `EphemerisConstantsService.bodyFromDisplayName`, `EphemerisConstantsService.isSign` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/modules/ingresses-composer/ingresses-composer.service.ts:253` |
| `LunarApsidesService.detect` | 3 | `LunarApsidesService.getRadialSpeed`, `LunarApsidesService.isApsis`, `LunarApsidesService.buildApsisEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/monthly-lunar-cycle/modules/lunar-apsides/lunar-apsides.service.ts:124` |
| `MonthlyLunarCycleService.extractLunarPhaseFromTags` | 3 | `MonthlyLunarCycleService.map(…)`, `MonthlyLunarCycleService.find(…)`, `EphemerisConstantsService.isLunarPhase` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/monthly-lunar-cycle/monthly-lunar-cycle.service.ts:66` |
| `MonthlyLunarCycleService.getApsisProgressiveEvents` | 3 | `MonthlyLunarCycleService.sortBy(…)`, `MonthlyLunarCycleService.filter(…)`, `MonthlyLunarCycleService.flatMap(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/monthly-lunar-cycle/monthly-lunar-cycle.service.ts:98` |
| `PhaseCalculationService.gatherCurrentEphemeris` | 3 | `PhaseCalculationService.gatherPositions`, `EphemerisService.getMagnitudeFromEphemeris`, `EphemerisService.getPhaseAngleFromEphemeris` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/phases/modules/phase-calculation/phase-calculation.service.ts:126` |
| `PhaseCalculationService.gatherPhaseParameters` | 3 | `PhaseCalculationService.gatherCurrentEphemeris`, `PhaseCalculationService.gatherMarginEphemeris`, `PhaseCalculationService.gatherPositions` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/phases/modules/phase-calculation/phase-calculation.service.ts:195` |
| `InnerPlanetPhaseService.flatMap(…)` | 3 | `InnerPlanetPhaseService.map(…)`, `ProgressiveUtilitiesService.pairProgressiveEvents`, `PhaseCalculationService.filterByTag` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/phases/modules/inner-planet-phase/inner-planet-phase.service.ts:111` |
| `PhasesService.detectProgressive` | 3 | `PhasesService.filter(…)`, `InnerPlanetPhaseService.detectProgressive`, `ElongationSpansService.detectProgressive` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/phases/phases.service.ts:44` |
| `RetrogradesService.scanForStation` | 3 | `EphemerisService.getBodyEphemeris`, `EphemerisService.getCoordinateEphemerisByBody`, `RetrogradesService.getStationDirections` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/retrogrades/retrogrades.service.ts:393` |
| `OrbitalEventsService.detectLunarCycle` | 3 | `MonthlyLunarCycleService.detect`, `EphemerisService.getBodyEphemeris`, `MonthlyLunarCycleService.detectApsides` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/orbital-events.service.ts:40` |
| `OrbitalEventsService.detectPlanetaryPhases` | 3 | `EphemerisService.getBodyEphemeris`, `PhasesService.getMartianPhaseEvents`, `OrbitalEventsService.flatMap(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/orbital-events.service.ts:68` |
| `ProgressiveService.tagSpanBoundaries` | 3 | `ProgressiveService.map(…)`, `ProgressiveService.map(…)`, `ProgressiveService.filter(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/progressive.service.ts:228` |
| `ProgressiveService.filter(…)` | 3 | `ProgressiveService.isInstant`, `ProgressiveService.hasAnyTag`, `ProgressiveService.some(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/progressive.service.ts:238` |
| `CompoundShapesService.candidatesFor` | 3 | `CompoundShapesService.find(…)`, `CompoundShapesService.map(…)`, `CompoundShapesService.filter(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/compound-shapes/compound-shapes.service.ts:54` |
| `CompoundShapesService.placeNextPosition` | 3 | `CompoundShapesService.placementKey`, `CompoundShapesService.candidatesFor`, `CompoundShapesService.holdsUpTo` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/compound-shapes/compound-shapes.service.ts:113` |
| `CompoundShapesService.detect` | 3 | `AspectGraphService.unionAspectBodies`, `CompoundShapesService.buildAdjacency`, `CompoundShapesService.flatMap(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/compound-shapes/compound-shapes.service.ts:150` |
| `PolygramAspectsService.flatMap(…)` | 3 | `PolygramAspectsService.flatMap(…)`, `PolygramAspectsService.groupBy(…)`, `PolygramAspectsService.filter(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/polygram-aspects/polygram-aspects.service.ts:83` |
| `QuadrupleAspectsBaseService.getQuadrupleAspectEvent` | 3 | `EphemerisConstantsService.bodyDisplayName`, `QuadrupleAspectsBaseService.buildQuadrupleAspectDescription`, `QuadrupleAspectsBaseService.makeQuadrupleAspectTags` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quadruple-aspects/modules/quadruple-aspects-base/quadruple-aspects-base.service.ts:227` |
| `QuadrupleAspectsComposerService.collectProgressiveEventsFromGroup` | 3 | `QuadrupleAspectsBaseService.makeProgressiveGroupKey`, `ProgressiveUtilitiesService.pairCompoundBoundaries`, `QuadrupleAspectsBaseService.buildProgressiveEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quadruple-aspects/modules/quadruple-aspects-composer/quadruple-aspects-composer.service.ts:113` |
| `QuadrupleAspectsComposerService.composeGrandCrosses` | 3 | `AspectGraphService.unionAspectBodies`, `QuadrupleAspectsBaseService.groupAspectsByType`, `QuadrupleAspectsComposerService.collectGrandCrossesForOpp1` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quadruple-aspects/modules/quadruple-aspects-composer/quadruple-aspects-composer.service.ts:140` |
| `QuadrupleAspectsService.detectProgressive` | 3 | `QuadrupleAspectsService.filter(…)`, `QuadrupleAspectsService.groupBy(…)`, `QuadrupleAspectsComposerService.collectProgressiveEventsFromGroup` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quadruple-aspects/quadruple-aspects.service.ts:72` |
| `TripleAspectsComposerService.buildTripleAspectEvent` | 3 | `EphemerisConstantsService.bodyDisplayName`, `TripleAspectsComposerService.buildTripleAspectDescription`, `TripleAspectsComposerService.buildTripleAspectTags` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/triple-aspects/modules/triple-aspects-composer/triple-aspects-composer.service.ts:271` |
| `TripleAspectsComposerService.getProgressiveGroupKey` | 3 | `TripleAspectsComposerService.map(…)`, `TripleAspectsComposerService.filter(…)`, `TripleAspectsComposerService.find(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/triple-aspects/modules/triple-aspects-composer/triple-aspects-composer.service.ts:347` |
| `TripleAspectsComposerService.pairProgressiveGroup` | 3 | `TripleAspectsComposerService.getProgressiveGroupKey`, `ProgressiveUtilitiesService.pairCompoundBoundaries`, `TripleAspectsComposerService.flatMap(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/triple-aspects/modules/triple-aspects-composer/triple-aspects-composer.service.ts:379` |
| `TripleAspectsDetectorService.checkTSquareFocalBody` | 3 | `TripleAspectsDetectorService.isTSquare`, `AspectCalculationSupportService.determineCompoundPhaseFromSnapshots`, `TripleAspectsComposerService.buildTripleAspectEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/triple-aspects/modules/triple-aspects-detector/triple-aspects-detector.service.ts:87` |
| `TripleAspectsDetectorService.checkYodApexBody` | 3 | `TripleAspectsDetectorService.isYod`, `AspectCalculationSupportService.determineCompoundPhaseFromSnapshots`, `TripleAspectsComposerService.buildTripleAspectEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/triple-aspects/modules/triple-aspects-detector/triple-aspects-detector.service.ts:138` |
| `TripleAspectsService.detectProgressive` | 3 | `TripleAspectsService.filter(…)`, `TripleAspectsService.groupBy(…)`, `TripleAspectsComposerService.pairProgressiveGroup` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/triple-aspects/triple-aspects.service.ts:76` |
| `AnnualSolarCycleEdgesService.detectPointAt` | 3 | `AnnualSolarCycleService.getAnnualSolarCycleEvents`, `EphemerisService.getBodyEphemeris`, `EphemerisService.getCoordinateEphemerisByBody` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/annual-solar-cycle-edges/annual-solar-cycle-edges.service.ts:59` |
| `AnnualSolarCycleEdgesService.getSunLongitude` | 3 | `EphemerisService.getCoordinateFromEphemeris`, `EphemerisService.getBodyEphemeris`, `EphemerisService.getCoordinateEphemerisByBody` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/annual-solar-cycle-edges/annual-solar-cycle-edges.service.ts:88` |
| `DeclinationAspectsEdgesService.findBoundariesAt` | 3 | `DeclinationAspectsEdgesService.getDeclinationsAt`, `DeclinationAspectsService.getOrbMargin`, `DeclinationAspectsEdgesService.findBoundary` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/declination-aspects-edges/declination-aspects-edges.service.ts:52` |
| `DeclinationAspectsEdgesService.findBoundary` | 3 | `BoundarySearchService.getLimit`, `BoundarySearchService.find`, `DeclinationAspectsService.buildEvent` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/declination-aspects-edges/declination-aspects-edges.service.ts:76` |
| `EclipsesEdgesService.detectOver` | 3 | `EphemerisService.computeAllEphemerides`, `EclipsesService.detect`, `EphemerisService.getBodyEphemeris` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/eclipses-edges/eclipses-edges.service.ts:49` |
| `MonthlyLunarCycleEdgesService.detectPhaseAt` | 3 | `EphemerisService.getCoordinateEphemerisByBody`, `MonthlyLunarCycleService.detect`, `EphemerisService.getBodyEphemeris` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/monthly-lunar-cycle-edges/monthly-lunar-cycle-edges.service.ts:59` |
| `PhasesEdgesService.getSeparation` | 3 | `EphemerisService.getCoordinateEphemerisByBody`, `MathService.getAngularSeparation`, `PhasesEdgesService.position` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/phases-edges/phases-edges.service.ts:185` |
| `PhasesEdgesService.getVisibility` | 3 | `EphemerisService.getCoordinateEphemerisByBody`, `MathService.normalizeDegrees`, `PhasesEdgesService.longitude` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/phases-edges/phases-edges.service.ts:215` |
| `TwilightsEdgesService.getTwilightBand` | 3 | `EphemerisService.getAzimuthElevationFromEphemeris`, `TwilightsEdgesService.getSunHorizon`, `TwilightsEdgesService.filter(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/twilights-edges/twilights-edges.service.ts:66` |
| `MetricExpressionsService.buildMetricExpressionTrees` | 3 | `MetricExpressionsService.map(…)`, `MetricExpressionsService.flatMap(…)`, `MetricExpressionsService.toSorted(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/metric-expressions/metric-expressions.service.ts:293` |
| `SkyfieldRowsService.parseStarCatalog` | 3 | `SkyfieldRowsService.splitCsvLine`, `SkyfieldRowsService.map(…)`, `SkyfieldRowsService.flatMap(…)` | `projects/caelundas/caelundas-cli/src/modules/skyfield/modules/skyfield-rows/skyfield-rows.service.ts:346` |
| `SkyfieldRowsService.flatMap(…)` | 3 | `SkyfieldRowsService.splitCsvLine`, `SkyfieldRowsService.readCatalogStar`, `SkyfieldRowsService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/skyfield/modules/skyfield-rows/skyfield-rows.service.ts:357` |
| `SkyfieldRowsService.traceConstellationEdges` | 3 | `SkyfieldRowsService.map(…)`, `SkyfieldRowsService.toSorted(…)`, `SkyfieldRowsService.groupEdges` | `projects/caelundas/caelundas-cli/src/modules/skyfield/modules/skyfield-rows/skyfield-rows.service.ts:372` |
| `AttributeMapService.map(…)` | 2 | `AttributeMapService.bodyPaths`, `AttributeMapService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/attribute-paths/modules/attribute-map/attribute-map.service.ts:219` |
| `AttributeMapService.map(…)` | 2 | `EphemerisConstantsService.bodyDisplayName`, `AttributeMapService.bodyPaths` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/attribute-paths/modules/attribute-map/attribute-map.service.ts:239` |
| `AttributePathsService.mappedPaths` | 2 | `AttributePathsService.flatMap(…)`, `AttributePathsService.flatMap(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/attribute-paths/attribute-paths.service.ts:103` |
| `AttributePathsService.seasonSpanPaths` | 2 | `AttributePathsService.find(…)`, `AttributePathsService.some(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/attribute-paths/attribute-paths.service.ts:126` |
| `flatMap(…)` | 2 | `family`, `noted` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/attributes/modules/attribute-metadata/attribute-metadata.constants.ts:115` |
| `flatMap(…)` | 2 | `family`, `noted` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/attributes/modules/attribute-metadata/attribute-metadata.constants.ts:150` |
| `AttributeMetadataService.flatMap(…)` | 2 | `AttributeMetadataService.fieldsOf`, `AttributeMetadataService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/attributes/modules/attribute-metadata/attribute-metadata.service.ts:54` |
| `AttributeMetadataService.bodyNote` | 2 | `EphemerisConstantsService.bodyDisplayName`, `AttributeMetadataService.find(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/attributes/modules/attribute-metadata/attribute-metadata.service.ts:80` |
| `AttributeMetadataService.bodyValues` | 2 | `AttributeMetadataService.map(…)`, `AttributeMetadataService.filter(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/attributes/modules/attribute-metadata/attribute-metadata.service.ts:92` |
| `AttributeMetadataService.map(…)` | 2 | `EphemerisConstantsService.bodyDisplayName`, `AttributeMetadataService.bodyNote` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/attributes/modules/attribute-metadata/attribute-metadata.service.ts:95` |
| `AttributeMetadataService.focalValues` | 2 | `AttributeMetadataService.map(…)`, `AttributeMetadataService.filter(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/attributes/modules/attribute-metadata/attribute-metadata.service.ts:140` |
| `AttributesService.claimSlug` | 2 | `AttributePathsService.attributeSlug`, `AttributePathsService.attributeNodeKey` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/attributes/attributes.service.ts:46` |
| `AttributesService.recordGraph` | 2 | `AttributesService.map(…)`, `AttributePathsService.attributeNodeKey` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/attributes/attributes.service.ts:123` |
| `AttributesService.saveNode` | 2 | `AttributesService.claimSlug`, `AttributePathsService.attributeNodeKey` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/attributes/attributes.service.ts:157` |
| `CalendarEventsService.writeRows` | 2 | `CalendarEventsService.mapWrittenIds`, `CalendarEventsService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/calendar-events.service.ts:122` |
| `CalendarEventsService.transaction(…)` | 2 | `AttributesService.resolve`, `AttributeMetadataService.knownAttributePaths` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/calendar-events.service.ts:221` |
| `EphemerisDownloadService.assertEphemerisFilesPresent` | 2 | `EphemerisDownloadService.findMissingEphemerisFiles`, `EphemerisFilesMissingError.constructor` | `projects/caelundas/caelundas-cli/src/modules/ephemeris-download/ephemeris-download.service.ts:75` |
| `EphemerisTimeService.dateToJulianDays` | 2 | `EphemerisTimeService.remember(…)`, `EphemerisTimeService.remember` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-time/ephemeris-time.service.ts:82` |
| `EphemerisTimeService.toEphemerisTimestamp` | 2 | `EphemerisTimeService.remember(…)`, `EphemerisTimeService.remember` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-time/ephemeris-time.service.ts:105` |
| `EphemerisCoordinateService.computeBodyCoordinates` | 2 | `EphemerisConstantsService.getSwissEphemerisConstantForBody`, `EphemerisConstantsService.assertSwissEphemerisResult` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:69` |
| `EphemerisCoordinateService.computeRegularCalculatedPointCoordinate` | 2 | `EphemerisConstantsService.assertSwissEphemerisResult`, `MathService.normalizeDegrees` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:208` |
| `EphemerisHorizonService.computeAzimuthElevationForMinute` | 2 | `EphemerisCoordinateService.getTopocentricBodyCoordinates`, `EphemerisHorizonService.computeSemidiameter` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-horizon/ephemeris-horizon.service.ts:70` |
| `EphemerisAggregationService.computeNonCalculatedPointBodyMinutes` | 2 | `EphemerisTimeService.generateMinutes`, `EphemerisAggregationService.processNonCalculatedPointBodyMinute` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-aggregation/ephemeris-aggregation.service.ts:52` |
| `EphemerisService.constructor` | 2 | `initializeSwissEphemeris`, `EphemerisDownloadService.resolveEphemerisDirectory` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:39` |
| `EphemerisService.getCoordinatesAt` | 2 | `EphemerisCoordinateService.getCoordinatesAt`, `EphemerisService.getCoordinateService` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:235` |
| `EphemerisService.getLongitudesWindow` | 2 | `EphemerisService.getCoordinateFromEphemeris`, `EphemerisTimeService.toEphemerisTimestamp` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:349` |
| `BoundarySearchService.clip` | 2 | `BoundarySearchService.getLimit`, `BoundarySearchService.bound` | `projects/caelundas/caelundas-cli/src/modules/boundary-search/boundary-search.service.ts:130` |
| `BoundarySearchService.findBeyondLimit` | 2 | `BoundarySearchService.find`, `BoundarySearchService.getLimit` | `projects/caelundas/caelundas-cli/src/modules/boundary-search/boundary-search.service.ts:190` |
| `BoundarySearchService.withEdgeEvents` | 2 | `BoundarySearchService.map(…)`, `BoundarySearchService.filter(…)` | `projects/caelundas/caelundas-cli/src/modules/boundary-search/boundary-search.service.ts:260` |
| `AspectsUtilitiesService.flatMap(…)` | 2 | `AspectsUtilitiesService.map(…)`, `AspectsUtilitiesService.filter(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/aspects-utilities.service.ts:62` |
| `AspectsUtilitiesService.isPerfective` | 2 | `AspectsUtilitiesService.isSignedOffsetSignChange`, `AspectsUtilitiesService.isPerfectiveByUnsignedAngle` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/aspects-utilities.service.ts:191` |
| `AspectsUtilitiesService.findAspectPhase` | 2 | `AspectsUtilitiesService.computeAngles`, `AspectsUtilitiesService.getAspectPhase` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/aspects-utilities.service.ts:250` |
| `AspectsUtilitiesService.getActiveAspectBodies` | 2 | `AspectsUtilitiesService.map(…)`, `AspectsUtilitiesService.scanUniqueBodyPairs` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/aspects-utilities.service.ts:278` |
| `AspectCalculationSupportService.getLongitudesWindowForBody` | 2 | `EphemerisService.getBodyEphemeris`, `EphemerisService.getLongitudesWindow` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/aspect-calculation-support/aspect-calculation-support.service.ts:89` |
| `AspectEventFormattingService.assembleSimpleAspectEvent` | 2 | `EphemerisConstantsService.bodyDisplayName`, `AspectEventFormattingService.resolveAspectPhaseDetails` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/aspect-event-formatting/aspect-event-formatting.service.ts:69` |
| `AspectEventFormattingService.buildProgressiveCompoundEvent` | 2 | `AspectEventFormattingService.spanTitle`, `AspectEventFormattingService.filter(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/aspect-event-formatting/aspect-event-formatting.service.ts:132` |
| `ProgressiveUtilitiesService.boundariesFor` | 2 | `ProgressiveUtilitiesService.uniqBy(…)`, `ProgressiveUtilitiesService.filter(…)` | `projects/caelundas/caelundas-cli/src/modules/progressive-utilities/progressive-utilities.service.ts:77` |
| `ProgressiveAspectService.labelsOf` | 2 | `ProgressiveAspectService.filter(…)`, `ProgressiveAspectService.filter(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/progressive-aspect/progressive-aspect.service.ts:53` |
| `SimpleAspectsService.detectForPair` | 2 | `AspectCalculationSupportService.getLongitudesWindowForBody`, `SimpleAspectsService.flatMap(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/simple-aspects/simple-aspects.service.ts:48` |
| `SimpleAspectsService.flatMap(…)` | 2 | `AspectsUtilitiesService.findAspectPhase`, `AspectEventFormattingService.assembleSimpleAspectEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/simple-aspects/simple-aspects.service.ts:63` |
| `AspectEdgesService.find(…)` | 2 | `AspectEdgesService.parseBoundary`, `AspectEdgesService.keyOf` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspect-edges/aspect-edges.service.ts:80` |
| `AspectEdgesService.completeGroup` | 2 | `AspectEdgesService.toSorted(…)`, `AspectEdgesService.flatMap(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspect-edges/aspect-edges.service.ts:151` |
| `AspectEdgesService.flatMap(…)` | 2 | `AspectEdgesService.findEdge`, `AspectEdgesService.buildBoundaryEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspect-edges/aspect-edges.service.ts:166` |
| `AspectEdgesService.getBodies` | 2 | `AspectEdgesService.filter(…)`, `AspectEdgesService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspect-edges/aspect-edges.service.ts:268` |
| `AspectEdgesService.getOrbMarginAt` | 2 | `AspectsUtilitiesService.getOrbMargin`, `AspectEdgesService.longitude` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspect-edges/aspect-edges.service.ts:291` |
| `AspectEdgesService.groupBoundaries` | 2 | `AspectEdgesService.keyOf`, `AspectEdgesService.parseBoundary` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspect-edges/aspect-edges.service.ts:307` |
| `SweepScheduleService.takeDue` | 2 | `SweepScheduleService.getChecks`, `SweepScheduleService.filter(…)` | `projects/caelundas/caelundas-cli/src/modules/boundary-search/modules/sweep-schedule/sweep-schedule.service.ts:53` |
| `AspectScheduleService.listDuePairs` | 2 | `AspectScheduleService.map(…)`, `SweepScheduleService.takeDue` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspect-schedule/aspect-schedule.service.ts:71` |
| `AspectScheduleService.longitudeOf` | 2 | `EphemerisService.getCoordinateFromEphemeris`, `EphemerisService.getBodyEphemeris` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspect-schedule/aspect-schedule.service.ts:77` |
| `AspectsService.applyEventToMap` | 2 | `AspectsService.parseSimpleAspectEvent`, `AspectsService.makeKey` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/aspects.service.ts:56` |
| `AspectsService.completeCompounds` | 2 | `AspectsService.detectCompoundEdges`, `AspectEdgesService.findJoins` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/aspects.service.ts:76` |
| `AspectsService.detectSimpleAspects` | 2 | `AspectsService.flatMap(…)`, `AspectScheduleService.listDuePairs` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/aspects.service.ts:137` |
| `DeclinationAspectsService.constructor` | 2 | `DeclinationAspectsService.flatMap(…)`, `MathService.getCombinations` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/declination-aspects/declination-aspects.service.ts:33` |
| `DeclinationAspectsService.detect` | 2 | `DeclinationAspectsService.declinationsAt`, `DeclinationAspectsService.flatMap(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/declination-aspects/declination-aspects.service.ts:114` |
| `DeclinationAspectsService.getDeclinations` | 2 | `EphemerisCoordinateService.getTrueObliquity`, `DeclinationAspectsService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/declination-aspects/declination-aspects.service.ts:161` |
| `DailyCyclesService.getWindows` | 2 | `DailyCyclesBuilderService.getHorizonClearanceWindow`, `DailyCyclesBuilderService.getElevationWindow` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles.service.ts:108` |
| `DailyCyclesService.detect` | 2 | `DailyCyclesService.getDailySolarCycleEvents`, `DailyCyclesService.getDailyLunarCycleEvents` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles.service.ts:133` |
| `DailyCyclesService.flatMap(…)` | 2 | `DailyCyclesBuilderService.getMoonUpDurationEvent`, `DailyCyclesBuilderService.getMoonDownDurationEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles.service.ts:161` |
| `EclipseGeometryService.getEclipseCoordinates` | 2 | `EphemerisService.getDistanceFromEphemeris`, `EclipseGeometryService.coordinate` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/eclipse-geometry/eclipse-geometry.service.ts:89` |
| `EclipseClassificationService.getSolarGamma` | 2 | `EclipseClassificationService.getGamma`, `EclipseGeometryService.getSolarContactGeometry` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/eclipse-classification/eclipse-classification.service.ts:241` |
| `EclipseEventService.detectProgressive` | 2 | `EclipseEventService.filter(…)`, `EclipseEventService.getProgressiveEventsForFrame` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/eclipse-event/eclipse-event.service.ts:172` |
| `EclipseTopocentricService.buildTopocentricEvents` | 2 | `EclipseTopocentricService.map(…)`, `EclipseTopocentricService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/eclipse-topocentric/eclipse-topocentric.service.ts:129` |
| `EclipseTopocentricService.continueSolarOccurrence` | 2 | `EclipseTopocentricService.some(…)`, `EclipseTopocentricService.getFirstLocalSolarEclipseType` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/eclipse-topocentric/eclipse-topocentric.service.ts:163` |
| `EclipseTopocentricService.getFirstLocalSolarEclipseType` | 2 | `EclipseTopocentricService.getClosestVisibleApproach`, `EclipseTopocentricService.getLocalSolarEclipseType` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/eclipse-topocentric/eclipse-topocentric.service.ts:229` |
| `EclipseTopocentricService.getSolarVisibilityMargin` | 2 | `EclipseTopocentricService.getVisibilityMargin`, `EclipseGeometryService.getTopocentricSolarContactGeometry` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/eclipse-topocentric/eclipse-topocentric.service.ts:248` |
| `EclipseTopocentricService.getLunarTopocentricPhases` | 2 | `EclipseTopocentricService.getVisiblePhases`, `EclipseTopocentricService.margin` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/eclipse-topocentric/eclipse-topocentric.service.ts:302` |
| `EclipseTopocentricService.margin` | 2 | `EclipseTopocentricService.getVisibilityMargin`, `EclipseGeometryService.getLunarContactGeometry` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/eclipse-topocentric/eclipse-topocentric.service.ts:308` |
| `EclipseCalculationService.buildGeocentricEclipseEvents` | 2 | `EclipseCalculationService.map(…)`, `EclipseCalculationService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/eclipse-calculation/eclipse-calculation.service.ts:86` |
| `AnnualSolarCycleEventsService.getAutumnalToVernalEvents` | 2 | `AnnualSolarCycleEventsService.getAutumnEvents`, `AnnualSolarCycleEventsService.getWinterEvents` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/annual-solar-cycle/annual-solar-cycle-events.service.ts:335` |
| `AnnualSolarCycleEventsService.getVernalToAutumnalEvents` | 2 | `AnnualSolarCycleEventsService.getSpringEvents`, `AnnualSolarCycleEventsService.getSummerEvents` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/annual-solar-cycle/annual-solar-cycle-events.service.ts:346` |
| `AnnualSolarCycleService.getAdvancingProgressiveEvents` | 2 | `ProgressiveUtilitiesService.pairProgressiveEvents`, `AnnualSolarCycleService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/annual-solar-cycle/annual-solar-cycle.service.ts:62` |
| `AnnualSolarCycleService.getRetreatingProgressiveEvents` | 2 | `ProgressiveUtilitiesService.pairProgressiveEvents`, `AnnualSolarCycleService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/annual-solar-cycle/annual-solar-cycle.service.ts:142` |
| `AnnualSolarCycleService.detect` | 2 | `AnnualSolarCycleService.getAnnualSolarCycleEvents`, `AnnualSolarCycleService.getSolarApsisEvents` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/annual-solar-cycle/annual-solar-cycle.service.ts:209` |
| `SignTransitsService.findBoundary` | 2 | `BoundarySearchService.find`, `BoundarySearchService.getLimit` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/modules/sign-transits/sign-transits.service.ts:50` |
| `SignTransitsService.getEntry` | 2 | `SignTransitsService.getZoneEntry`, `SignTransitsService.signOf` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/modules/sign-transits/sign-transits.service.ts:94` |
| `IngressStaysService.buildDecanStay` | 2 | `IngressStaysService.pickZone`, `EphemerisConstantsService.bodyDisplayName` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/modules/ingress-stays/ingress-stays.service.ts:54` |
| `IngressStaysService.buildHalfStay` | 2 | `IngressStaysService.pickZone`, `EphemerisConstantsService.bodyDisplayName` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/modules/ingress-stays/ingress-stays.service.ts:79` |
| `IngressStaysService.map(…)` | 2 | `IngressStaysService.buildDecanStay`, `IngressStaysService.buildHalfStay` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/modules/ingress-stays/ingress-stays.service.ts:188` |
| `IngressesComposerService.buildPeakIngressEvent` | 2 | `IngressesComposerService.getSign`, `EphemerisConstantsService.bodyDisplayName` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/modules/ingresses-composer/ingresses-composer.service.ts:137` |
| `IngressesComposerService.buildProgressiveSpansForBody` | 2 | `IngressesComposerService.sortBy(…)`, `IngressesComposerService.getSignIngressDurationEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/modules/ingresses-composer/ingresses-composer.service.ts:178` |
| `IngressesComposerService.buildSignIngressEvent` | 2 | `IngressesComposerService.buildSignEntryEvent`, `IngressesComposerService.getSign` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/modules/ingresses-composer/ingresses-composer.service.ts:230` |
| `IngressesComposerService.resolveDecan` | 2 | `IngressesComposerService.getDecan`, `EphemerisConstantsService.isDecan` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/modules/ingresses-composer/ingresses-composer.service.ts:430` |
| `IngressesService.flatMap(…)` | 2 | `IngressesService.buildWindowSpansForBody`, `EphemerisConstantsService.bodyDisplayName` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/ingresses.service.ts:162` |
| `MonthlyLunarCycleService.getLunarPhases` | 2 | `MonthlyLunarCycleService.getElongationWindow`, `MonthlyLunarCycleService.filter(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/monthly-lunar-cycle/monthly-lunar-cycle.service.ts:176` |
| `MonthlyLunarCycleService.detect` | 2 | `MonthlyLunarCycleService.map(…)`, `MonthlyLunarCycleService.getLunarPhases` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/monthly-lunar-cycle/monthly-lunar-cycle.service.ts:273` |
| `ElongationSpansService.detectProgressive` | 2 | `ElongationSpansService.flatMap(…)`, `ElongationSpansService.flatMap(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/phases/modules/elongation-spans/elongation-spans.service.ts:65` |
| `PhaseCalculationService.isEasternBrightest` | 2 | `PhaseCalculationService.isEastern`, `PhaseCalculationService.isBrightest` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/phases/modules/phase-calculation/phase-calculation.service.ts:282` |
| `PhaseCalculationService.isEasternElongation` | 2 | `PhaseCalculationService.isElongation`, `PhaseCalculationService.isEastern` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/phases/modules/phase-calculation/phase-calculation.service.ts:289` |
| `PhaseCalculationService.isElongation` | 2 | `MathService.isMaximum`, `PhaseCalculationService.getElongationAngle` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/phases/modules/phase-calculation/phase-calculation.service.ts:306` |
| `PhaseCalculationService.isEveningRise` | 2 | `PhaseCalculationService.isEvening`, `PhaseCalculationService.isRise` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/phases/modules/phase-calculation/phase-calculation.service.ts:333` |
| `PhaseCalculationService.isEveningSet` | 2 | `PhaseCalculationService.isEvening`, `PhaseCalculationService.isSet` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/phases/modules/phase-calculation/phase-calculation.service.ts:340` |
| `PhaseCalculationService.isMorningRise` | 2 | `PhaseCalculationService.isMorning`, `PhaseCalculationService.isRise` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/phases/modules/phase-calculation/phase-calculation.service.ts:354` |
| `PhaseCalculationService.isMorningSet` | 2 | `PhaseCalculationService.isMorning`, `PhaseCalculationService.isSet` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/phases/modules/phase-calculation/phase-calculation.service.ts:361` |
| `PhaseCalculationService.isWesternBrightest` | 2 | `PhaseCalculationService.isWestern`, `PhaseCalculationService.isBrightest` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/phases/modules/phase-calculation/phase-calculation.service.ts:443` |
| `PhaseCalculationService.isWesternElongation` | 2 | `PhaseCalculationService.isElongation`, `PhaseCalculationService.isWestern` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/phases/modules/phase-calculation/phase-calculation.service.ts:450` |
| `InnerPlanetPhaseService.flatMap(…)` | 2 | `PhaseCalculationService.filterByTag`, `InnerPlanetPhaseService.flatMap(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/phases/modules/inner-planet-phase/inner-planet-phase.service.ts:105` |
| `MartianPhaseService.getMartianPhaseEvents` | 2 | `PhaseCalculationService.gatherPhaseParameters`, `MartianPhaseService.detectMartianPhases` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/phases/modules/martian-phase/martian-phase.service.ts:114` |
| `RetrogradesService.detectBodyStations` | 2 | `RetrogradesService.map(…)`, `RetrogradesService.getStationDirections` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/retrogrades/retrogrades.service.ts:67` |
| `RetrogradesService.getEdgeStations` | 2 | `RetrogradesService.findStation`, `RetrogradesService.flatMap(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/retrogrades/retrogrades.service.ts:142` |
| `RetrogradesService.beside` | 2 | `MathService.normalizeForComparison`, `RetrogradesService.longitudeAt` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/retrogrades/retrogrades.service.ts:250` |
| `RetrogradesService.isDirect` | 2 | `RetrogradesService.every(…)`, `RetrogradesService.every(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/retrogrades/retrogrades.service.ts:303` |
| `RetrogradesService.isRetrograde` | 2 | `RetrogradesService.every(…)`, `RetrogradesService.every(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/retrogrades/retrogrades.service.ts:333` |
| `RetrogradesService.detect` | 2 | `EphemerisService.getBodyEphemeris`, `RetrogradesService.detectBodyStations` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/retrogrades/retrogrades.service.ts:451` |
| `RetrogradesService.detectProgressive` | 2 | `RetrogradesService.filter(…)`, `RetrogradesService.flatMap(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/retrogrades/retrogrades.service.ts:475` |
| `OrbitalEventsService.flatMap(…)` | 2 | `PhasesService.getInnerPlanetPhaseEvents`, `EphemerisService.getBodyEphemeris` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/orbital-events.service.ts:91` |
| `TwilightsComposerService.pairAndBuild` | 2 | `ProgressiveUtilitiesService.pairProgressiveEvents`, `TwilightsComposerService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/modules/twilights-composer/twilights-composer.service.ts:113` |
| `TwilightsDetectorService.buildTwilightTransitionEvents` | 2 | `TwilightsDetectorService.buildDawnEvents`, `TwilightsDetectorService.buildDuskEvents` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/modules/twilights-detector/twilights-detector.service.ts:84` |
| `TwilightsService.detect` | 2 | `TwilightsDetectorService.getSunElevations`, `TwilightsDetectorService.buildTwilightTransitionEvents` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/twilights.service.ts:44` |
| `PerfectiveService.detectByDay` | 2 | `DatetimeService.generateDates`, `PerfectiveService.detectDayEvents` | `projects/caelundas/caelundas-cli/src/modules/perfective/perfective.service.ts:216` |
| `ProgressiveService.collectEdges` | 2 | `ProgressiveService.isInstant`, `ProgressiveService.hasAnyTag` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/progressive.service.ts:69` |
| `DetectEventsCommand.storeBoundaries` | 2 | `ProgressiveService.tagSpanBoundaries`, `DetectEventsCommand.storeInChunks` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/detect-events.command.ts:58` |
| `AspectGraphService.findBodiesWithAspectTo` | 2 | `AspectGraphService.map(…)`, `AspectGraphService.filter(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/aspect-graph/aspect-graph.service.ts:47` |
| `AspectGraphService.findTriangles` | 2 | `AspectGraphService.canonicalBodyOrder`, `AspectGraphService.flatMap(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/aspect-graph/aspect-graph.service.ts:67` |
| `AspectGraphService.flatMap(…)` | 2 | `AspectGraphService.canonicalBodyOrder`, `AspectGraphService.flatMap(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/aspect-graph/aspect-graph.service.ts:75` |
| `AspectGraphService.flatMap(…)` | 2 | `AspectGraphService.map(…)`, `AspectGraphService.filter(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/aspect-graph/aspect-graph.service.ts:78` |
| `CompoundShapesService.placementKey` | 2 | `CompoundShapesService.filter(…)`, `AspectGraphService.canonicalBodyOrder` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/compound-shapes/compound-shapes.service.ts:94` |
| `CompoundShapesService.flatMap(…)` | 2 | `CompoundShapesService.flatMap(…)`, `CompoundShapesService.placementsOf` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/compound-shapes/compound-shapes.service.ts:164` |
| `CompoundShapesService.flatMap(…)` | 2 | `AspectCalculationSupportService.determineCompoundPhaseFromSnapshots`, `AspectGraphService.canonicalBodyOrder` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/compound-shapes/compound-shapes.service.ts:165` |
| `CompoundShapesService.checkPatternExists` | 2 | `CompoundShapesService.holdsUpTo`, `CompoundShapesService.buildAdjacency` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/compound-shapes/compound-shapes.service.ts:169` |
| `PolygramAspectsService.buildBoundaryEvent` | 2 | `PolygramAspectsService.map(…)`, `PolygramAspectsService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/polygram-aspects/polygram-aspects.service.ts:40` |
| `PolygramAspectsService.flatMap(…)` | 2 | `PolygramAspectsService.map(…)`, `CompoundShapesService.detect` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/polygram-aspects/polygram-aspects.service.ts:74` |
| `PolygramAspectsService.flatMap(…)` | 2 | `PolygramAspectsService.map(…)`, `ProgressiveUtilitiesService.pairCompoundBoundaries` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/polygram-aspects/polygram-aspects.service.ts:89` |
| `QuadrupleAspectsBaseService.buildProgressiveEvent` | 2 | `QuadrupleAspectsBaseService.filter(…)`, `AspectEventFormattingService.spanTitle` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quadruple-aspects/modules/quadruple-aspects-base/quadruple-aspects-base.service.ts:63` |
| `QuadrupleAspectsBaseService.makeProgressiveGroupKey` | 2 | `QuadrupleAspectsBaseService.filter(…)`, `QuadrupleAspectsBaseService.find(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quadruple-aspects/modules/quadruple-aspects-base/quadruple-aspects-base.service.ts:301` |
| `QuadrupleAspectsBaseService.verifyGrandCrossSquares` | 2 | `QuadrupleAspectsBaseService.filter(…)`, `QuadrupleAspectsBaseService.haveAspect` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quadruple-aspects/modules/quadruple-aspects-base/quadruple-aspects-base.service.ts:361` |
| `QuadrupleAspectsComposerService.collectKiteEventsForGrandTrine` | 2 | `QuadrupleAspectsComposerService.filter(…)`, `QuadrupleAspectsComposerService.tryBuildKite` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quadruple-aspects/modules/quadruple-aspects-composer/quadruple-aspects-composer.service.ts:76` |
| `QuadrupleAspectsComposerService.resolveGrandCrossEvent` | 2 | `AspectCalculationSupportService.determineCompoundPhaseFromSnapshots`, `QuadrupleAspectsBaseService.getQuadrupleAspectEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quadruple-aspects/modules/quadruple-aspects-composer/quadruple-aspects-composer.service.ts:227` |
| `QuadrupleAspectsComposerService.resolveKiteEvent` | 2 | `AspectCalculationSupportService.determineCompoundPhaseFromSnapshots`, `QuadrupleAspectsBaseService.getQuadrupleAspectEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quadruple-aspects/modules/quadruple-aspects-composer/quadruple-aspects-composer.service.ts:269` |
| `StelliumService.createStelliumEvent` | 2 | `StelliumService.map(…)`, `StelliumService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/stellium/stellium.service.ts:107` |
| `StelliumService.missingFrom` | 2 | `StelliumService.map(…)`, `StelliumService.filter(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/stellium/stellium.service.ts:233` |
| `StelliumService.stelliumGroupKey` | 2 | `StelliumService.filter(…)`, `StelliumService.find(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/stellium/stellium.service.ts:245` |
| `TripleAspectsComposerService.buildProgressiveEvent` | 2 | `TripleAspectsComposerService.buildProgressiveBodiesMeta`, `TripleAspectsComposerService.filter(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/triple-aspects/modules/triple-aspects-composer/triple-aspects-composer.service.ts:207` |
| `TripleAspectsComposerService.buildShapeEvents` | 2 | `TripleAspectsComposerService.filter(…)`, `TripleAspectsComposerService.buildTripleAspectEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/triple-aspects/modules/triple-aspects-composer/triple-aspects-composer.service.ts:244` |
| `TripleAspectsComposerService.flatMap(…)` | 2 | `TripleAspectsComposerService.find(…)`, `TripleAspectsComposerService.buildProgressiveEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/triple-aspects/modules/triple-aspects-composer/triple-aspects-composer.service.ts:389` |
| `TripleAspectsDetectorService.checkGrandTrineTriplet` | 2 | `AspectCalculationSupportService.determineCompoundPhaseFromSnapshots`, `TripleAspectsComposerService.buildTripleAspectEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/triple-aspects/modules/triple-aspects-detector/triple-aspects-detector.service.ts:43` |
| `AnnualSolarCycleEdgesService.detectApsisAt` | 2 | `AnnualSolarCycleService.getSolarApsisEvents`, `AnnualSolarCycleEdgesService.getSunDistance` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/annual-solar-cycle-edges/annual-solar-cycle-edges.service.ts:51` |
| `AnnualSolarCycleEdgesService.getSunDistance` | 2 | `EphemerisService.getBodyEphemeris`, `EphemerisService.getDistanceEphemerisByBody` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/annual-solar-cycle-edges/annual-solar-cycle-edges.service.ts:75` |
| `AnnualSolarCycleEdgesService.findEdgeEvents` | 2 | `AnnualSolarCycleEdgesService.flatMap(…)`, `BoundarySearchService.findEdgeEvents` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/annual-solar-cycle-edges/annual-solar-cycle-edges.service.ts:110` |
| `AnnualSolarCycleEdgesService.stateAt` | 2 | `EphemerisService.getDistanceSpeedFromEphemeris`, `AnnualSolarCycleEdgesService.getSunDistance` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/annual-solar-cycle-edges/annual-solar-cycle-edges.service.ts:134` |
| `DailyCyclesEdgesService.getMoonHorizon` | 2 | `EphemerisService.getBodyEphemeris`, `EphemerisService.getAzimuthElevationEphemerisByBody` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/daily-cycles-edges/daily-cycles-edges.service.ts:47` |
| `DailyCyclesEdgesService.detectAt` | 2 | `DailyCyclesService.getDailyLunarCycleEvents`, `DailyCyclesEdgesService.getMoonHorizon` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/daily-cycles-edges/daily-cycles-edges.service.ts:71` |
| `DailyCyclesEdgesService.stateAt` | 2 | `DailyCyclesBuilderService.getHorizonClearanceWindow`, `DailyCyclesEdgesService.getMoonHorizon` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/daily-cycles-edges/daily-cycles-edges.service.ts:78` |
| `DeclinationAspectsEdgesService.measure` | 2 | `DeclinationAspectsService.getOrbMargin`, `DeclinationAspectsEdgesService.getDeclinationsAt` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/declination-aspects-edges/declination-aspects-edges.service.ts:94` |
| `DeclinationAspectsEdgesService.getDeclinationsAt` | 2 | `DeclinationAspectsService.getDeclinations`, `DeclinationAspectsEdgesService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/declination-aspects-edges/declination-aspects-edges.service.ts:112` |
| `MonthlyLunarCycleEdgesService.detectApsisAt` | 2 | `MonthlyLunarCycleEdgesService.getMoonDistance`, `MonthlyLunarCycleService.detectApsides` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/monthly-lunar-cycle-edges/monthly-lunar-cycle-edges.service.ts:49` |
| `MonthlyLunarCycleEdgesService.getElongation` | 2 | `EphemerisService.getCoordinateEphemerisByBody`, `MonthlyLunarCycleEdgesService.longitude` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/monthly-lunar-cycle-edges/monthly-lunar-cycle-edges.service.ts:84` |
| `MonthlyLunarCycleEdgesService.longitude` | 2 | `EphemerisService.getCoordinateFromEphemeris`, `EphemerisService.getBodyEphemeris` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/monthly-lunar-cycle-edges/monthly-lunar-cycle-edges.service.ts:92` |
| `MonthlyLunarCycleEdgesService.getMoonDistance` | 2 | `EphemerisService.getBodyEphemeris`, `EphemerisService.getDistanceEphemerisByBody` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/monthly-lunar-cycle-edges/monthly-lunar-cycle-edges.service.ts:106` |
| `MonthlyLunarCycleEdgesService.stateAt` | 2 | `EphemerisService.getDistanceSpeedFromEphemeris`, `MonthlyLunarCycleEdgesService.getMoonDistance` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/monthly-lunar-cycle-edges/monthly-lunar-cycle-edges.service.ts:135` |
| `PhasesEdgesService.position` | 2 | `EphemerisService.getCoordinateFromEphemeris`, `EphemerisService.getBodyEphemeris` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/phases-edges/phases-edges.service.ts:192` |
| `PhasesEdgesService.longitude` | 2 | `EphemerisService.getCoordinateFromEphemeris`, `EphemerisService.getBodyEphemeris` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/phases-edges/phases-edges.service.ts:222` |
| `PhasesEdgesService.flatMap(…)` | 2 | `BoundarySearchService.findEdgeEvents`, `PhasesEdgesService.flatMap(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/phases-edges/phases-edges.service.ts:247` |
| `TwilightsEdgesService.getSunHorizon` | 2 | `EphemerisService.getBodyEphemeris`, `EphemerisService.getAzimuthElevationEphemerisByBody` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/twilights-edges/twilights-edges.service.ts:45` |
| `TwilightsEdgesService.detectAt` | 2 | `TwilightsService.detect`, `TwilightsEdgesService.getSunHorizon` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/twilights-edges/twilights-edges.service.ts:84` |
| `MetricExpressionsService.entriesOf` | 2 | `MetricExpressionsService.labelOf`, `MetricExpressionsService.forEach(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/metric-expressions/metric-expressions.service.ts:64` |
| `MetricExpressionsService.entriesOfMetric` | 2 | `MetricExpressionsService.labelOf`, `MetricExpressionsService.entriesOf` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/metric-expressions/metric-expressions.service.ts:93` |
| `MetricExpressionsService.flatMap(…)` | 2 | `metricExpressionsMissingMessage`, `MetricExpressionsService.nodeOf` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/metric-expressions/metric-expressions.service.ts:313` |
| `MetricExpressionsService.map(…)` | 2 | `MetricExpressionsService.unitSlug`, `MetricExpressionsService.infixOf` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/metric-expressions/metric-expressions.service.ts:367` |
| `MetricExpressionsService.flatMap(…)` | 2 | `MetricExpressionsService.renderFlowchart`, `MetricExpressionsService.filter(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/metric-expressions/metric-expressions.service.ts:374` |
| `MetricExpressionsService.spliceMetricExpressionsMarkdown` | 2 | `MetricExpressionsService.renderMetricExpressionsBlock`, `MetricExpressionsAnchorError.constructor` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/metric-expressions/metric-expressions.service.ts:391` |
| `MetricExpressionsCommand.run` | 2 | `MetricExpressionsOptionError.constructor`, `MetricExpressionsService.sync` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/metric-expressions/metric-expressions.command.ts:64` |
| `SkyfieldRowsService.readCatalogStar` | 2 | `SkyfieldRowsService.some(…)`, `SkyfieldRowsService.roundStar` | `projects/caelundas/caelundas-cli/src/modules/skyfield/modules/skyfield-rows/skyfield-rows.service.ts:117` |
| `SkyfieldRowsService.parseConstellationBoundaries` | 2 | `SkyfieldRowsService.readBorderPair`, `SkyfieldRowsService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/skyfield/modules/skyfield-rows/skyfield-rows.service.ts:287` |
| `flatMap(…)` | 1 | `map(…)` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-constants/symbol-ephemeris.constants.ts:153` |
| `EphemerisConstantsService.map(…)` | 1 | `EphemerisConstantsService.bodyDisplayName` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-constants/ephemeris-constants.service.ts:47` |
| `EphemerisConstantsService.assertSwissEphemerisResult` | 1 | `EphemerisUnavailableError.constructor` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-constants/ephemeris-constants.service.ts:67` |
| `map(…)` | 1 | `filter(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/aspects.constants.ts:237` |
| `filter(…)` | 1 | `isTrackedTier` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/aspects.constants.ts:241` |
| `named` | 1 | `map(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/attribute-paths/modules/attribute-map/attribute-map.utilities.ts:14` |
| `none` | 1 | `map(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/attribute-paths/modules/attribute-map/attribute-map.utilities.ts:22` |
| `renamed` | 1 | `map(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/attribute-paths/modules/attribute-map/attribute-map.utilities.ts:29` |
| `AttributeMapService.flatMap(…)` | 1 | `AttributeMapService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/attribute-paths/modules/attribute-map/attribute-map.service.ts:139` |
| `AttributeMapService.map(…)` | 1 | `AttributeMapService.natureAndHarmonic` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/attribute-paths/modules/attribute-map/attribute-map.service.ts:163` |
| `AttributeMapService.buildLunarPhaseAttributeMap` | 1 | `AttributeMapService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/attribute-paths/modules/attribute-map/attribute-map.service.ts:175` |
| `AttributeMapService.buildPlanetaryCycleAttributeMaps` | 1 | `AttributeMapService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/attribute-paths/modules/attribute-map/attribute-map.service.ts:188` |
| `AttributeMapService.map(…)` | 1 | `AttributeMapService.signPaths` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/attribute-paths/modules/attribute-map/attribute-map.service.ts:245` |
| `AttributeMapService.map(…)` | 1 | `EphemerisConstantsService.bodyDisplayName` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/attribute-paths/modules/attribute-map/attribute-map.service.ts:251` |
| `AttributeMapService.map(…)` | 1 | `AttributeMapService.aspectValues` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/attribute-paths/modules/attribute-map/attribute-map.service.ts:283` |
| `AttributeMapService.map(…)` | 1 | `AttributeMapService.yearEvent` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/attribute-paths/modules/attribute-map/attribute-map.service.ts:312` |
| `AttributeMapService.map(…)` | 1 | `AttributeMapService.yearEvent` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/attribute-paths/modules/attribute-map/attribute-map.service.ts:313` |
| `AttributeMapService.map(…)` | 1 | `AttributeMapService.yearEvent` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/attribute-paths/modules/attribute-map/attribute-map.service.ts:314` |
| `AttributeMapService.mapValues(…)` | 1 | `AttributeMapService.yearEvent` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/attribute-paths/modules/attribute-map/attribute-map.service.ts:320` |
| `AttributeMapService.bodyPaths` | 1 | `EphemerisConstantsService.bodyDisplayName` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/attribute-paths/modules/attribute-map/attribute-map.service.ts:354` |
| `AttributePathsService.map(…)` | 1 | `EphemerisConstantsService.bodyFromDisplayName` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/attribute-paths/attribute-paths.service.ts:43` |
| `AttributePathsService.find(…)` | 1 | `EphemerisConstantsService.isSign` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/attribute-paths/attribute-paths.service.ts:49` |
| `AttributePathsService.eclipsePaths` | 1 | `AttributePathsService.find(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/attribute-paths/attribute-paths.service.ts:69` |
| `AttributePathsService.ingressPaths` | 1 | `AttributePathsService.dignityPaths` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/attribute-paths/attribute-paths.service.ts:85` |
| `AttributePathsService.flatMap(…)` | 1 | `AttributePathsService.flatMap(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/attribute-paths/attribute-paths.service.ts:112` |
| `AttributePathsService.timePaths` | 1 | `AttributePathsService.findLast(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/attribute-paths/attribute-paths.service.ts:143` |
| `AttributePathsService.attributeSlugPath` | 1 | `AttributePathsService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/attribute-paths/attribute-paths.service.ts:204` |
| `AttributePathsService.map(…)` | 1 | `AttributePathsService.attributeSlug` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/attribute-paths/attribute-paths.service.ts:205` |
| `AttributePathsService.uniqBy(…)` | 1 | `AttributePathsService.attributePathKey` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/attribute-paths/attribute-paths.service.ts:223` |
| `AttributePathsService.sortBy(…)` | 1 | `AttributePathsService.attributePathKey` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/attribute-paths/attribute-paths.service.ts:225` |
| `family` | 1 | `map(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/attributes/modules/attribute-metadata/attribute-metadata.utilities.ts:18` |
| `noted` | 1 | `map(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/attributes/modules/attribute-metadata/attribute-metadata.utilities.ts:41` |
| `rows` | 1 | `map(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/attributes/modules/attribute-metadata/attribute-metadata.utilities.ts:53` |
| `AttributeMetadataService.map(…)` | 1 | `AttributeMetadataService.fieldsOf` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/attributes/modules/attribute-metadata/attribute-metadata.service.ts:56` |
| `AttributeMetadataService.map(…)` | 1 | `EphemerisConstantsService.bodyDisplayName` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/attributes/modules/attribute-metadata/attribute-metadata.service.ts:143` |
| `AttributeMetadataService.knownAttributePaths` | 1 | `AttributeMetadataService.flatMap(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/attributes/modules/attribute-metadata/attribute-metadata.service.ts:170` |
| `AttributeMetadataService.flatMap(…)` | 1 | `AttributeMetadataService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/attributes/modules/attribute-metadata/attribute-metadata.service.ts:171` |
| `AttributeMetadataService.rootFields` | 1 | `AttributeMetadataService.findIndex(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/attributes/modules/attribute-metadata/attribute-metadata.service.ts:178` |
| `AttributeMetadataService.rootOf` | 1 | `AttributeMetadataService.find(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/attributes/modules/attribute-metadata/attribute-metadata.service.ts:196` |
| `CalendarEventsService.toRow` | 1 | `CalendarEventsService.formatCoordinate` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/calendar-events.service.ts:103` |
| `CalendarEventsService.map(…)` | 1 | `CalendarEventsService.calendarEventKey` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/calendar-events.service.ts:144` |
| `CalendarEventsService.calendarEventKey` | 1 | `CalendarEventsService.instantKey` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/calendar-events.service.ts:157` |
| `CalendarEventsService.mapWrittenIds` | 1 | `CalendarEventsService.calendarEventKey` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/calendar-events.service.ts:177` |
| `CalendarEventsService.refreshAttributeTrees` | 1 | `DatabaseService.refreshViews` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/calendar-events.service.ts:213` |
| `CalendarEventsService.seedKnownAttributes` | 1 | `CalendarEventsService.transaction(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/calendar-events.service.ts:220` |
| `CalendarEventsService.toAttributeLinks` | 1 | `AttributePathsService.attributePathKey` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/calendar-events.service.ts:241` |
| `CalendarEventsService.map(…)` | 1 | `CalendarEventsService.toRow` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/calendar-events.service.ts:321` |
| `EphemerisDownloadService.findMissingEphemerisFiles` | 1 | `EphemerisDownloadService.filter(…)` | `projects/caelundas/caelundas-cli/src/modules/ephemeris-download/ephemeris-download.service.ts:114` |
| `EphemerisDownloadService.filter(…)` | 1 | `EphemerisDownloadService.isEphemerisFilePresent` | `projects/caelundas/caelundas-cli/src/modules/ephemeris-download/ephemeris-download.service.ts:116` |
| `EphemerisTimeService.remember(…)` | 1 | `EphemerisTimeService.computeJulianDays` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-time/ephemeris-time.service.ts:83` |
| `MathService.getAngle` | 1 | `MathService.normalizeDegrees` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/math/math.service.ts:53` |
| `MathService.getCombinations` | 1 | `MathService.combine` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/math/math.service.ts:89` |
| `MathService.getPrecessedEclipticPosition` | 1 | `MathService.normalizeDegrees` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/math/math.service.ts:138` |
| `EphemerisCoordinateService.computeDeepSkyCoordinate` | 1 | `MathService.getPrecessedEclipticPosition` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:132` |
| `EphemerisCoordinateService.computeLunarPerigeeCoordinate` | 1 | `MathService.normalizeDegrees` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:145` |
| `EphemerisCoordinateService.computeOrbitalPointCoordinate` | 1 | `MathService.normalizeDegrees` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:168` |
| `EphemerisCoordinateService.once(…)` | 1 | `EphemerisCoordinateService.computeCoordinates` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:259` |
| `EphemerisCoordinateService.getBodyCoordinatesWithDistance` | 1 | `EphemerisCoordinateService.computeBodyCoordinates` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:295` |
| `EphemerisCoordinateService.getCoordinatesAt` | 1 | `EphemerisCoordinateService.computeCoordinates` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:311` |
| `EphemerisCoordinateService.getTopocentricBodyCoordinates` | 1 | `EphemerisCoordinateService.computeBodyCoordinates` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:332` |
| `EphemerisCoordinateService.getTrueObliquity` | 1 | `EphemerisTimeService.dateToJulianDays` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:353` |
| `EphemerisPhenomenaService.computePhenoForBodyMinute` | 1 | `EphemerisConstantsService.assertSwissEphemerisResult` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-phenomena/ephemeris-phenomena.service.ts:87` |
| `EphemerisPhenomenaService.computePhenoForMinute` | 1 | `EphemerisPhenomenaService.computePhenoForBodyMinute` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-phenomena/ephemeris-phenomena.service.ts:124` |
| `EphemerisAggregationService.entriesToEphemerides` | 1 | `EphemerisAggregationService.entriesToRecord` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-aggregation/ephemeris-aggregation.service.ts:244` |
| `EphemerisService.getEphemerides` | 1 | `EphemerisService.computeAllEphemerides` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:300` |
| `EphemerisService.verifyFiles` | 1 | `EphemerisDownloadService.assertEphemerisFilesPresent` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:413` |
| `BoundarySearchService.detectBoundary` | 1 | `BoundarySearchService.find(…)` | `projects/caelundas/caelundas-cli/src/modules/boundary-search/boundary-search.service.ts:46` |
| `BoundarySearchService.getNextProbe` | 1 | `BoundarySearchService.find(…)` | `projects/caelundas/caelundas-cli/src/modules/boundary-search/boundary-search.service.ts:75` |
| `BoundarySearchService.findEdgeEvents` | 1 | `BoundarySearchService.flatMap(…)` | `projects/caelundas/caelundas-cli/src/modules/boundary-search/boundary-search.service.ts:207` |
| `BoundarySearchService.map(…)` | 1 | `BoundarySearchService.eventKey` | `projects/caelundas/caelundas-cli/src/modules/boundary-search/boundary-search.service.ts:264` |
| `BoundarySearchService.filter(…)` | 1 | `BoundarySearchService.eventKey` | `projects/caelundas/caelundas-cli/src/modules/boundary-search/boundary-search.service.ts:268` |
| `AspectsUtilitiesService.listTrackedPairs` | 1 | `AspectsUtilitiesService.flatMap(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/aspects-utilities.service.ts:57` |
| `AspectsUtilitiesService.filter(…)` | 1 | `AspectsUtilitiesService.isTrackedAspectPair` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/aspects-utilities.service.ts:65` |
| `AspectsUtilitiesService.scanUniqueBodyPairs` | 1 | `AspectsUtilitiesService.listTrackedPairs` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/aspects-utilities.service.ts:77` |
| `AspectsUtilitiesService.scanUniqueBodyPairsAtMinute` | 1 | `AspectsUtilitiesService.scanUniqueBodyPairs` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/aspects-utilities.service.ts:97` |
| `AspectsUtilitiesService.computeAngles` | 1 | `MathService.getAngle` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/aspects-utilities.service.ts:122` |
| `AspectsUtilitiesService.getAspectPhase` | 1 | `AspectsUtilitiesService.isPerfective` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/aspects-utilities.service.ts:151` |
| `AspectsUtilitiesService.getSignedOffset` | 1 | `MathService.normalizeDegrees` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/aspects-utilities.service.ts:177` |
| `AspectsUtilitiesService.isSignedOffsetSignChange` | 1 | `AspectsUtilitiesService.getSignedOffset` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/aspects-utilities.service.ts:223` |
| `AspectsUtilitiesService.getValue` | 1 | `AspectsUtilitiesService.find(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/aspects-utilities.service.ts:305` |
| `AspectsUtilitiesService.find(…)` | 1 | `AspectsUtilitiesService.every(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/aspects-utilities.service.ts:309` |
| `AspectsUtilitiesService.every(…)` | 1 | `AspectsUtilitiesService.isAspect` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/aspects-utilities.service.ts:310` |
| `AspectsUtilitiesService.getOrbMargin` | 1 | `MathService.getAngle` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/aspects-utilities.service.ts:327` |
| `AspectsUtilitiesService.isAspect` | 1 | `MathService.getAngle` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/aspects-utilities.service.ts:341` |
| `AspectCalculationSupportService.determineCompoundPhaseFromSnapshots` | 1 | `AspectCalculationSupportService.filterByBodies` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/aspect-calculation-support/aspect-calculation-support.service.ts:47` |
| `AspectCalculationSupportService.filterByBodies` | 1 | `AspectCalculationSupportService.filter(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/aspect-calculation-support/aspect-calculation-support.service.ts:62` |
| `ProgressiveUtilitiesService.pairInStartOrder` | 1 | `ProgressiveUtilitiesService.byStart` | `projects/caelundas/caelundas-cli/src/modules/progressive-utilities/progressive-utilities.service.ts:33` |
| `ProgressiveUtilitiesService.pairProgressiveEvents` | 1 | `ProgressiveUtilitiesService.pairInStartOrder` | `projects/caelundas/caelundas-cli/src/modules/progressive-utilities/progressive-utilities.service.ts:96` |
| `ProgressiveAspectService.map(…)` | 1 | `EphemerisConstantsService.bodyDisplayName` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/progressive-aspect/progressive-aspect.service.ts:47` |
| `ProgressiveAspectService.groupBy(…)` | 1 | `ProgressiveAspectService.labelsOf` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/progressive-aspect/progressive-aspect.service.ts:59` |
| `ProgressiveAspectService.withTag` | 1 | `ProgressiveAspectService.filter(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/progressive-aspect/progressive-aspect.service.ts:73` |
| `SimpleAspectsService.detect` | 1 | `AspectsUtilitiesService.scanUniqueBodyPairsAtMinute` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/simple-aspects/simple-aspects.service.ts:92` |
| `SimpleAspectsService.detect` | 1 | `SimpleAspectsService.detectForPair` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/simple-aspects/simple-aspects.service.ts:98` |
| `SimpleAspectsService.detectActive` | 1 | `SimpleAspectsService.flatMap(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/simple-aspects/simple-aspects.service.ts:104` |
| `SimpleAspectsService.flatMap(…)` | 1 | `AspectsUtilitiesService.getActiveAspectBodies` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/simple-aspects/simple-aspects.service.ts:107` |
| `SimpleAspectsService.getLongitudesWindow` | 1 | `AspectCalculationSupportService.getLongitudesWindowForBody` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/simple-aspects/simple-aspects.service.ts:111` |
| `SimpleAspectsService.detectProgressive` | 1 | `SimpleAspectsService.flatMap(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/simple-aspects/simple-aspects.service.ts:122` |
| `SimpleAspectsService.flatMap(…)` | 1 | `ProgressiveAspectService.buildSpans` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/simple-aspects/simple-aspects.service.ts:123` |
| `AspectEdgesService.find(…)` | 1 | `AspectEdgesService.every(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspect-edges/aspect-edges.service.ts:128` |
| `AspectEdgesService.every(…)` | 1 | `AspectsUtilitiesService.isAspect` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspect-edges/aspect-edges.service.ts:130` |
| `AspectEdgesService.leapMinutes` | 1 | `BoundarySearchService.getLeapMinutes` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspect-edges/aspect-edges.service.ts:200` |
| `AspectEdgesService.measure` | 1 | `AspectEdgesService.getOrbMarginAt` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspect-edges/aspect-edges.service.ts:203` |
| `AspectEdgesService.map(…)` | 1 | `EphemerisConstantsService.getMaximumRelativeSpeed` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspect-edges/aspect-edges.service.ts:233` |
| `AspectEdgesService.leapMinutes` | 1 | `BoundarySearchService.getLeapMinutes` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspect-edges/aspect-edges.service.ts:244` |
| `AspectEdgesService.measure` | 1 | `AspectEdgesService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspect-edges/aspect-edges.service.ts:247` |
| `AspectEdgesService.map(…)` | 1 | `AspectEdgesService.getOrbMarginAt` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspect-edges/aspect-edges.service.ts:249` |
| `AspectEdgesService.map(…)` | 1 | `EphemerisConstantsService.bodyFromDisplayName` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspect-edges/aspect-edges.service.ts:270` |
| `AspectEdgesService.getEphemerisAround` | 1 | `EphemerisService.getCoordinateEphemerisByBody` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspect-edges/aspect-edges.service.ts:278` |
| `AspectEdgesService.longitude` | 1 | `EphemerisService.getCoordinatesAt` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspect-edges/aspect-edges.service.ts:293` |
| `AspectEdgesService.find(…)` | 1 | `AspectsUtilitiesService.isAspectName` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspect-edges/aspect-edges.service.ts:358` |
| `AspectEdgesService.flatMap(…)` | 1 | `AspectEdgesService.completeGroup` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspect-edges/aspect-edges.service.ts:399` |
| `AspectEdgesService.flatMap(…)` | 1 | `AspectEdgesService.completeGroup` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspect-edges/aspect-edges.service.ts:441` |
| `AspectScheduleService.constructor` | 1 | `AspectsUtilitiesService.scanUniqueBodyPairs` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspect-schedule/aspect-schedule.service.ts:28` |
| `AspectScheduleService.getValue` | 1 | `EphemerisConstantsService.getMaximumRelativeSpeed` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspect-schedule/aspect-schedule.service.ts:37` |
| `AspectScheduleService.getQuietMinutes` | 1 | `BoundarySearchService.getLeapMinutes` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspect-schedule/aspect-schedule.service.ts:56` |
| `CompositeAspectsService.isUnchanged` | 1 | `CompositeAspectsService.every(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/composite-aspects.service.ts:52` |
| `CompositeAspectsService.keepCompoundAspects` | 1 | `CompositeAspectsService.filter(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/composite-aspects.service.ts:64` |
| `CompositeAspectsService.filter(…)` | 1 | `CompositeAspectsService.every(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/composite-aspects.service.ts:65` |
| `CompositeAspectsService.detectProgressive` | 1 | `CompositeAspectsService.flatMap(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/composite-aspects.service.ts:105` |
| `AspectsService.flatMap(…)` | 1 | `SimpleAspectsService.detect` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/aspects.service.ts:143` |
| `AspectsService.extractEventBodies` | 1 | `AspectsService.flatMap(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/aspects.service.ts:153` |
| `AspectsService.flatMap(…)` | 1 | `AspectsService.filter(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/aspects.service.ts:157` |
| `AspectsService.find(…)` | 1 | `AspectsUtilitiesService.isAspectName` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/aspects.service.ts:185` |
| `AspectsService.map(…)` | 1 | `AspectsService.makeKey` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/aspects.service.ts:205` |
| `AspectsService.seed` | 1 | `SimpleAspectsService.detectActive` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/aspects.service.ts:297` |
| `DeclinationAspectsService.buildEvent` | 1 | `AspectEventFormattingService.assembleSimpleAspectEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/declination-aspects/declination-aspects.service.ts:92` |
| `DeclinationAspectsService.declinationsAt` | 1 | `DeclinationAspectsService.getDeclinations` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/declination-aspects/declination-aspects.service.ts:119` |
| `DeclinationAspectsService.flatMap(…)` | 1 | `DeclinationAspectsService.flatMap(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/declination-aspects/declination-aspects.service.ts:129` |
| `DeclinationAspectsService.detectProgressive` | 1 | `ProgressiveAspectService.buildSpans` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/declination-aspects/declination-aspects.service.ts:151` |
| `DeclinationAspectsService.coordinate` | 1 | `EphemerisService.getCoordinateFromEphemeris` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/declination-aspects/declination-aspects.service.ts:176` |
| `DeclinationAspectsService.getOrbMargin` | 1 | `DeclinationAspectsService.getOffset` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/declination-aspects/declination-aspects.service.ts:195` |
| `DailyCyclesBuilderService.buildLunarNadirEvent` | 1 | `CalendarService.buildInstantEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles-builder.service.ts:81` |
| `DailyCyclesBuilderService.buildLunarZenithEvent` | 1 | `CalendarService.buildInstantEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles-builder.service.ts:99` |
| `DailyCyclesBuilderService.buildMoonriseEvent` | 1 | `CalendarService.buildInstantEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles-builder.service.ts:117` |
| `DailyCyclesBuilderService.buildMoonsetEvent` | 1 | `CalendarService.buildInstantEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles-builder.service.ts:135` |
| `DailyCyclesBuilderService.buildSolarNadirEvent` | 1 | `CalendarService.buildInstantEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles-builder.service.ts:153` |
| `DailyCyclesBuilderService.buildSolarZenithEvent` | 1 | `CalendarService.buildInstantEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles-builder.service.ts:171` |
| `DailyCyclesBuilderService.buildSunriseEvent` | 1 | `CalendarService.buildInstantEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles-builder.service.ts:189` |
| `DailyCyclesBuilderService.buildSunsetEvent` | 1 | `CalendarService.buildInstantEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles-builder.service.ts:207` |
| `DailyCyclesBuilderService.getElevationAt` | 1 | `EphemerisService.getAzimuthElevationFromEphemeris` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles-builder.service.ts:224` |
| `DailyCyclesBuilderService.getElevationWindow` | 1 | `DailyCyclesBuilderService.getElevationAt` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles-builder.service.ts:238` |
| `DailyCyclesBuilderService.getHorizonClearanceWindow` | 1 | `DailyCyclesBuilderService.clearanceAt` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles-builder.service.ts:263` |
| `DailyCyclesBuilderService.clearanceAt` | 1 | `EphemerisService.getAzimuthElevationFromEphemeris` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles-builder.service.ts:269` |
| `DailyCyclesBuilderService.isRise` | 1 | `DailyCyclesBuilderService.crossesUpwardNearCurrent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles-builder.service.ts:330` |
| `DailyCyclesBuilderService.isSet` | 1 | `DailyCyclesBuilderService.crossesUpwardNearCurrent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles-builder.service.ts:338` |
| `EclipseGeometryService.coordinate` | 1 | `EphemerisService.getCoordinateFromEphemeris` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/eclipse-geometry/eclipse-geometry.service.ts:97` |
| `EclipseGeometryService.getTopocentricDisc` | 1 | `EclipseGeometryService.field` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/eclipse-geometry/eclipse-geometry.service.ts:128` |
| `EclipseGeometryService.field` | 1 | `EphemerisService.getAzimuthElevationFromEphemeris` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/eclipse-geometry/eclipse-geometry.service.ts:132` |
| `EclipseGeometryService.getAllEclipseCoordinates` | 1 | `EclipseGeometryService.getEclipseCoordinates` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/eclipse-geometry/eclipse-geometry.service.ts:160` |
| `EclipseGeometryService.getAllTopocentricSamples` | 1 | `EclipseGeometryService.sample` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/eclipse-geometry/eclipse-geometry.service.ts:198` |
| `EclipseGeometryService.sample` | 1 | `EclipseGeometryService.getTopocentricDisc` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/eclipse-geometry/eclipse-geometry.service.ts:203` |
| `EclipseGeometryService.getDiscAngles` | 1 | `EclipseGeometryService.getSubtendedAngle` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/eclipse-geometry/eclipse-geometry.service.ts:239` |
| `EclipseGeometryService.getTopocentricSample` | 1 | `EclipseGeometryService.getTopocentricDisc` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/eclipse-geometry/eclipse-geometry.service.ts:330` |
| `EclipseGeometryService.getTopocentricSolarContactGeometry` | 1 | `EclipseGeometryService.getAngularSeparation` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/eclipse-geometry/eclipse-geometry.service.ts:358` |
| `EclipseClassificationService.getClosestApproach` | 1 | `EclipseClassificationService.offset` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/eclipse-classification/eclipse-classification.service.ts:48` |
| `EclipseClassificationService.isInProgress` | 1 | `EclipseClassificationService.some(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/eclipse-classification/eclipse-classification.service.ts:129` |
| `EclipseClassificationService.isInProgress(…)` | 1 | `EclipseGeometryService.getLunarContactGeometry` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/eclipse-classification/eclipse-classification.service.ts:160` |
| `EclipseClassificationService.getClosestApproach(…)` | 1 | `EclipseGeometryService.getAntisolarPoint` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/eclipse-classification/eclipse-classification.service.ts:168` |
| `EclipseClassificationService.isInProgress(…)` | 1 | `EclipseGeometryService.getSolarContactGeometry` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/eclipse-classification/eclipse-classification.service.ts:199` |
| `EclipseClassificationService.getClosestApproach(…)` | 1 | `EclipseGeometryService.getSunPosition` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/eclipse-classification/eclipse-classification.service.ts:207` |
| `EclipseEventService.getEclipseDurationEvent` | 1 | `EclipseEventService.find(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/eclipse-event/eclipse-event.service.ts:91` |
| `EclipseEventService.map(…)` | 1 | `EclipseEventService.getEclipseDurationEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/eclipse-event/eclipse-event.service.ts:138` |
| `EclipseEventService.buildLunarEclipseEvent` | 1 | `EclipseEventService.buildEclipseEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/eclipse-event/eclipse-event.service.ts:148` |
| `EclipseEventService.buildSolarEclipseEvent` | 1 | `EclipseEventService.buildEclipseEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/eclipse-event/eclipse-event.service.ts:160` |
| `EclipseTopocentricService.getClosestApproach` | 1 | `EclipseTopocentricService.reduce(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/eclipse-topocentric/eclipse-topocentric.service.ts:62` |
| `EclipseTopocentricService.getVisibilityMargin` | 1 | `EclipseTopocentricService.getContactMargin` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/eclipse-topocentric/eclipse-topocentric.service.ts:118` |
| `EclipseTopocentricService.map(…)` | 1 | `EclipseEventService.buildSolarEclipseEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/eclipse-topocentric/eclipse-topocentric.service.ts:140` |
| `EclipseTopocentricService.map(…)` | 1 | `EclipseEventService.buildLunarEclipseEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/eclipse-topocentric/eclipse-topocentric.service.ts:148` |
| `EclipseTopocentricService.some(…)` | 1 | `EclipseTopocentricService.getSolarVisibilityMargin` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/eclipse-topocentric/eclipse-topocentric.service.ts:171` |
| `EclipseTopocentricService.getVisiblePhases` | 1 | `MathService.crossesUpwardNearCurrent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/eclipse-topocentric/eclipse-topocentric.service.ts:259` |
| `EclipseTopocentricService.isInProgressGeocentrically` | 1 | `EclipseTopocentricService.some(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/eclipse-topocentric/eclipse-topocentric.service.ts:286` |
| `EclipseTopocentricService.some(…)` | 1 | `EclipseTopocentricService.getContactMargin` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/eclipse-topocentric/eclipse-topocentric.service.ts:291` |
| `EclipseTopocentricService.isInProgressGeocentrically(…)` | 1 | `EclipseGeometryService.getSolarContactGeometry` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/eclipse-topocentric/eclipse-topocentric.service.ts:387` |
| `EclipseTopocentricService.isInProgressGeocentrically(…)` | 1 | `EclipseGeometryService.getLunarContactGeometry` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/eclipse-topocentric/eclipse-topocentric.service.ts:391` |
| `EclipseCalculationService.map(…)` | 1 | `EclipseEventService.buildSolarEclipseEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/eclipse-calculation/eclipse-calculation.service.ts:92` |
| `EclipseCalculationService.map(…)` | 1 | `EclipseEventService.buildLunarEclipseEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/eclipse-calculation/eclipse-calculation.service.ts:100` |
| `EclipseCalculationService.getAllEclipseCoordinates` | 1 | `EclipseGeometryService.getAllEclipseCoordinates` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/eclipse-calculation/eclipse-calculation.service.ts:152` |
| `EclipseCalculationService.getTopocentricEventsForDetect` | 1 | `EclipseTopocentricService.getTopocentricEvents` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/eclipse-calculation/eclipse-calculation.service.ts:272` |
| `EclipsesService.detectProgressive` | 1 | `EclipseEventService.detectProgressive` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/eclipses.service.ts:98` |
| `AnnualSolarCycleEventsService.buildAphelionEvent` | 1 | `AnnualSolarCycleEventsService.buildSolarCycleEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/annual-solar-cycle/annual-solar-cycle-events.service.ts:155` |
| `AnnualSolarCycleEventsService.buildAutumnalEquinoxEvent` | 1 | `AnnualSolarCycleEventsService.buildSolarCycleEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/annual-solar-cycle/annual-solar-cycle-events.service.ts:165` |
| `AnnualSolarCycleEventsService.buildBeltaneEvent` | 1 | `AnnualSolarCycleEventsService.buildSolarCycleEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/annual-solar-cycle/annual-solar-cycle-events.service.ts:175` |
| `AnnualSolarCycleEventsService.buildEleventhHexadecanEvent` | 1 | `AnnualSolarCycleEventsService.buildSolarCycleEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/annual-solar-cycle/annual-solar-cycle-events.service.ts:185` |
| `AnnualSolarCycleEventsService.buildFifteenthHexadecanEvent` | 1 | `AnnualSolarCycleEventsService.buildSolarCycleEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/annual-solar-cycle/annual-solar-cycle-events.service.ts:195` |
| `AnnualSolarCycleEventsService.buildFifthHexadecanEvent` | 1 | `AnnualSolarCycleEventsService.buildSolarCycleEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/annual-solar-cycle/annual-solar-cycle-events.service.ts:205` |
| `AnnualSolarCycleEventsService.buildFirstHexadecanEvent` | 1 | `AnnualSolarCycleEventsService.buildSolarCycleEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/annual-solar-cycle/annual-solar-cycle-events.service.ts:215` |
| `AnnualSolarCycleEventsService.buildImbolcEvent` | 1 | `AnnualSolarCycleEventsService.buildSolarCycleEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/annual-solar-cycle/annual-solar-cycle-events.service.ts:225` |
| `AnnualSolarCycleEventsService.buildLammasEvent` | 1 | `AnnualSolarCycleEventsService.buildSolarCycleEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/annual-solar-cycle/annual-solar-cycle-events.service.ts:235` |
| `AnnualSolarCycleEventsService.buildNinthHexadecanEvent` | 1 | `AnnualSolarCycleEventsService.buildSolarCycleEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/annual-solar-cycle/annual-solar-cycle-events.service.ts:245` |
| `AnnualSolarCycleEventsService.buildPerihelionEvent` | 1 | `AnnualSolarCycleEventsService.buildSolarCycleEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/annual-solar-cycle/annual-solar-cycle-events.service.ts:255` |
| `AnnualSolarCycleEventsService.buildSamhainEvent` | 1 | `AnnualSolarCycleEventsService.buildSolarCycleEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/annual-solar-cycle/annual-solar-cycle-events.service.ts:265` |
| `AnnualSolarCycleEventsService.buildSeventhHexadecanEvent` | 1 | `AnnualSolarCycleEventsService.buildSolarCycleEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/annual-solar-cycle/annual-solar-cycle-events.service.ts:275` |
| `AnnualSolarCycleEventsService.buildSummerSolsticeEvent` | 1 | `AnnualSolarCycleEventsService.buildSolarCycleEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/annual-solar-cycle/annual-solar-cycle-events.service.ts:285` |
| `AnnualSolarCycleEventsService.buildThirdHexadecanEvent` | 1 | `AnnualSolarCycleEventsService.buildSolarCycleEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/annual-solar-cycle/annual-solar-cycle-events.service.ts:295` |
| `AnnualSolarCycleEventsService.buildThirteenthHexadecanEvent` | 1 | `AnnualSolarCycleEventsService.buildSolarCycleEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/annual-solar-cycle/annual-solar-cycle-events.service.ts:305` |
| `AnnualSolarCycleEventsService.buildVernalEquinoxEvent` | 1 | `AnnualSolarCycleEventsService.buildSolarCycleEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/annual-solar-cycle/annual-solar-cycle-events.service.ts:315` |
| `AnnualSolarCycleEventsService.buildWinterSolsticeEvent` | 1 | `AnnualSolarCycleEventsService.buildSolarCycleEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/annual-solar-cycle/annual-solar-cycle-events.service.ts:325` |
| `AnnualSolarCycleEventsService.isAutumnalEquinox` | 1 | `AnnualSolarCycleEventsService.hasCrossedSolarLongitude` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/annual-solar-cycle/annual-solar-cycle-events.service.ts:357` |
| `AnnualSolarCycleEventsService.isBeltane` | 1 | `AnnualSolarCycleEventsService.hasCrossedSolarLongitude` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/annual-solar-cycle/annual-solar-cycle-events.service.ts:365` |
| `AnnualSolarCycleEventsService.isEleventhHexadecan` | 1 | `AnnualSolarCycleEventsService.hasCrossedSolarLongitude` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/annual-solar-cycle/annual-solar-cycle-events.service.ts:373` |
| `AnnualSolarCycleEventsService.isFifteenthHexadecan` | 1 | `AnnualSolarCycleEventsService.hasCrossedSolarLongitude` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/annual-solar-cycle/annual-solar-cycle-events.service.ts:381` |
| `AnnualSolarCycleEventsService.isFifthHexadecan` | 1 | `AnnualSolarCycleEventsService.hasCrossedSolarLongitude` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/annual-solar-cycle/annual-solar-cycle-events.service.ts:389` |
| `AnnualSolarCycleEventsService.isFirstHexadecan` | 1 | `AnnualSolarCycleEventsService.hasCrossedSolarLongitude` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/annual-solar-cycle/annual-solar-cycle-events.service.ts:397` |
| `AnnualSolarCycleEventsService.isImbolc` | 1 | `AnnualSolarCycleEventsService.hasCrossedSolarLongitude` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/annual-solar-cycle/annual-solar-cycle-events.service.ts:405` |
| `AnnualSolarCycleEventsService.isLammas` | 1 | `AnnualSolarCycleEventsService.hasCrossedSolarLongitude` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/annual-solar-cycle/annual-solar-cycle-events.service.ts:413` |
| `AnnualSolarCycleEventsService.isNinthHexadecan` | 1 | `AnnualSolarCycleEventsService.hasCrossedSolarLongitude` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/annual-solar-cycle/annual-solar-cycle-events.service.ts:421` |
| `AnnualSolarCycleEventsService.isSamhain` | 1 | `AnnualSolarCycleEventsService.hasCrossedSolarLongitude` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/annual-solar-cycle/annual-solar-cycle-events.service.ts:429` |
| `AnnualSolarCycleEventsService.isSeventhHexadecan` | 1 | `AnnualSolarCycleEventsService.hasCrossedSolarLongitude` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/annual-solar-cycle/annual-solar-cycle-events.service.ts:437` |
| `AnnualSolarCycleEventsService.isSummerSolstice` | 1 | `AnnualSolarCycleEventsService.hasCrossedSolarLongitude` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/annual-solar-cycle/annual-solar-cycle-events.service.ts:445` |
| `AnnualSolarCycleEventsService.isThirdHexadecan` | 1 | `AnnualSolarCycleEventsService.hasCrossedSolarLongitude` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/annual-solar-cycle/annual-solar-cycle-events.service.ts:453` |
| `AnnualSolarCycleEventsService.isThirteenthHexadecan` | 1 | `AnnualSolarCycleEventsService.hasCrossedSolarLongitude` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/annual-solar-cycle/annual-solar-cycle-events.service.ts:461` |
| `AnnualSolarCycleEventsService.isWinterSolstice` | 1 | `AnnualSolarCycleEventsService.hasCrossedSolarLongitude` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/annual-solar-cycle/annual-solar-cycle-events.service.ts:475` |
| `AnnualSolarCycleService.map(…)` | 1 | `AnnualSolarCycleService.getSolarAdvancingDurationEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/annual-solar-cycle/annual-solar-cycle.service.ts:72` |
| `AnnualSolarCycleService.map(…)` | 1 | `AnnualSolarCycleService.getSolarRetreatingDurationEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/annual-solar-cycle/annual-solar-cycle.service.ts:152` |
| `AnnualSolarCycleService.getSolarDistanceSpeeds` | 1 | `EphemerisService.getDistanceSpeedFromEphemeris` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/annual-solar-cycle/annual-solar-cycle.service.ts:172` |
| `AnnualSolarCycleService.flatMap(…)` | 1 | `AnnualSolarCycleService.getPointSpanEvents` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/annual-solar-cycle/annual-solar-cycle.service.ts:234` |
| `flatMap(…)` | 1 | `map(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/ingresses.constants.ts:61` |
| `flatMap(…)` | 1 | `map(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/ingresses.constants.ts:66` |
| `SignTransitsService.leapMinutes` | 1 | `BoundarySearchService.getLeapMinutes` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/modules/sign-transits/sign-transits.service.ts:63` |
| `SignTransitsService.measure` | 1 | `SignTransitsService.getLongitudeAt` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/modules/sign-transits/sign-transits.service.ts:72` |
| `SignTransitsService.getExit` | 1 | `SignTransitsService.getZoneExit` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/modules/sign-transits/sign-transits.service.ts:108` |
| `SignTransitsService.getLongitudeAt` | 1 | `EphemerisService.getCoordinatesAt` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/modules/sign-transits/sign-transits.service.ts:116` |
| `SignTransitsService.getZoneAt` | 1 | `SignTransitsService.getLongitudeAt` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/modules/sign-transits/sign-transits.service.ts:124` |
| `IngressStaysService.map(…)` | 1 | `SignTransitsService.getZoneAt` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/modules/ingress-stays/ingress-stays.service.ts:145` |
| `IngressStaysService.detect` | 1 | `IngressStaysService.flatMap(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/modules/ingress-stays/ingress-stays.service.ts:177` |
| `IngressStaysService.flatMap(…)` | 1 | `IngressStaysService.flatMap(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/modules/ingress-stays/ingress-stays.service.ts:181` |
| `IngressesComposerService.getSign` | 1 | `IngressesComposerService.find(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/modules/ingresses-composer/ingresses-composer.service.ts:71` |
| `IngressesComposerService.buildDecanIngressEvent` | 1 | `IngressesComposerService.buildDecanIngressEventObject` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/modules/ingresses-composer/ingresses-composer.service.ts:89` |
| `IngressesComposerService.buildSignEntryEvent` | 1 | `EphemerisConstantsService.bodyDisplayName` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/modules/ingresses-composer/ingresses-composer.service.ts:201` |
| `IngressesComposerService.find(…)` | 1 | `IngressesComposerService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/modules/ingresses-composer/ingresses-composer.service.ts:262` |
| `IngressesComposerService.filterSignIngressEvents` | 1 | `IngressesComposerService.filter(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/modules/ingresses-composer/ingresses-composer.service.ts:290` |
| `IngressesComposerService.getDecan` | 1 | `IngressesComposerService.getSign` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/modules/ingresses-composer/ingresses-composer.service.ts:304` |
| `IngressesComposerService.getLongitudes` | 1 | `EphemerisService.getCoordinateFromEphemeris` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/modules/ingresses-composer/ingresses-composer.service.ts:314` |
| `IngressesComposerService.getSignIngressDurationEvent` | 1 | `IngressesComposerService.extractSignAndBodyFromTags` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/modules/ingresses-composer/ingresses-composer.service.ts:336` |
| `IngressesComposerService.groupSignIngressEventsByBody` | 1 | `IngressesComposerService.groupBy(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/modules/ingresses-composer/ingresses-composer.service.ts:365` |
| `IngressesComposerService.groupBy(…)` | 1 | `IngressesComposerService.find(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/modules/ingresses-composer/ingresses-composer.service.ts:368` |
| `IngressesComposerService.find(…)` | 1 | `IngressesComposerService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/modules/ingresses-composer/ingresses-composer.service.ts:369` |
| `IngressesComposerService.map(…)` | 1 | `EphemerisConstantsService.bodyDisplayName` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/modules/ingresses-composer/ingresses-composer.service.ts:371` |
| `IngressesComposerService.isDecanIngress` | 1 | `IngressesComposerService.getDecan` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/modules/ingresses-composer/ingresses-composer.service.ts:383` |
| `IngressesComposerService.isPeakIngress` | 1 | `IngressesComposerService.getSign` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/modules/ingresses-composer/ingresses-composer.service.ts:395` |
| `IngressesComposerService.isSignIngress` | 1 | `IngressesComposerService.getSign` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/modules/ingresses-composer/ingresses-composer.service.ts:416` |
| `IngressesService.listDueBodies` | 1 | `SweepScheduleService.takeDue` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/ingresses.service.ts:87` |
| `IngressesService.flatMap(…)` | 1 | `IngressesComposerService.buildProgressiveSpansForBody` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/ingresses.service.ts:156` |
| `LunarApsidesService.buildApsisEvent` | 1 | `CalendarService.buildInstantEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/monthly-lunar-cycle/modules/lunar-apsides/lunar-apsides.service.ts:40` |
| `LunarApsidesService.isApsis` | 1 | `LunarApsidesService.isCrossingAt` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/monthly-lunar-cycle/modules/lunar-apsides/lunar-apsides.service.ts:75` |
| `MonthlyLunarCycleService.getElongation` | 1 | `EphemerisService.getCoordinateFromEphemeris` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/monthly-lunar-cycle/monthly-lunar-cycle.service.ts:141` |
| `MonthlyLunarCycleService.getElongationWindow` | 1 | `MonthlyLunarCycleService.getElongation` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/monthly-lunar-cycle/monthly-lunar-cycle.service.ts:158` |
| `MonthlyLunarCycleService.filter(…)` | 1 | `MonthlyLunarCycleService.isElongationReached` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/monthly-lunar-cycle/monthly-lunar-cycle.service.ts:178` |
| `MonthlyLunarCycleService.getMonthlyLunarCycleProgressiveEvent` | 1 | `MonthlyLunarCycleService.extractLunarPhaseFromTags` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/monthly-lunar-cycle/monthly-lunar-cycle.service.ts:189` |
| `MonthlyLunarCycleService.isElongationReached` | 1 | `MonthlyLunarCycleService.offset` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/monthly-lunar-cycle/monthly-lunar-cycle.service.ts:220` |
| `MonthlyLunarCycleService.buildMonthlyLunarCycleEvent` | 1 | `CalendarService.buildInstantEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/monthly-lunar-cycle/monthly-lunar-cycle.service.ts:242` |
| `MonthlyLunarCycleService.map(…)` | 1 | `MonthlyLunarCycleService.buildMonthlyLunarCycleEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/monthly-lunar-cycle/monthly-lunar-cycle.service.ts:275` |
| `MonthlyLunarCycleService.detectApsides` | 1 | `LunarApsidesService.detect` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/monthly-lunar-cycle/monthly-lunar-cycle.service.ts:285` |
| `ElongationSpansService.flatMap(…)` | 1 | `ElongationSpansService.flatMap(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/phases/modules/elongation-spans/elongation-spans.service.ts:67` |
| `ElongationSpansService.withTag` | 1 | `ElongationSpansService.filter(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/phases/modules/elongation-spans/elongation-spans.service.ts:92` |
| `ElongationSpansService.map(…)` | 1 | `ElongationSpansService.buildSpan` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/phases/modules/elongation-spans/elongation-spans.service.ts:101` |
| `PhaseCalculationService.gatherPositions` | 1 | `PhaseCalculationService.read` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/phases/modules/phase-calculation/phase-calculation.service.ts:58` |
| `PhaseCalculationService.read` | 1 | `EphemerisService.getCoordinateFromEphemeris` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/phases/modules/phase-calculation/phase-calculation.service.ts:61` |
| `PhaseCalculationService.getSignedElongation` | 1 | `MathService.normalizeDegrees` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/phases/modules/phase-calculation/phase-calculation.service.ts:82` |
| `PhaseCalculationService.getSignedElongations` | 1 | `PhaseCalculationService.getSignedElongation` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/phases/modules/phase-calculation/phase-calculation.service.ts:91` |
| `PhaseCalculationService.filterByTag` | 1 | `PhaseCalculationService.filter(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/phases/modules/phase-calculation/phase-calculation.service.ts:109` |
| `PhaseCalculationService.gatherMarginEphemeris` | 1 | `PhaseCalculationService.from(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/phases/modules/phase-calculation/phase-calculation.service.ts:170` |
| `PhaseCalculationService.from(…)` | 1 | `EphemerisService.getMagnitudeFromEphemeris` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/phases/modules/phase-calculation/phase-calculation.service.ts:177` |
| `PhaseCalculationService.getElongationAngle` | 1 | `MathService.getAngularSeparation` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/phases/modules/phase-calculation/phase-calculation.service.ts:250` |
| `PhaseCalculationService.isBrightest` | 1 | `PhaseCalculationService.getElongationAngle` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/phases/modules/phase-calculation/phase-calculation.service.ts:258` |
| `PhaseCalculationService.isEastern` | 1 | `PhaseCalculationService.getSignedElongation` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/phases/modules/phase-calculation/phase-calculation.service.ts:275` |
| `PhaseCalculationService.isEastwardConjunction` | 1 | `PhaseCalculationService.getSignedElongations` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/phases/modules/phase-calculation/phase-calculation.service.ts:297` |
| `PhaseCalculationService.isEvening` | 1 | `PhaseCalculationService.isEastern` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/phases/modules/phase-calculation/phase-calculation.service.ts:326` |
| `PhaseCalculationService.isMorning` | 1 | `PhaseCalculationService.isWestern` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/phases/modules/phase-calculation/phase-calculation.service.ts:347` |
| `PhaseCalculationService.isOpposition` | 1 | `PhaseCalculationService.gap` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/phases/modules/phase-calculation/phase-calculation.service.ts:369` |
| `PhaseCalculationService.gap` | 1 | `MathService.normalizeDegrees` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/phases/modules/phase-calculation/phase-calculation.service.ts:370` |
| `PhaseCalculationService.isRise` | 1 | `MathService.getAngle` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/phases/modules/phase-calculation/phase-calculation.service.ts:384` |
| `PhaseCalculationService.isSet` | 1 | `MathService.getAngle` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/phases/modules/phase-calculation/phase-calculation.service.ts:410` |
| `PhaseCalculationService.isWestern` | 1 | `PhaseCalculationService.getSignedElongation` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/phases/modules/phase-calculation/phase-calculation.service.ts:436` |
| `PhaseCalculationService.isWestwardConjunction` | 1 | `PhaseCalculationService.getSignedElongations` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/phases/modules/phase-calculation/phase-calculation.service.ts:458` |
| `InnerPlanetPhaseService.buildPhaseEvent` | 1 | `PhaseCalculationService.formatTimeZoneIso` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/phases/modules/inner-planet-phase/inner-planet-phase.service.ts:48` |
| `InnerPlanetPhaseService.detectProgressive` | 1 | `InnerPlanetPhaseService.flatMap(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/phases/modules/inner-planet-phase/inner-planet-phase.service.ts:104` |
| `InnerPlanetPhaseService.map(…)` | 1 | `InnerPlanetPhaseService.buildPhaseEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/phases/modules/inner-planet-phase/inner-planet-phase.service.ts:146` |
| `MartianPhaseService.buildMartianPhaseEvent` | 1 | `PhaseCalculationService.formatTimeZoneIso` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/phases/modules/martian-phase/martian-phase.service.ts:81` |
| `PhasesService.getInnerPlanetPhaseEvents` | 1 | `InnerPlanetPhaseService.getInnerPlanetPhaseEvents` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/phases/phases.service.ts:63` |
| `PhasesService.getMartianPhaseEvents` | 1 | `MartianPhaseService.getMartianPhaseEvents` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/phases/phases.service.ts:72` |
| `RetrogradesService.map(…)` | 1 | `RetrogradesService.buildRetrogradeEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/retrogrades/retrogrades.service.ts:72` |
| `RetrogradesService.isInside` | 1 | `RetrogradesService.isRetrogradeAt` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/retrogrades/retrogrades.service.ts:96` |
| `RetrogradesService.getDirectProgressiveEvent` | 1 | `EphemerisConstantsService.bodyDisplayName` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/retrogrades/retrogrades.service.ts:121` |
| `RetrogradesService.flatMap(…)` | 1 | `RetrogradesService.getStationEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/retrogrades/retrogrades.service.ts:161` |
| `RetrogradesService.getNextLongitudes` | 1 | `RetrogradesService.from(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/retrogrades/retrogrades.service.ts:177` |
| `RetrogradesService.from(…)` | 1 | `EphemerisService.getCoordinateFromEphemeris` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/retrogrades/retrogrades.service.ts:181` |
| `RetrogradesService.getPreviousLongitudes` | 1 | `RetrogradesService.from(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/retrogrades/retrogrades.service.ts:194` |
| `RetrogradesService.from(…)` | 1 | `EphemerisService.getCoordinateFromEphemeris` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/retrogrades/retrogrades.service.ts:198` |
| `RetrogradesService.getRetrogradeProgressiveEvent` | 1 | `EphemerisConstantsService.bodyDisplayName` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/retrogrades/retrogrades.service.ts:211` |
| `RetrogradesService.longitudeAt` | 1 | `EphemerisService.getCoordinateFromEphemeris` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/retrogrades/retrogrades.service.ts:241` |
| `RetrogradesService.getStationEvent` | 1 | `EphemerisConstantsService.bodyDisplayName` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/retrogrades/retrogrades.service.ts:277` |
| `RetrogradesService.every(…)` | 1 | `MathService.normalizeForComparison` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/retrogrades/retrogrades.service.ts:310` |
| `RetrogradesService.every(…)` | 1 | `MathService.normalizeForComparison` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/retrogrades/retrogrades.service.ts:319` |
| `RetrogradesService.every(…)` | 1 | `MathService.normalizeForComparison` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/retrogrades/retrogrades.service.ts:340` |
| `RetrogradesService.every(…)` | 1 | `MathService.normalizeForComparison` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/retrogrades/retrogrades.service.ts:349` |
| `RetrogradesService.buildRetrogradeEvent` | 1 | `RetrogradesService.getStationEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/retrogrades/retrogrades.service.ts:432` |
| `RetrogradesService.map(…)` | 1 | `RetrogradesService.getRetrogradeProgressiveEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/retrogrades/retrogrades.service.ts:500` |
| `RetrogradesService.map(…)` | 1 | `RetrogradesService.getDirectProgressiveEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/retrogrades/retrogrades.service.ts:505` |
| `TwilightsBuilderService.buildAstronomicalDawnEvent` | 1 | `TwilightsBuilderService.buildTransitionEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/modules/twilights-builder/twilights-builder.service.ts:59` |
| `TwilightsBuilderService.buildAstronomicalDuskEvent` | 1 | `TwilightsBuilderService.buildTransitionEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/modules/twilights-builder/twilights-builder.service.ts:66` |
| `TwilightsBuilderService.buildCivilDawnEvent` | 1 | `TwilightsBuilderService.buildTransitionEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/modules/twilights-builder/twilights-builder.service.ts:73` |
| `TwilightsBuilderService.buildCivilDuskEvent` | 1 | `TwilightsBuilderService.buildTransitionEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/modules/twilights-builder/twilights-builder.service.ts:80` |
| `TwilightsBuilderService.buildNauticalDawnEvent` | 1 | `TwilightsBuilderService.buildTransitionEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/modules/twilights-builder/twilights-builder.service.ts:87` |
| `TwilightsBuilderService.buildNauticalDuskEvent` | 1 | `TwilightsBuilderService.buildTransitionEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/modules/twilights-builder/twilights-builder.service.ts:94` |
| `TwilightsComposerService.buildDawnProgressiveEvents` | 1 | `TwilightsComposerService.pairAndBuild` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/modules/twilights-composer/twilights-composer.service.ts:31` |
| `TwilightsComposerService.builder` | 1 | `TwilightsBuilderService.getAstronomicalTwilightMorningDurationEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/modules/twilights-composer/twilights-composer.service.ts:39` |
| `TwilightsComposerService.builder` | 1 | `TwilightsBuilderService.getNauticalTwilightMorningDurationEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/modules/twilights-composer/twilights-composer.service.ts:49` |
| `TwilightsComposerService.buildDuskProgressiveEvents` | 1 | `TwilightsComposerService.pairAndBuild` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/modules/twilights-composer/twilights-composer.service.ts:63` |
| `TwilightsComposerService.builder` | 1 | `TwilightsBuilderService.getDaylightDurationEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/modules/twilights-composer/twilights-composer.service.ts:79` |
| `TwilightsComposerService.builder` | 1 | `TwilightsBuilderService.getNauticalTwilightEveningDurationEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/modules/twilights-composer/twilights-composer.service.ts:89` |
| `TwilightsComposerService.builder` | 1 | `TwilightsBuilderService.getAstronomicalTwilightEveningDurationEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/modules/twilights-composer/twilights-composer.service.ts:99` |
| `TwilightsDetectorService.getSunElevations` | 1 | `EphemerisService.getAzimuthElevationFromEphemeris` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/modules/twilights-detector/twilights-detector.service.ts:97` |
| `TwilightsDetectorService.isAstronomicalDawn` | 1 | `TwilightsDetectorService.isDawn` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/modules/twilights-detector/twilights-detector.service.ts:120` |
| `TwilightsDetectorService.isAstronomicalDusk` | 1 | `TwilightsDetectorService.isDusk` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/modules/twilights-detector/twilights-detector.service.ts:130` |
| `TwilightsDetectorService.isCivilDawn` | 1 | `TwilightsDetectorService.isDawn` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/modules/twilights-detector/twilights-detector.service.ts:140` |
| `TwilightsDetectorService.isCivilDusk` | 1 | `TwilightsDetectorService.isDusk` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/modules/twilights-detector/twilights-detector.service.ts:150` |
| `TwilightsDetectorService.isNauticalDawn` | 1 | `TwilightsDetectorService.isDawn` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/modules/twilights-detector/twilights-detector.service.ts:186` |
| `TwilightsDetectorService.isNauticalDusk` | 1 | `TwilightsDetectorService.isDusk` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/modules/twilights-detector/twilights-detector.service.ts:196` |
| `TwilightsService.getEventsByTag` | 1 | `TwilightsService.filter(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/twilights.service.ts:73` |
| `TwilightsService.builder` | 1 | `TwilightsBuilderService.getNightDurationEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/twilights.service.ts:97` |
| `PerfectiveService.filter(…)` | 1 | `PerfectiveService.some(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/perfective.service.ts:254` |
| `PerfectiveService.filter(…)` | 1 | `PerfectiveService.some(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/perfective.service.ts:257` |
| `PerfectiveService.filter(…)` | 1 | `PerfectiveService.some(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/perfective.service.ts:260` |
| `PerfectiveService.filter(…)` | 1 | `PerfectiveService.some(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/perfective.service.ts:273` |
| `ProgressiveService.hasAnyTag` | 1 | `ProgressiveService.some(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/progressive.service.ts:128` |
| `ProgressiveService.isBoundary` | 1 | `ProgressiveService.hasAnyTag` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/progressive.service.ts:138` |
| `ProgressiveService.anonymous` | 1 | `AspectsService.detectProgressive` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/progressive.service.ts:180` |
| `ProgressiveService.anonymous` | 1 | `RetrogradesService.detectProgressive` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/progressive.service.ts:184` |
| `ProgressiveService.anonymous` | 1 | `DailyCyclesService.detectProgressive` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/progressive.service.ts:187` |
| `ProgressiveService.anonymous` | 1 | `DeclinationAspectsService.detectProgressive` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/progressive.service.ts:190` |
| `ProgressiveService.anonymous` | 1 | `EclipsesService.detectProgressive` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/progressive.service.ts:192` |
| `ProgressiveService.anonymous` | 1 | `IngressesService.detectProgressive` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/progressive.service.ts:195` |
| `ProgressiveService.anonymous` | 1 | `MonthlyLunarCycleService.detectProgressive` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/progressive.service.ts:199` |
| `ProgressiveService.anonymous` | 1 | `TwilightsService.detectProgressive` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/progressive.service.ts:201` |
| `ProgressiveService.anonymous` | 1 | `PhasesService.detectProgressive` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/progressive.service.ts:202` |
| `ProgressiveService.anonymous` | 1 | `AnnualSolarCycleService.detectProgressive` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/progressive.service.ts:205` |
| `ProgressiveService.map(…)` | 1 | `ProgressiveService.collectEdges` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/progressive.service.ts:232` |
| `ProgressiveService.some(…)` | 1 | `ProgressiveService.isBoundary` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/progressive.service.ts:241` |
| `DetectEventsCommand.storeByDay` | 1 | `PerfectiveService.detectByDay` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/detect-events.command.ts:74` |
| `DetectEventsCommand.store` | 1 | `CalendarEventsService.upsert` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/detect-events.command.ts:119` |
| `EphemerisDownloadCommand.run` | 1 | `EphemerisDownloadService.download` | `projects/caelundas/caelundas-cli/src/modules/ephemeris-download/ephemeris-download.command.ts:42` |
| `AspectGraphService.canonicalBodyOrder` | 1 | `AspectGraphService.toSorted(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/aspect-graph/aspect-graph.service.ts:38` |
| `AspectGraphService.haveAspect` | 1 | `AspectGraphService.some(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/aspect-graph/aspect-graph.service.ts:105` |
| `AspectGraphService.unionAspectBodies` | 1 | `AspectGraphService.edgeKey` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/aspect-graph/aspect-graph.service.ts:124` |
| `CompoundShapesService.buildAdjacency` | 1 | `CompoundShapesService.link` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/compound-shapes/compound-shapes.service.ts:35` |
| `CompoundShapesService.holdsUpTo` | 1 | `CompoundShapesService.every(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/compound-shapes/compound-shapes.service.ts:77` |
| `CompoundShapesService.placementsOf` | 1 | `CompoundShapesService.placeNextPosition` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/compound-shapes/compound-shapes.service.ts:103` |
| `PolygramAspectsService.map(…)` | 1 | `EphemerisConstantsService.bodyDisplayName` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/polygram-aspects/polygram-aspects.service.ts:46` |
| `PolygramAspectsService.detect` | 1 | `PolygramAspectsService.flatMap(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/polygram-aspects/polygram-aspects.service.ts:73` |
| `PolygramAspectsService.map(…)` | 1 | `PolygramAspectsService.buildBoundaryEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/polygram-aspects/polygram-aspects.service.ts:77` |
| `PolygramAspectsService.detectProgressive` | 1 | `PolygramAspectsService.flatMap(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/polygram-aspects/polygram-aspects.service.ts:82` |
| `PolygramAspectsService.map(…)` | 1 | `AspectEventFormattingService.buildProgressiveCompoundEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/polygram-aspects/polygram-aspects.service.ts:92` |
| `QuadrupleAspectsBaseService.buildQuadrupleAspectDescription` | 1 | `EphemerisConstantsService.bodyDisplayName` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quadruple-aspects/modules/quadruple-aspects-base/quadruple-aspects-base.service.ts:87` |
| `QuadrupleAspectsBaseService.buildShapeEvents` | 1 | `QuadrupleAspectsBaseService.getQuadrupleAspectEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quadruple-aspects/modules/quadruple-aspects-base/quadruple-aspects-base.service.ts:101` |
| `QuadrupleAspectsBaseService.checkKitePattern` | 1 | `QuadrupleAspectsBaseService.haveAspect` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quadruple-aspects/modules/quadruple-aspects-base/quadruple-aspects-base.service.ts:163` |
| `QuadrupleAspectsBaseService.groupAspectsByType` | 1 | `AspectGraphService.groupAspectsByType` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quadruple-aspects/modules/quadruple-aspects-base/quadruple-aspects-base.service.ts:282` |
| `QuadrupleAspectsBaseService.haveAspect` | 1 | `AspectGraphService.haveAspect` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quadruple-aspects/modules/quadruple-aspects-base/quadruple-aspects-base.service.ts:289` |
| `QuadrupleAspectsBaseService.filter(…)` | 1 | `QuadrupleAspectsBaseService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quadruple-aspects/modules/quadruple-aspects-base/quadruple-aspects-base.service.ts:303` |
| `QuadrupleAspectsBaseService.map(…)` | 1 | `EphemerisConstantsService.bodyDisplayName` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quadruple-aspects/modules/quadruple-aspects-base/quadruple-aspects-base.service.ts:305` |
| `QuadrupleAspectsBaseService.makeQuadrupleAspectTags` | 1 | `EphemerisConstantsService.bodyDisplayName` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quadruple-aspects/modules/quadruple-aspects-base/quadruple-aspects-base.service.ts:320` |
| `QuadrupleAspectsComposerService.collectGrandCrossesForOpp1` | 1 | `QuadrupleAspectsComposerService.tryBuildGrandCross` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quadruple-aspects/modules/quadruple-aspects-composer/quadruple-aspects-composer.service.ts:38` |
| `QuadrupleAspectsComposerService.checkPatternExists` | 1 | `QuadrupleAspectsBaseService.checkGrandCrossPattern` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quadruple-aspects/modules/quadruple-aspects-composer/quadruple-aspects-composer.service.ts:238` |
| `QuadrupleAspectsComposerService.checkPatternExists` | 1 | `QuadrupleAspectsBaseService.checkKitePattern` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quadruple-aspects/modules/quadruple-aspects-composer/quadruple-aspects-composer.service.ts:291` |
| `QuadrupleAspectsService.flatMap(…)` | 1 | `QuadrupleAspectsBaseService.buildShapeEvents` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quadruple-aspects/quadruple-aspects.service.ts:63` |
| `QuadrupleAspectsService.groupBy(…)` | 1 | `QuadrupleAspectsBaseService.makeProgressiveGroupKey` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quadruple-aspects/quadruple-aspects.service.ts:79` |
| `StelliumService.buildProgressiveStelliumEvent` | 1 | `AspectEventFormattingService.buildProgressiveCompoundEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/stellium/stellium.service.ts:69` |
| `StelliumService.map(…)` | 1 | `StelliumService.createStelliumEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/stellium/stellium.service.ts:99` |
| `StelliumService.map(…)` | 1 | `EphemerisConstantsService.bodyDisplayName` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/stellium/stellium.service.ts:113` |
| `StelliumService.maxBy(…)` | 1 | `StelliumService.filter(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/stellium/stellium.service.ts:165` |
| `StelliumService.filter(…)` | 1 | `StelliumService.neighborsOf` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/stellium/stellium.service.ts:165` |
| `StelliumService.map(…)` | 1 | `AspectGraphService.canonicalBodyOrder` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/stellium/stellium.service.ts:199` |
| `StelliumService.groupAspectsByType` | 1 | `AspectGraphService.groupAspectsByType` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/stellium/stellium.service.ts:224` |
| `StelliumService.filter(…)` | 1 | `StelliumService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/stellium/stellium.service.ts:247` |
| `StelliumService.map(…)` | 1 | `EphemerisConstantsService.bodyDisplayName` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/stellium/stellium.service.ts:249` |
| `StelliumService.detect` | 1 | `StelliumService.composeStelliums` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/stellium/stellium.service.ts:265` |
| `StelliumService.groupBy(…)` | 1 | `StelliumService.stelliumGroupKey` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/stellium/stellium.service.ts:288` |
| `TripleAspectsComposerService.map(…)` | 1 | `EphemerisConstantsService.bodyDisplayName` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/triple-aspects/modules/triple-aspects-composer/triple-aspects-composer.service.ts:62` |
| `TripleAspectsComposerService.buildTripleAspectDescription` | 1 | `EphemerisConstantsService.bodyDisplayName` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/triple-aspects/modules/triple-aspects-composer/triple-aspects-composer.service.ts:88` |
| `TripleAspectsComposerService.buildTripleAspectTags` | 1 | `EphemerisConstantsService.bodyDisplayName` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/triple-aspects/modules/triple-aspects-composer/triple-aspects-composer.service.ts:104` |
| `TripleAspectsComposerService.resolveAspectType` | 1 | `TripleAspectsComposerService.find(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/triple-aspects/modules/triple-aspects-composer/triple-aspects-composer.service.ts:145` |
| `TripleAspectsComposerService.resolveProgressiveMeta` | 1 | `TripleAspectsComposerService.resolveTripleBody` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/triple-aspects/modules/triple-aspects-composer/triple-aspects-composer.service.ts:156` |
| `TripleAspectsComposerService.resolveTripleBody` | 1 | `EphemerisConstantsService.bodyFromDisplayName` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/triple-aspects/modules/triple-aspects-composer/triple-aspects-composer.service.ts:195` |
| `TripleAspectsComposerService.findBodiesWithAspectTo` | 1 | `AspectGraphService.findBodiesWithAspectTo` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/triple-aspects/modules/triple-aspects-composer/triple-aspects-composer.service.ts:332` |
| `TripleAspectsComposerService.map(…)` | 1 | `EphemerisConstantsService.bodyDisplayName` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/triple-aspects/modules/triple-aspects-composer/triple-aspects-composer.service.ts:349` |
| `TripleAspectsComposerService.haveAspect` | 1 | `AspectGraphService.haveAspect` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/triple-aspects/modules/triple-aspects-composer/triple-aspects-composer.service.ts:367` |
| `TripleAspectsDetectorService.canonicalPair` | 1 | `AspectGraphService.canonicalBodyOrder` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/triple-aspects/modules/triple-aspects-detector/triple-aspects-detector.service.ts:33` |
| `TripleAspectsDetectorService.checkPatternExists` | 1 | `TripleAspectsDetectorService.isGrandTrine` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/triple-aspects/modules/triple-aspects-detector/triple-aspects-detector.service.ts:62` |
| `TripleAspectsDetectorService.checkPatternExists` | 1 | `TripleAspectsDetectorService.isTSquare` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/triple-aspects/modules/triple-aspects-detector/triple-aspects-detector.service.ts:112` |
| `TripleAspectsDetectorService.checkPatternExists` | 1 | `TripleAspectsDetectorService.isYod` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/triple-aspects/modules/triple-aspects-detector/triple-aspects-detector.service.ts:163` |
| `TripleAspectsDetectorService.groupAspectsByType` | 1 | `AspectGraphService.groupAspectsByType` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/triple-aspects/modules/triple-aspects-detector/triple-aspects-detector.service.ts:189` |
| `TripleAspectsDetectorService.isGrandTrine` | 1 | `TripleAspectsComposerService.haveAspect` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/triple-aspects/modules/triple-aspects-detector/triple-aspects-detector.service.ts:198` |
| `TripleAspectsDetectorService.isTSquare` | 1 | `TripleAspectsComposerService.haveAspect` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/triple-aspects/modules/triple-aspects-detector/triple-aspects-detector.service.ts:230` |
| `TripleAspectsDetectorService.isYod` | 1 | `TripleAspectsComposerService.haveAspect` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/triple-aspects/modules/triple-aspects-detector/triple-aspects-detector.service.ts:262` |
| `TripleAspectsService.flatMap(…)` | 1 | `TripleAspectsComposerService.buildShapeEvents` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/triple-aspects/triple-aspects.service.ts:67` |
| `TripleAspectsService.groupBy(…)` | 1 | `TripleAspectsComposerService.getProgressiveGroupKey` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/triple-aspects/triple-aspects.service.ts:80` |
| `AnnualSolarCycleEdgesService.flatMap(…)` | 1 | `BoundarySearchService.findEdgeEvents` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/annual-solar-cycle-edges/annual-solar-cycle-edges.service.ts:121` |
| `AnnualSolarCycleEdgesService.detectAt` | 1 | `AnnualSolarCycleEdgesService.detectPointAt` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/annual-solar-cycle-edges/annual-solar-cycle-edges.service.ts:123` |
| `AnnualSolarCycleEdgesService.stateAt` | 1 | `AnnualSolarCycleEdgesService.getSunLongitude` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/annual-solar-cycle-edges/annual-solar-cycle-edges.service.ts:124` |
| `AnnualSolarCycleEdgesService.detectAt` | 1 | `AnnualSolarCycleEdgesService.detectApsisAt` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/annual-solar-cycle-edges/annual-solar-cycle-edges.service.ts:133` |
| `DailyCyclesEdgesService.findEdgeEvents` | 1 | `BoundarySearchService.findEdgeEvents` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/daily-cycles-edges/daily-cycles-edges.service.ts:69` |
| `DeclinationAspectsEdgesService.leapMinutes` | 1 | `BoundarySearchService.getLeapMinutes` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/declination-aspects-edges/declination-aspects-edges.service.ts:91` |
| `DeclinationAspectsEdgesService.map(…)` | 1 | `EphemerisService.getCoordinatesAt` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/declination-aspects-edges/declination-aspects-edges.service.ts:121` |
| `DeclinationAspectsEdgesService.findEdgeEvents` | 1 | `DeclinationAspectsEdgesService.findBoundariesAt` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/declination-aspects-edges/declination-aspects-edges.service.ts:133` |
| `EclipsesEdgesService.filter(…)` | 1 | `EclipsesEdgesService.isUnderway` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/eclipses-edges/eclipses-edges.service.ts:150` |
| `EclipsesEdgesService.flatMap(…)` | 1 | `EclipsesEdgesService.detectOver` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/eclipses-edges/eclipses-edges.service.ts:151` |
| `EclipsesEdgesService.map(…)` | 1 | `BoundarySearchService.clip` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/eclipses-edges/eclipses-edges.service.ts:162` |
| `MonthlyLunarCycleEdgesService.findEdgeEvents` | 1 | `BoundarySearchService.findEdgeEvents` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/monthly-lunar-cycle-edges/monthly-lunar-cycle-edges.service.ts:124` |
| `MonthlyLunarCycleEdgesService.detectAt` | 1 | `MonthlyLunarCycleEdgesService.detectPhaseAt` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/monthly-lunar-cycle-edges/monthly-lunar-cycle-edges.service.ts:127` |
| `MonthlyLunarCycleEdgesService.stateAt` | 1 | `MonthlyLunarCycleEdgesService.getElongation` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/monthly-lunar-cycle-edges/monthly-lunar-cycle-edges.service.ts:128` |
| `MonthlyLunarCycleEdgesService.detectAt` | 1 | `MonthlyLunarCycleEdgesService.detectApsisAt` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/monthly-lunar-cycle-edges/monthly-lunar-cycle-edges.service.ts:134` |
| `PhasesEdgesService.search` | 1 | `BoundarySearchService.findBeyondLimit` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/phases-edges/phases-edges.service.ts:126` |
| `PhasesEdgesService.isInside` | 1 | `PhasesEdgesService.getVisibility` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/phases-edges/phases-edges.service.ts:130` |
| `PhasesEdgesService.find(…)` | 1 | `PhasesEdgesService.some(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/phases-edges/phases-edges.service.ts:147` |
| `PhasesEdgesService.findPeak` | 1 | `PhasesEdgesService.getSeparation` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/phases-edges/phases-edges.service.ts:162` |
| `PhasesEdgesService.findEdgeEvents` | 1 | `PhasesEdgesService.flatMap(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/phases-edges/phases-edges.service.ts:246` |
| `PhasesEdgesService.detectAt` | 1 | `PhasesEdgesService.detectAt` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/phases-edges/phases-edges.service.ts:249` |
| `PhasesEdgesService.isBoundary` | 1 | `PhasesEdgesService.some(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/phases-edges/phases-edges.service.ts:250` |
| `PhasesEdgesService.stateAt` | 1 | `PhasesEdgesService.getVisibility` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/phases-edges/phases-edges.service.ts:254` |
| `PhasesEdgesService.flatMap(…)` | 1 | `PhasesEdgesService.findElongation` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/phases-edges/phases-edges.service.ts:259` |
| `TwilightsEdgesService.findEdgeEvents` | 1 | `BoundarySearchService.findEdgeEvents` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/twilights-edges/twilights-edges.service.ts:82` |
| `TwilightsEdgesService.stateAt` | 1 | `TwilightsEdgesService.getTwilightBand` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/twilights-edges/twilights-edges.service.ts:89` |
| `MetricExpressionsService.forEach(…)` | 1 | `MetricExpressionsService.entriesOf` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/metric-expressions/metric-expressions.service.ts:79` |
| `MetricExpressionsService.labelOf` | 1 | `MetricExpressionsService.plainText` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/metric-expressions/metric-expressions.service.ts:119` |
| `MetricExpressionsService.reference` | 1 | `MetricExpressionsService.declarationOf` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/metric-expressions/metric-expressions.service.ts:152` |
| `MetricExpressionsService.map(…)` | 1 | `MetricExpressionsService.reference` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/metric-expressions/metric-expressions.service.ts:167` |
| `MetricExpressionsService.map(…)` | 1 | `MetricExpressionsService.nodeOf` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/metric-expressions/metric-expressions.service.ts:193` |
| `MetricExpressionsService.map(…)` | 1 | `MetricExpressionsService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/metric-expressions/metric-expressions.service.ts:268` |
| `MetricExpressionsService.line` | 1 | `MetricExpressionsService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/metric-expressions/metric-expressions.service.ts:271` |
| `MetricExpressionsService.map(…)` | 1 | `MetricExpressionsService.line` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/metric-expressions/metric-expressions.service.ts:277` |
| `MetricExpressionsService.infixOf` | 1 | `MetricExpressionsService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/metric-expressions/metric-expressions.service.ts:326` |
| `MetricExpressionsService.map(…)` | 1 | `MetricExpressionsService.infixOf` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/metric-expressions/metric-expressions.service.ts:333` |
| `MetricExpressionsService.read` | 1 | `MetricExpressionsService.buildMetricExpressionTrees` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/metric-expressions/metric-expressions.service.ts:340` |
| `SkyfieldRowsService.map(…)` | 1 | `SkyfieldRowsService.measureSeparation` | `projects/caelundas/caelundas-cli/src/modules/skyfield/modules/skyfield-rows/skyfield-rows.service.ts:250` |
| `SkyfieldRowsService.indexStars` | 1 | `SkyfieldRowsService.toBand` | `projects/caelundas/caelundas-cli/src/modules/skyfield/modules/skyfield-rows/skyfield-rows.service.ts:266` |
| `SkyfieldRowsService.map(…)` | 1 | `SkyfieldRowsService.toHoursPoint` | `projects/caelundas/caelundas-cli/src/modules/skyfield/modules/skyfield-rows/skyfield-rows.service.ts:312` |
| `SkyfieldRowsService.map(…)` | 1 | `SkyfieldRowsService.findStar` | `projects/caelundas/caelundas-cli/src/modules/skyfield/modules/skyfield-rows/skyfield-rows.service.ts:383` |
| `SkyfieldSourcesService.readSource` | 1 | `SkyfieldSourcesService.download` | `projects/caelundas/caelundas-cli/src/modules/skyfield/modules/skyfield-sources/skyfield-sources.service.ts:48` |
| `SkyfieldSourcesService.read` | 1 | `SkyfieldSourcesService.readSource` | `projects/caelundas/caelundas-cli/src/modules/skyfield/modules/skyfield-sources/skyfield-sources.service.ts:57` |
| `SkyfieldService.replace` | 1 | `SkyfieldService.insertInBatches` | `projects/caelundas/caelundas-cli/src/modules/skyfield/skyfield.service.ts:78` |
| `SkyfieldService.transaction(…)` | 1 | `SkyfieldService.replace` | `projects/caelundas/caelundas-cli/src/modules/skyfield/skyfield.service.ts:103` |
| `SkyfieldCommand.run` | 1 | `SkyfieldService.ingest` | `projects/caelundas/caelundas-cli/src/modules/skyfield/skyfield.command.ts:83` |
| `main` | 1 | `createCommandFactoryOptions` | `projects/caelundas/caelundas-cli/src/caelundas-cli.main.ts:8` |
| `main` | 1 | `createCommandFactoryOptions` | `projects/caelundas/caelundas-cli/src/ephemeris-download-cli.main.ts:8` |

</details>
<!-- callidescope:end -->
