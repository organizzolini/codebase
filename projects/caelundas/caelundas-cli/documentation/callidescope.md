<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/caelundas/caelundas-cli`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 1371 |
| Files | 221 |
| Calls traced | 1743 |
| Call stacks | 147 |
| Deepest stack | 16 |
| Stacks through recursion | 1 |
| Unfollowable calls | 52 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 16 |
| `maximumCallableBreadth` | 12 |

### Call stacks (depth)

**1. `CaelundasCommand.run`** — depth ≥ 16 · decorated-method

```text
🚀 CaelundasCommand.run(): Promise<void> [projects/caelundas/caelundas-cli/src/modules/caelundas/caelundas.command.ts:57]
   ↳ Runs the calendar pipeline: stores the perfective events a day at a time as each is detected, then the progressive…
  └─> ProgressiveService.detect(…): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/progressive/progressive.service.ts:107]
     ↳ Runs every domain's progressive detection, or only the families in `options.families`; given the sweep's input,…
    └─> ProgressiveService.getEventsWithEdges(…): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/progressive/progressive.service.ts:64]
       ↳ The perfective events with the boundary events the finders add outside the sweep's window; as they are when there is no…
      └─> EclipsesEdgesService.findEdgeEvents(window: SweepWindow, input: Input): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/eclipses-edges.service.ts:121]
         ↳ The eclipse events just outside the window, found by detecting over the hours either side of an edge an eclipse is…
        └─> EclipsesEdgesService.flatMap(…)(this: undefined, edge: Moment): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/eclipses-edges.service.ts:124]
          └─> EclipsesEdgesService.detectOver(first: Moment, last: Moment, input: Input): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/eclipses-edges.service.ts:50]
             ↳ Detects every eclipse event over a run of minutes, in order.
            └─> EclipsesService.detect(…): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/eclipses.service.ts:72]
               ↳ Detects solar and lunar eclipse events at a specific minute.
              └─> EclipseCalculationService.getTopocentricEventsForDetect(…): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/calculation/eclipse-calculation.service.ts:273]
                 ↳ Computes the observer's eclipse events: the geocentric lunar type and maximum, with the observer's own solar type from…
                └─> EclipseTopocentricService.getTopocentricEvents(…): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/geometry/eclipse-topocentric.service.ts:342]
                   ↳ The observer's eclipse events at a minute, read from the sky only during a global eclipse; solar types are local, lunar…
                  └─> EclipseTopocentricService.continueSolarOccurrence(…): SolarEclipseType | null [projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/geometry/eclipse-topocentric.service.ts:135]
                     ↳ Carries the observer's solar eclipse into `minute`, keeping its type while visible; null when no minute is visible.
                    └─> EclipseTopocentricService.getFirstLocalSolarEclipseType(…): SolarEclipseType [projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/geometry/eclipse-topocentric.service.ts:201]
                       ↳ The local type of a solar eclipse first seen at `minute`, from its closest visible approach; partial when none can be…
                      └─> EclipseTopocentricService.getClosestVisibleApproach(…): ClosestApproach | null [projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/geometry/eclipse-topocentric.service.ts:163]
                         ↳ The Moon's closest approach to the Sun over the visible run of minutes starting near `minute`; null when none is…
                        └─> EclipseGeometryService.getTopocentricSample(…): TopocentricSample | null [projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/geometry/eclipse-geometry.service.ts:330]
                           ↳ The observer's Sun and Moon at one minute, or null when the minute lies past the end of either body's horizon ephemeris.
                          └─> EclipseGeometryService.getTopocentricDisc(ephemeris: AzimuthElevationEphemeris, minuteIso: string): TopocentricDisc [projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/geometry/eclipse-geometry.service.ts:128]
                             ↳ Reads one body's topocentric disc at one minute from its horizon ephemeris.
                            └─> EclipseGeometryService.field(…): number [projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/geometry/eclipse-geometry.service.ts:132]
                              └─> EphemerisService.getAzimuthElevationFromEphemeris(…): number [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:197]
                                 ↳ Extracts one field of a horizon position: azimuth, elevation, ecliptic latitude or longitude, or semidiameter; throws…
```

**2. `PerfectiveService.detect`** — depth ≥ 15 · orphan-root

```text
🚀 PerfectiveService.detect(input: Input, options?: PerfectiveOptions): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/perfective.service.ts:251]
   ↳ Detects all perfective (instantaneous) astronomical events within the given date range.
  └─> PerfectiveService.detectByDay(input: Input, options?: PerfectiveOptions): Generator<DetectedCalendarEvent[]> [projects/caelundas/caelundas-cli/src/modules/perfective/perfective.service.ts:262]
     ↳ Detects the perfective events one local day at a time, so a caller can store each day's events before the next day is…
    └─> PerfectiveService.detectDayEvents(…): { events: DetectedCalendarEvent[]; previousAspectBodies: AspectBodies[]; } [projects/caelundas/caelundas-cli/src/modules/perfective/perfective.service.ts:73]
       ↳ Sweeps one day minute-by-minute, aggregating perfective events and rolling aspect state forward.
      └─> PerfectiveService.detectMinuteEvents(…): { aspectBodies: AspectBodies[]; events: DetectedCalendarEvent[]; } [projects/caelundas/caelundas-cli/src/modules/perfective/perfective.service.ts:119]
         ↳ Detects all minute-level event families and returns both events and updated aspect-body state.
        └─> PerfectiveService.detectObservationalEvents(…): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/perfective.service.ts:142]
           ↳ Detects local observational phenomena such as eclipses, crossings, twilights, and rises/sets.
          └─> EclipsesService.detect(…): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/eclipses.service.ts:72]
             ↳ Detects solar and lunar eclipse events at a specific minute.
            └─> EclipseCalculationService.getTopocentricEventsForDetect(…): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/calculation/eclipse-calculation.service.ts:273]
               ↳ Computes the observer's eclipse events: the geocentric lunar type and maximum, with the observer's own solar type from…
              └─> EclipseTopocentricService.getTopocentricEvents(…): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/geometry/eclipse-topocentric.service.ts:342]
                 ↳ The observer's eclipse events at a minute, read from the sky only during a global eclipse; solar types are local, lunar…
                └─> EclipseTopocentricService.continueSolarOccurrence(…): SolarEclipseType | null [projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/geometry/eclipse-topocentric.service.ts:135]
                   ↳ Carries the observer's solar eclipse into `minute`, keeping its type while visible; null when no minute is visible.
                  └─> EclipseTopocentricService.getFirstLocalSolarEclipseType(…): SolarEclipseType [projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/geometry/eclipse-topocentric.service.ts:201]
                     ↳ The local type of a solar eclipse first seen at `minute`, from its closest visible approach; partial when none can be…
                    └─> EclipseTopocentricService.getClosestVisibleApproach(…): ClosestApproach | null [projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/geometry/eclipse-topocentric.service.ts:163]
                       ↳ The Moon's closest approach to the Sun over the visible run of minutes starting near `minute`; null when none is…
                      └─> EclipseGeometryService.getTopocentricSample(…): TopocentricSample | null [projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/geometry/eclipse-geometry.service.ts:330]
                         ↳ The observer's Sun and Moon at one minute, or null when the minute lies past the end of either body's horizon ephemeris.
                        └─> EclipseGeometryService.getTopocentricDisc(ephemeris: AzimuthElevationEphemeris, minuteIso: string): TopocentricDisc [projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/geometry/eclipse-geometry.service.ts:128]
                           ↳ Reads one body's topocentric disc at one minute from its horizon ephemeris.
                          └─> EclipseGeometryService.field(…): number [projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/geometry/eclipse-geometry.service.ts:132]
                            └─> EphemerisService.getAzimuthElevationFromEphemeris(…): number [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:197]
                               ↳ Extracts one field of a horizon position: azimuth, elevation, ecliptic latitude or longitude, or semidiameter; throws…
```

**3. `ProgressiveService.anonymous`** — depth ≥ 15 · orphan-root

```text
🚀 ProgressiveService.anonymous(): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/progressive/progressive.service.ts:134]
  └─> IngressesService.detectProgressive(events: DetectedCalendarEvent[], window?: SweepWindow): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/ingresses/ingresses.service.ts:175]
     ↳ Pairs consecutive ingresses per body into sign stays; given the sweep window, also its edge stays and its decan and…
    └─> IngressStaysService.detect(events: DetectedCalendarEvent[], window: SweepWindow): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/ingresses/ingress-stays.service.ts:174]
       ↳ Every ingress body's stays in each decan and half of a sign across a window, edges at their true minute.
      └─> IngressStaysService.flatMap(…)(…): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/ingresses/ingress-stays.service.ts:178]
        └─> IngressStaysService.flatMap(…)(…): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/ingresses/ingress-stays.service.ts:179]
          └─> IngressStaysService.getStays(…): ZoneStay[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/ingresses/ingress-stays.service.ts:131]
             ↳ A body's stays in each slice, from the one underway at the window start to the one outlasting its end.
            └─> SignTransitsService.getZoneEntry(…): { index: number; start: Moment; } [projects/caelundas/caelundas-cli/src/modules/perfective/modules/ingresses/sign-transits.service.ts:139]
               ↳ The zone a sweep's first stay was in, and the minute it began; the range's first minute when it ends first.
              └─> SignTransitsService.getZoneAt(body: Body, minute: Moment, size: number): number [projects/caelundas/caelundas-cli/src/modules/perfective/modules/ingresses/sign-transits.service.ts:131]
                 ↳ The zone, a slice of `size` degrees counted from 0° Aries, a body is in at one minute.
                └─> SignTransitsService.getLongitudeAt(body: Body, minute: Moment): number [projects/caelundas/caelundas-cli/src/modules/perfective/modules/ingresses/sign-transits.service.ts:105]
                   ↳ The ecliptic longitude of a body at one minute, sampled directly from the ephemeris.
                  └─> EphemerisService.getCoordinateEphemerisByBody(…): Record<"lunar apogee" | "lunar perigee" | "north lunar node" | "south lunar node" | "ceres" | "chiron" | "juno" | "lilith" | "pallas" | "vesta" | "jupiter" | "mars" | "mercury" | ... 6 more ... | "venus", CoordinateEphemeris> [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:212]
                     ↳ Computes minute-by-minute ecliptic coordinates for all requested bodies.
                    └─> EphemerisCoordinateService.computeNodeBodyMinutes(args: { body: Node; end: Moment; start: Moment; }): CoordinateEphemeris [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/coordinates/ephemeris-coordinate.service.ts:181]
                       ↳ Computes minute-by-minute coordinates for a node (lunar/solar nodes and lunar perigee).
                      └─> EphemerisCoordinateService.computeNodeCoordinate(…): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/coordinates/ephemeris-coordinate.service.ts:95]
                         ↳ Computes node coordinate (lunar node or perigee). Dispatches to the appropriate computation based on node type.
                        └─> EphemerisCoordinateService.computeRegularNodeCoordinate(…): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/coordinates/ephemeris-coordinate.service.ts:110]
                           ↳ Computes regular lunar/solar node ecliptic coordinates. Adjusts south lunar node longitude by 180°.
                          └─> EphemerisConstantsService.assertSwissEphemerisResult(result: { error: string; flag: number; }, subject: SwissEphemerisSubject): void [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/constants-lookup/ephemeris-constants.service.ts:46]
                             ↳ Throws unless a `calc` or `pheno_ut` result came from the Swiss Ephemeris files; a built-in fallback throws…
                            └─> EphemerisUnavailableError.constructor(…): EphemerisUnavailableError [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.constants.ts:112]
```

<details>
<summary>144 more call stacks</summary>

**4. `ProgressiveService.anonymous`** — depth ≥ 14 · orphan-root

```text
🚀 ProgressiveService.anonymous(): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/progressive/progressive.service.ts:123]
  └─> AspectsService.detectProgressive(events: DetectedCalendarEvent[], window?: SweepWindow): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/aspects/aspects.service.ts:256]
     ↳ Pairs forming and dissolving events into spans; given the sweep window, first completes the aspects it cuts off.
    └─> AspectEdgesService.complete(events: DetectedCalendarEvent[], window: SweepWindow): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/aspects/modules/calculation/aspect-edges.service.ts:324]
       ↳ The forming and dissolving events a sweep window cut off, at their true minutes.
      └─> AspectEdgesService.flatMap(…)(this: undefined, group: AspectGroup): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/aspects/modules/calculation/aspect-edges.service.ts:333]
        └─> AspectEdgesService.completeGroup(group: AspectGroup, window: SweepWindow): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/aspects/modules/calculation/aspect-edges.service.ts:144]
           ↳ The boundary events one pair's aspect lacks, at the window start and end.
          └─> AspectEdgesService.flatMap(…)(…): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/aspects/modules/calculation/aspect-edges.service.ts:159]
            └─> AspectEdgesService.findEdge(…): AspectEdge | undefined [projects/caelundas/caelundas-cli/src/modules/aspects/modules/calculation/aspect-edges.service.ts:174]
               ↳ The edge of a pair's orb, searching from a window edge; the range's first or last minute when clipped.
              └─> AspectEdgesService.isInOrb(group: AspectGroup, minute: Moment): boolean [projects/caelundas/caelundas-cli/src/modules/aspects/modules/calculation/aspect-edges.service.ts:258]
                 ↳ Whether a pair is within orb of the aspect at one minute.
                └─> EphemerisService.getCoordinateEphemerisByBody(…): Record<"lunar apogee" | "lunar perigee" | "north lunar node" | "south lunar node" | "ceres" | "chiron" | "juno" | "lilith" | "pallas" | "vesta" | "jupiter" | "mars" | "mercury" | ... 6 more ... | "venus", CoordinateEphemeris> [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:212]
                   ↳ Computes minute-by-minute ecliptic coordinates for all requested bodies.
                  └─> EphemerisCoordinateService.computeNodeBodyMinutes(args: { body: Node; end: Moment; start: Moment; }): CoordinateEphemeris [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/coordinates/ephemeris-coordinate.service.ts:181]
                     ↳ Computes minute-by-minute coordinates for a node (lunar/solar nodes and lunar perigee).
                    └─> EphemerisCoordinateService.computeNodeCoordinate(…): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/coordinates/ephemeris-coordinate.service.ts:95]
                       ↳ Computes node coordinate (lunar node or perigee). Dispatches to the appropriate computation based on node type.
                      └─> EphemerisCoordinateService.computeRegularNodeCoordinate(…): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/coordinates/ephemeris-coordinate.service.ts:110]
                         ↳ Computes regular lunar/solar node ecliptic coordinates. Adjusts south lunar node longitude by 180°.
                        └─> EphemerisConstantsService.assertSwissEphemerisResult(result: { error: string; flag: number; }, subject: SwissEphemerisSubject): void [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/constants-lookup/ephemeris-constants.service.ts:46]
                           ↳ Throws unless a `calc` or `pheno_ut` result came from the Swiss Ephemeris files; a built-in fallback throws…
                          └─> EphemerisUnavailableError.constructor(…): EphemerisUnavailableError [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.constants.ts:112]
```

**5. `ProgressiveService.anonymous`** — depth ≥ 12 · orphan-root

```text
🚀 ProgressiveService.anonymous(): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/progressive/progressive.service.ts:127]
  └─> RetrogradesService.detectProgressive(events: DetectedCalendarEvent[], window?: SweepWindow): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/retrogrades/retrogrades.service.ts:446]
     ↳ Pairs a planet's stations into retrograde and direct periods; with the sweep window, edge stations complete the cut-off…
    └─> RetrogradesService.flatMap(…)(…): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/retrogrades/retrogrades.service.ts:452]
      └─> RetrogradesService.getEdgeStations(body: RetrogradeBody, window: SweepWindow): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/retrogrades/retrogrades.service.ts:143]
         ↳ The stations just outside a window: the one beginning its first stay, the one ending its last.
        └─> RetrogradesService.findStation(…): { kind: OrbitalDirection; minute: Moment; } | undefined [projects/caelundas/caelundas-cli/src/modules/perfective/modules/retrogrades/retrogrades.service.ts:83]
           ↳ The station ending the stay a planet is in at `from`: probed daily, then scanned; the range's limit where it ends first.
          └─> RetrogradesService.isRetrogradeAt(body: RetrogradeBody, minute: Moment): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/retrogrades/retrogrades.service.ts:346]
             ↳ Whether a planet moves backward at a minute: its longitude falls over the next minute.
            └─> EphemerisService.getCoordinateEphemerisByBody(…): Record<"lunar apogee" | "lunar perigee" | "north lunar node" | "south lunar node" | "ceres" | "chiron" | "juno" | "lilith" | "pallas" | "vesta" | "jupiter" | "mars" | "mercury" | ... 6 more ... | "venus", CoordinateEphemeris> [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:212]
               ↳ Computes minute-by-minute ecliptic coordinates for all requested bodies.
              └─> EphemerisCoordinateService.computeNodeBodyMinutes(args: { body: Node; end: Moment; start: Moment; }): CoordinateEphemeris [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/coordinates/ephemeris-coordinate.service.ts:181]
                 ↳ Computes minute-by-minute coordinates for a node (lunar/solar nodes and lunar perigee).
                └─> EphemerisCoordinateService.computeNodeCoordinate(…): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/coordinates/ephemeris-coordinate.service.ts:95]
                   ↳ Computes node coordinate (lunar node or perigee). Dispatches to the appropriate computation based on node type.
                  └─> EphemerisCoordinateService.computeRegularNodeCoordinate(…): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/coordinates/ephemeris-coordinate.service.ts:110]
                     ↳ Computes regular lunar/solar node ecliptic coordinates. Adjusts south lunar node longitude by 180°.
                    └─> EphemerisConstantsService.assertSwissEphemerisResult(result: { error: string; flag: number; }, subject: SwissEphemerisSubject): void [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/constants-lookup/ephemeris-constants.service.ts:46]
                       ↳ Throws unless a `calc` or `pheno_ut` result came from the Swiss Ephemeris files; a built-in fallback throws…
                      └─> EphemerisUnavailableError.constructor(…): EphemerisUnavailableError [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.constants.ts:112]
```

**6. `MetricExpressionsCommand.run`** — depth ≥ 11 · decorated-method

```text
🚀 MetricExpressionsCommand.run(…): Promise<void> [projects/caelundas/caelundas-cli/src/modules/refresh-metrics/modules/metric-expressions/metric-expressions.command.ts:64]
   ↳ Writes or checks the marker block of the Markdown file.
  └─> MetricExpressionsService.sync({ check, outputMarkdown }: MetricExpressionsSync): Promise<void> [projects/caelundas/caelundas-cli/src/modules/refresh-metrics/modules/metric-expressions/metric-expressions.service.ts:401]
     ↳ Writes the marker block from the database; with `check`, only fails when it differs.
    └─> MetricExpressionsService.spliceMetricExpressionsMarkdown(content: string | undefined, trees: readonly MetricExpressionTree[]): string [projects/caelundas/caelundas-cli/src/modules/refresh-metrics/modules/metric-expressions/metric-expressions.service.ts:372]
       ↳ Splices the block into `content` between its anchors, or after its prose.
      └─> MetricExpressionsService.renderMetricExpressionsBlock(trees: readonly MetricExpressionTree[]): string [projects/caelundas/caelundas-cli/src/modules/refresh-metrics/modules/metric-expressions/metric-expressions.service.ts:337]
         ↳ The generated block of the Markdown file: a table of the metrics and their infix expressions, each linking to its…
        └─> MetricExpressionsService.flatMap(…)(this: undefined, unit: string): string[] [projects/caelundas/caelundas-cli/src/modules/refresh-metrics/modules/metric-expressions/metric-expressions.service.ts:355]
          └─> MetricExpressionsService.renderFlowchart(trees: readonly MetricExpressionTree[]): string[] [projects/caelundas/caelundas-cli/src/modules/refresh-metrics/modules/metric-expressions/metric-expressions.service.ts:211]
             ↳ The metrics as one flowchart: a subgraph each, top to bottom inside, laid out in rows.
            └─> MetricExpressionsService.entriesOfMetric(…): MetricExpressionEntry[] [projects/caelundas/caelundas-cli/src/modules/refresh-metrics/modules/metric-expressions/metric-expressions.service.ts:93]
               ↳ A metric's nodes: its root, then its expression, or only its measure when that is all it reads.
              └─> MetricExpressionsService.entriesOf(…): void (cycle) [projects/caelundas/caelundas-cli/src/modules/refresh-metrics/modules/metric-expressions/metric-expressions.service.ts:64]
                 ↳ Adds the node, then its operands, numbering them when their order matters.
                └─> MetricExpressionsService.forEach(…)(child: MetricExpressionNode, index: number): void (cycle) [projects/caelundas/caelundas-cli/src/modules/refresh-metrics/modules/metric-expressions/metric-expressions.service.ts:79]
                  └─> MetricExpressionsService.labelOf(node: MetricExpressionNode): string [projects/caelundas/caelundas-cli/src/modules/refresh-metrics/modules/metric-expressions/metric-expressions.service.ts:119]
                     ↳ A node's text, with no HTML: `"` becomes `'` and angle brackets go.
                    └─> MetricExpressionsService.plainText(text: string): string [projects/caelundas/caelundas-cli/src/modules/refresh-metrics/modules/metric-expressions/metric-expressions.service.ts:202]
                       ↳ The text with `"` as `'` and angle brackets removed.
```

**7. `PhasesEdgesService.detectAt`** — depth ≥ 10 · orphan-root

```text
🚀 PhasesEdgesService.detectAt(minute: moment.Moment): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/phases-edges.service.ts:251]
  └─> PhasesEdgesService.detectAt(…): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/phases-edges.service.ts:63]
     ↳ Detects the phase events a planet has at a minute, from the ephemeris a sweep would have read around it.
    └─> PhasesService.getMartianPhaseEvents(args: MartianPhaseEventArguments): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/phases.service.ts:116]
       ↳ Produces Martian phase events for one minute using precomputed phase parameters.
      └─> MartianPhaseService.getMartianPhaseEvents(args: MartianPhaseEventArguments): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/modules/martian/martian-phase.service.ts:107]
         ↳ Produces Martian phase events for one minute using precomputed phase parameters.
        └─> MartianPhaseService.detectMartianPhases(parameters: PhaseParameters, minute: Moment): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/modules/martian/martian-phase.service.ts:48]
           ↳ Detects martian phases.
          └─> PhaseCalculationService.isMorningRise(args: RiseSetLongitudeArguments): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/modules/calculation/phase-calculation.service.ts:330]
             ↳ Determines whether planet rises in morning.
            └─> PhaseCalculationService.isMorning(args: CurrentLongitudeArguments): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/modules/calculation/phase-calculation.service.ts:323]
               ↳ Determines whether planet is in morning position (western).
              └─> PhaseCalculationService.isWestern(args: CurrentLongitudeArguments): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/modules/calculation/phase-calculation.service.ts:412]
                 ↳ Determines whether planet is west of sun, by the wrapped signed elongation.
                └─> PhaseCalculationService.getSignedElongation(args: CurrentLongitudeArguments): number [projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/modules/calculation/phase-calculation.service.ts:82]
                   ↳ Signed elongation of the planet from the Sun in (−180°, 180°]: positive east, negative west, wrapped across 0° Aries.
                  └─> MathService.normalizeDegrees(degrees: number): number [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/math/math.service.ts:138]
                     ↳ Normalizes an angle in degrees to [0, 360).
```

**8. `TwilightsEdgesService.stateAt`** — depth ≥ 10 · orphan-root

```text
🚀 TwilightsEdgesService.stateAt(minute: Moment): number [projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/modules/edges/twilights-edges.service.ts:85]
  └─> TwilightsEdgesService.getTwilightBand(input: Input, minute: Moment): number [projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/modules/edges/twilights-edges.service.ts:62]
     ↳ Which band of the twilights the Sun is in at a minute: below astronomical twilight, in it, in nautical twilight, or…
    └─> TwilightsEdgesService.getSunHorizon(…): AzimuthElevationEphemeris [projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/modules/edges/twilights-edges.service.ts:44]
       ↳ The Sun's horizon positions at the observer, a minute either side.
      └─> EphemerisService.getAzimuthElevationEphemerisByBody(…): Record<"lunar apogee" | "lunar perigee" | "north lunar node" | "south lunar node" | "ceres" | "chiron" | "juno" | "lilith" | "pallas" | "vesta" | "jupiter" | "mars" | "mercury" | ... 6 more ... | "venus", AzimuthElevationEphemeris> [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:168]
         ↳ Computes minute-by-minute horizontal coordinates (azimuth, apparent elevation) for the requested bodies at the…
        └─> EphemerisHorizonService.computeAzimuthElevationForBody(…): AzimuthElevationEphemeris [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/horizon/ephemeris-horizon.service.ts:43]
           ↳ Minute-by-minute azimuth and apparent elevation for a body at the observer's location; azimuth runs clockwise from…
          └─> EphemerisHorizonService.computeAzimuthElevationForMinute(…): HorizonPosition [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/horizon/ephemeris-horizon.service.ts:70]
             ↳ Horizontal coordinates for a body at one moment, with parallax applied; Swiss Ephemeris measures azimuth from South, so…
            └─> EphemerisCoordinateService.getTopocentricBodyCoordinates(…): { distance: number; latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/coordinates/ephemeris-coordinate.service.ts:221]
               ↳ Apparent ecliptic position from sea level rather than Earth's center; `set_topo` is global state, so it is set on every…
              └─> EphemerisCoordinateService.computeBodyCoordinates(…): { distance: number; distanceSpeed: number; latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/coordinates/ephemeris-coordinate.service.ts:44]
                 ↳ Computes body ecliptic coordinates (longitude, latitude, distance) with the given flags.
                └─> EphemerisConstantsService.assertSwissEphemerisResult(result: { error: string; flag: number; }, subject: SwissEphemerisSubject): void [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/constants-lookup/ephemeris-constants.service.ts:46]
                   ↳ Throws unless a `calc` or `pheno_ut` result came from the Swiss Ephemeris files; a built-in fallback throws…
                  └─> EphemerisUnavailableError.constructor(…): EphemerisUnavailableError [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.constants.ts:112]
```

**9. `SignTransitsService.isInside`** — depth ≥ 9 · orphan-root

```text
🚀 SignTransitsService.isInside(minute: Moment): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/ingresses/sign-transits.service.ts:60]
  └─> SignTransitsService.getZoneAt(body: Body, minute: Moment, size: number): number [projects/caelundas/caelundas-cli/src/modules/perfective/modules/ingresses/sign-transits.service.ts:131]
     ↳ The zone, a slice of `size` degrees counted from 0° Aries, a body is in at one minute.
    └─> SignTransitsService.getLongitudeAt(body: Body, minute: Moment): number [projects/caelundas/caelundas-cli/src/modules/perfective/modules/ingresses/sign-transits.service.ts:105]
       ↳ The ecliptic longitude of a body at one minute, sampled directly from the ephemeris.
      └─> EphemerisService.getCoordinateEphemerisByBody(…): Record<"lunar apogee" | "lunar perigee" | "north lunar node" | "south lunar node" | "ceres" | "chiron" | "juno" | "lilith" | "pallas" | "vesta" | "jupiter" | "mars" | "mercury" | ... 6 more ... | "venus", CoordinateEphemeris> [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:212]
         ↳ Computes minute-by-minute ecliptic coordinates for all requested bodies.
        └─> EphemerisCoordinateService.computeNodeBodyMinutes(args: { body: Node; end: Moment; start: Moment; }): CoordinateEphemeris [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/coordinates/ephemeris-coordinate.service.ts:181]
           ↳ Computes minute-by-minute coordinates for a node (lunar/solar nodes and lunar perigee).
          └─> EphemerisCoordinateService.computeNodeCoordinate(…): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/coordinates/ephemeris-coordinate.service.ts:95]
             ↳ Computes node coordinate (lunar node or perigee). Dispatches to the appropriate computation based on node type.
            └─> EphemerisCoordinateService.computeRegularNodeCoordinate(…): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/coordinates/ephemeris-coordinate.service.ts:110]
               ↳ Computes regular lunar/solar node ecliptic coordinates. Adjusts south lunar node longitude by 180°.
              └─> EphemerisConstantsService.assertSwissEphemerisResult(result: { error: string; flag: number; }, subject: SwissEphemerisSubject): void [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/constants-lookup/ephemeris-constants.service.ts:46]
                 ↳ Throws unless a `calc` or `pheno_ut` result came from the Swiss Ephemeris files; a built-in fallback throws…
                └─> EphemerisUnavailableError.constructor(…): EphemerisUnavailableError [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.constants.ts:112]
```

**10. `SignTransitsService.getSignAt`** — depth ≥ 9 · orphan-root

```text
🚀 SignTransitsService.getSignAt(body: Body, minute: Moment): Sign [projects/caelundas/caelundas-cli/src/modules/perfective/modules/ingresses/sign-transits.service.ts:123]
   ↳ The sign a body is in at one minute, sampled directly from the ephemeris.
  └─> SignTransitsService.getZoneAt(body: Body, minute: Moment, size: number): number [projects/caelundas/caelundas-cli/src/modules/perfective/modules/ingresses/sign-transits.service.ts:131]
     ↳ The zone, a slice of `size` degrees counted from 0° Aries, a body is in at one minute.
    └─> SignTransitsService.getLongitudeAt(body: Body, minute: Moment): number [projects/caelundas/caelundas-cli/src/modules/perfective/modules/ingresses/sign-transits.service.ts:105]
       ↳ The ecliptic longitude of a body at one minute, sampled directly from the ephemeris.
      └─> EphemerisService.getCoordinateEphemerisByBody(…): Record<"lunar apogee" | "lunar perigee" | "north lunar node" | "south lunar node" | "ceres" | "chiron" | "juno" | "lilith" | "pallas" | "vesta" | "jupiter" | "mars" | "mercury" | ... 6 more ... | "venus", CoordinateEphemeris> [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:212]
         ↳ Computes minute-by-minute ecliptic coordinates for all requested bodies.
        └─> EphemerisCoordinateService.computeNodeBodyMinutes(args: { body: Node; end: Moment; start: Moment; }): CoordinateEphemeris [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/coordinates/ephemeris-coordinate.service.ts:181]
           ↳ Computes minute-by-minute coordinates for a node (lunar/solar nodes and lunar perigee).
          └─> EphemerisCoordinateService.computeNodeCoordinate(…): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/coordinates/ephemeris-coordinate.service.ts:95]
             ↳ Computes node coordinate (lunar node or perigee). Dispatches to the appropriate computation based on node type.
            └─> EphemerisCoordinateService.computeRegularNodeCoordinate(…): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/coordinates/ephemeris-coordinate.service.ts:110]
               ↳ Computes regular lunar/solar node ecliptic coordinates. Adjusts south lunar node longitude by 180°.
              └─> EphemerisConstantsService.assertSwissEphemerisResult(result: { error: string; flag: number; }, subject: SwissEphemerisSubject): void [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/constants-lookup/ephemeris-constants.service.ts:46]
                 ↳ Throws unless a `calc` or `pheno_ut` result came from the Swiss Ephemeris files; a built-in fallback throws…
                └─> EphemerisUnavailableError.constructor(…): EphemerisUnavailableError [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.constants.ts:112]
```

**11. `PhasesService.detect`** — depth 9 · orphan-root

```text
🚀 PhasesService.detect(args: DetectPlanetaryEventsArguments): DetectedCalendarEvent[] ⚠ deprecated [projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/phases.service.ts:52]
   ↳ Detects planetary phase events at a minute for Venus, Mercury, and Mars.
  └─> PhasesService.getMartianPhaseEvents(args: MartianPhaseEventArguments): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/phases.service.ts:116]
     ↳ Produces Martian phase events for one minute using precomputed phase parameters.
    └─> MartianPhaseService.getMartianPhaseEvents(args: MartianPhaseEventArguments): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/modules/martian/martian-phase.service.ts:107]
       ↳ Produces Martian phase events for one minute using precomputed phase parameters.
      └─> MartianPhaseService.detectMartianPhases(parameters: PhaseParameters, minute: Moment): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/modules/martian/martian-phase.service.ts:48]
         ↳ Detects martian phases.
        └─> PhaseCalculationService.isMorningRise(args: RiseSetLongitudeArguments): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/modules/calculation/phase-calculation.service.ts:330]
           ↳ Determines whether planet rises in morning.
          └─> PhaseCalculationService.isMorning(args: CurrentLongitudeArguments): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/modules/calculation/phase-calculation.service.ts:323]
             ↳ Determines whether planet is in morning position (western).
            └─> PhaseCalculationService.isWestern(args: CurrentLongitudeArguments): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/modules/calculation/phase-calculation.service.ts:412]
               ↳ Determines whether planet is west of sun, by the wrapped signed elongation.
              └─> PhaseCalculationService.getSignedElongation(args: CurrentLongitudeArguments): number [projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/modules/calculation/phase-calculation.service.ts:82]
                 ↳ Signed elongation of the planet from the Sun in (−180°, 180°]: positive east, negative west, wrapped across 0° Aries.
                └─> MathService.normalizeDegrees(degrees: number): number [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/math/math.service.ts:138]
                   ↳ Normalizes an angle in degrees to [0, 360).
```

**12. `DailyCyclesEdgesService.detectAt`** — depth ≥ 9 · orphan-root

```text
🚀 DailyCyclesEdgesService.detectAt(minute: Moment): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles-edges.service.ts:69]
  └─> DailyCyclesEdgesService.getMoonHorizon(input: Input, minute: Moment): AzimuthElevationEphemeris [projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles-edges.service.ts:48]
     ↳ The Moon's horizon positions at the observer, a minute either side.
    └─> EphemerisService.getAzimuthElevationEphemerisByBody(…): Record<"lunar apogee" | "lunar perigee" | "north lunar node" | "south lunar node" | "ceres" | "chiron" | "juno" | "lilith" | "pallas" | "vesta" | "jupiter" | "mars" | "mercury" | ... 6 more ... | "venus", AzimuthElevationEphemeris> [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:168]
       ↳ Computes minute-by-minute horizontal coordinates (azimuth, apparent elevation) for the requested bodies at the…
      └─> EphemerisHorizonService.computeAzimuthElevationForBody(…): AzimuthElevationEphemeris [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/horizon/ephemeris-horizon.service.ts:43]
         ↳ Minute-by-minute azimuth and apparent elevation for a body at the observer's location; azimuth runs clockwise from…
        └─> EphemerisHorizonService.computeAzimuthElevationForMinute(…): HorizonPosition [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/horizon/ephemeris-horizon.service.ts:70]
           ↳ Horizontal coordinates for a body at one moment, with parallax applied; Swiss Ephemeris measures azimuth from South, so…
          └─> EphemerisCoordinateService.getTopocentricBodyCoordinates(…): { distance: number; latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/coordinates/ephemeris-coordinate.service.ts:221]
             ↳ Apparent ecliptic position from sea level rather than Earth's center; `set_topo` is global state, so it is set on every…
            └─> EphemerisCoordinateService.computeBodyCoordinates(…): { distance: number; distanceSpeed: number; latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/coordinates/ephemeris-coordinate.service.ts:44]
               ↳ Computes body ecliptic coordinates (longitude, latitude, distance) with the given flags.
              └─> EphemerisConstantsService.assertSwissEphemerisResult(result: { error: string; flag: number; }, subject: SwissEphemerisSubject): void [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/constants-lookup/ephemeris-constants.service.ts:46]
                 ↳ Throws unless a `calc` or `pheno_ut` result came from the Swiss Ephemeris files; a built-in fallback throws…
                └─> EphemerisUnavailableError.constructor(…): EphemerisUnavailableError [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.constants.ts:112]
```

**13. `DailyCyclesEdgesService.stateAt`** — depth ≥ 9 · orphan-root

```text
🚀 DailyCyclesEdgesService.stateAt(minute: Moment): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles-edges.service.ts:76]
  └─> DailyCyclesEdgesService.getMoonHorizon(input: Input, minute: Moment): AzimuthElevationEphemeris [projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles-edges.service.ts:48]
     ↳ The Moon's horizon positions at the observer, a minute either side.
    └─> EphemerisService.getAzimuthElevationEphemerisByBody(…): Record<"lunar apogee" | "lunar perigee" | "north lunar node" | "south lunar node" | "ceres" | "chiron" | "juno" | "lilith" | "pallas" | "vesta" | "jupiter" | "mars" | "mercury" | ... 6 more ... | "venus", AzimuthElevationEphemeris> [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:168]
       ↳ Computes minute-by-minute horizontal coordinates (azimuth, apparent elevation) for the requested bodies at the…
      └─> EphemerisHorizonService.computeAzimuthElevationForBody(…): AzimuthElevationEphemeris [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/horizon/ephemeris-horizon.service.ts:43]
         ↳ Minute-by-minute azimuth and apparent elevation for a body at the observer's location; azimuth runs clockwise from…
        └─> EphemerisHorizonService.computeAzimuthElevationForMinute(…): HorizonPosition [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/horizon/ephemeris-horizon.service.ts:70]
           ↳ Horizontal coordinates for a body at one moment, with parallax applied; Swiss Ephemeris measures azimuth from South, so…
          └─> EphemerisCoordinateService.getTopocentricBodyCoordinates(…): { distance: number; latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/coordinates/ephemeris-coordinate.service.ts:221]
             ↳ Apparent ecliptic position from sea level rather than Earth's center; `set_topo` is global state, so it is set on every…
            └─> EphemerisCoordinateService.computeBodyCoordinates(…): { distance: number; distanceSpeed: number; latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/coordinates/ephemeris-coordinate.service.ts:44]
               ↳ Computes body ecliptic coordinates (longitude, latitude, distance) with the given flags.
              └─> EphemerisConstantsService.assertSwissEphemerisResult(result: { error: string; flag: number; }, subject: SwissEphemerisSubject): void [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/constants-lookup/ephemeris-constants.service.ts:46]
                 ↳ Throws unless a `calc` or `pheno_ut` result came from the Swiss Ephemeris files; a built-in fallback throws…
                └─> EphemerisUnavailableError.constructor(…): EphemerisUnavailableError [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.constants.ts:112]
```

**14. `TwilightsEdgesService.detectAt`** — depth ≥ 9 · orphan-root

```text
🚀 TwilightsEdgesService.detectAt(minute: Moment): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/modules/edges/twilights-edges.service.ts:80]
  └─> TwilightsEdgesService.getSunHorizon(…): AzimuthElevationEphemeris [projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/modules/edges/twilights-edges.service.ts:44]
     ↳ The Sun's horizon positions at the observer, a minute either side.
    └─> EphemerisService.getAzimuthElevationEphemerisByBody(…): Record<"lunar apogee" | "lunar perigee" | "north lunar node" | "south lunar node" | "ceres" | "chiron" | "juno" | "lilith" | "pallas" | "vesta" | "jupiter" | "mars" | "mercury" | ... 6 more ... | "venus", AzimuthElevationEphemeris> [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:168]
       ↳ Computes minute-by-minute horizontal coordinates (azimuth, apparent elevation) for the requested bodies at the…
      └─> EphemerisHorizonService.computeAzimuthElevationForBody(…): AzimuthElevationEphemeris [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/horizon/ephemeris-horizon.service.ts:43]
         ↳ Minute-by-minute azimuth and apparent elevation for a body at the observer's location; azimuth runs clockwise from…
        └─> EphemerisHorizonService.computeAzimuthElevationForMinute(…): HorizonPosition [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/horizon/ephemeris-horizon.service.ts:70]
           ↳ Horizontal coordinates for a body at one moment, with parallax applied; Swiss Ephemeris measures azimuth from South, so…
          └─> EphemerisCoordinateService.getTopocentricBodyCoordinates(…): { distance: number; latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/coordinates/ephemeris-coordinate.service.ts:221]
             ↳ Apparent ecliptic position from sea level rather than Earth's center; `set_topo` is global state, so it is set on every…
            └─> EphemerisCoordinateService.computeBodyCoordinates(…): { distance: number; distanceSpeed: number; latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/coordinates/ephemeris-coordinate.service.ts:44]
               ↳ Computes body ecliptic coordinates (longitude, latitude, distance) with the given flags.
              └─> EphemerisConstantsService.assertSwissEphemerisResult(result: { error: string; flag: number; }, subject: SwissEphemerisSubject): void [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/constants-lookup/ephemeris-constants.service.ts:46]
                 ↳ Throws unless a `calc` or `pheno_ut` result came from the Swiss Ephemeris files; a built-in fallback throws…
                └─> EphemerisUnavailableError.constructor(…): EphemerisUnavailableError [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.constants.ts:112]
```

**15. `SkyfieldCommand.run`** — depth 8 · decorated-method

```text
🚀 SkyfieldCommand.run(_passedParameters: string[], options?: SkyfieldCommandOptions): Promise<void> [projects/caelundas/caelundas-cli/src/modules/skyfield/skyfield.command.ts:91]
   ↳ Ingests the three files.
  └─> SkyfieldService.ingest(files: SkyfieldFiles): Promise<SkyfieldRows> [projects/caelundas/caelundas-cli/src/modules/skyfield/skyfield.service.ts:296]
     ↳ Reads the three files, builds the rows and replaces the tables' rows with them, returning what was written.
    └─> SkyfieldService.buildSkyfieldRows(sources: SkyfieldSources): SkyfieldRows [projects/caelundas/caelundas-cli/src/modules/skyfield/skyfield.service.ts:218]
       ↳ Builds the skyfield's rows from the three files: stars as bright as the eye sees, plus any fainter one a figure joins.
      └─> SkyfieldService.traceConstellationEdges(text: string, index: StarIndex): ReadonlyMap<string, ConstellationEdgeRow[]> [projects/caelundas/caelundas-cli/src/modules/skyfield/skyfield.service.ts:369]
         ↳ Reads figures as segments between catalog stars by Hipparcos number, grouped by constellation, dropping ends with no…
        └─> SkyfieldService.map(…)(vertex: [number, number]): CatalogStar | undefined [projects/caelundas/caelundas-cli/src/modules/skyfield/skyfield.service.ts:380]
          └─> SkyfieldService.findStar(index: StarIndex, vertex: readonly [number, number]): CatalogStar | undefined [projects/caelundas/caelundas-cli/src/modules/skyfield/skyfield.service.ts:252]
             ↳ The catalog star a vertex of a figure lies on, within the tolerance, or nothing.
            └─> SkyfieldService.map(…)(star: CatalogStar): { separation: number; star: CatalogStar; } [projects/caelundas/caelundas-cli/src/modules/skyfield/skyfield.service.ts:261]
              └─> SkyfieldService.measureSeparation(star: CatalogStar, [longitude, latitude]: readonly [number, number]): number [projects/caelundas/caelundas-cli/src/modules/skyfield/skyfield.service.ts:111]
                 ↳ The degrees between a star and a vertex, along the sky, close enough for the small separations matching compares.
```

**16. `MajorAspectsService.detect`** — depth ≥ 8 · orphan-root

```text
🚀 MajorAspectsService.detect(…): DetectedCalendarEvent | null [projects/caelundas/caelundas-cli/src/modules/aspects/modules/major-aspects/major-aspects.service.ts:149]
  └─> MajorAspectsService.detectAspectForBodyPair(args: DetectAspectForBodyPairArguments): DetectedCalendarEvent | null [projects/caelundas/caelundas-cli/src/modules/aspects/modules/major-aspects/major-aspects.service.ts:63]
     ↳ Detects aspect for body pair.
    └─> MajorAspectsService.buildMajorAspectEvent(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/aspects/modules/major-aspects/major-aspects.service.ts:128]
       ↳ Builds the major aspect event for two bodies; throws when none is within orb.
      └─> MajorAspectEventService.buildMajorAspectEvent(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/aspects/modules/major-aspects/major-aspect-event.service.ts:119]
         ↳ Resolves and builds a typed major-aspect event for two body longitudes.
        └─> MajorAspectEventService.getMajorAspect(args: { longitudeBody1: number; longitudeBody2: number; }): MajorAspect | null [projects/caelundas/caelundas-cli/src/modules/aspects/modules/major-aspects/major-aspect-event.service.ts:154]
           ↳ Returns the first in-orb major aspect for two longitudes.
          └─> AspectsUtilitiesService.isAspect(…): boolean [projects/caelundas/caelundas-cli/src/modules/aspects/modules/utilities/aspects-utilities.service.ts:322]
             ↳ Returns `true` when the angular separation between two bodies falls within the configured orb for the given aspect.
            └─> MathService.getAngle(longitude1: Longitude, longitude2: Longitude): number [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/math/math.service.ts:57]
               ↳ Shortest angular distance between two longitudes, in [0, 180]; wraps around 0°/360°.
              └─> MathService.normalizeDegrees(degrees: number): number [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/math/math.service.ts:138]
                 ↳ Normalizes an angle in degrees to [0, 360).
```

**17. `AspectEdgesService.isInside`** — depth ≥ 8 · orphan-root

```text
🚀 AspectEdgesService.isInside(minute: Moment): boolean [projects/caelundas/caelundas-cli/src/modules/aspects/modules/calculation/aspect-edges.service.ts:191]
  └─> AspectEdgesService.isInOrb(group: AspectGroup, minute: Moment): boolean [projects/caelundas/caelundas-cli/src/modules/aspects/modules/calculation/aspect-edges.service.ts:258]
     ↳ Whether a pair is within orb of the aspect at one minute.
    └─> EphemerisService.getCoordinateEphemerisByBody(…): Record<"lunar apogee" | "lunar perigee" | "north lunar node" | "south lunar node" | "ceres" | "chiron" | "juno" | "lilith" | "pallas" | "vesta" | "jupiter" | "mars" | "mercury" | ... 6 more ... | "venus", CoordinateEphemeris> [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:212]
       ↳ Computes minute-by-minute ecliptic coordinates for all requested bodies.
      └─> EphemerisCoordinateService.computeNodeBodyMinutes(args: { body: Node; end: Moment; start: Moment; }): CoordinateEphemeris [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/coordinates/ephemeris-coordinate.service.ts:181]
         ↳ Computes minute-by-minute coordinates for a node (lunar/solar nodes and lunar perigee).
        └─> EphemerisCoordinateService.computeNodeCoordinate(…): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/coordinates/ephemeris-coordinate.service.ts:95]
           ↳ Computes node coordinate (lunar node or perigee). Dispatches to the appropriate computation based on node type.
          └─> EphemerisCoordinateService.computeRegularNodeCoordinate(…): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/coordinates/ephemeris-coordinate.service.ts:110]
             ↳ Computes regular lunar/solar node ecliptic coordinates. Adjusts south lunar node longitude by 180°.
            └─> EphemerisConstantsService.assertSwissEphemerisResult(result: { error: string; flag: number; }, subject: SwissEphemerisSubject): void [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/constants-lookup/ephemeris-constants.service.ts:46]
               ↳ Throws unless a `calc` or `pheno_ut` result came from the Swiss Ephemeris files; a built-in fallback throws…
              └─> EphemerisUnavailableError.constructor(…): EphemerisUnavailableError [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.constants.ts:112]
```

**18. `RetrogradesService.isInside`** — depth ≥ 8 · orphan-root

```text
🚀 RetrogradesService.isInside(minute: moment.Moment): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/retrogrades/retrogrades.service.ts:98]
  └─> RetrogradesService.isRetrogradeAt(body: RetrogradeBody, minute: Moment): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/retrogrades/retrogrades.service.ts:346]
     ↳ Whether a planet moves backward at a minute: its longitude falls over the next minute.
    └─> EphemerisService.getCoordinateEphemerisByBody(…): Record<"lunar apogee" | "lunar perigee" | "north lunar node" | "south lunar node" | "ceres" | "chiron" | "juno" | "lilith" | "pallas" | "vesta" | "jupiter" | "mars" | "mercury" | ... 6 more ... | "venus", CoordinateEphemeris> [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:212]
       ↳ Computes minute-by-minute ecliptic coordinates for all requested bodies.
      └─> EphemerisCoordinateService.computeNodeBodyMinutes(args: { body: Node; end: Moment; start: Moment; }): CoordinateEphemeris [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/coordinates/ephemeris-coordinate.service.ts:181]
         ↳ Computes minute-by-minute coordinates for a node (lunar/solar nodes and lunar perigee).
        └─> EphemerisCoordinateService.computeNodeCoordinate(…): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/coordinates/ephemeris-coordinate.service.ts:95]
           ↳ Computes node coordinate (lunar node or perigee). Dispatches to the appropriate computation based on node type.
          └─> EphemerisCoordinateService.computeRegularNodeCoordinate(…): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/coordinates/ephemeris-coordinate.service.ts:110]
             ↳ Computes regular lunar/solar node ecliptic coordinates. Adjusts south lunar node longitude by 180°.
            └─> EphemerisConstantsService.assertSwissEphemerisResult(result: { error: string; flag: number; }, subject: SwissEphemerisSubject): void [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/constants-lookup/ephemeris-constants.service.ts:46]
               ↳ Throws unless a `calc` or `pheno_ut` result came from the Swiss Ephemeris files; a built-in fallback throws…
              └─> EphemerisUnavailableError.constructor(…): EphemerisUnavailableError [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.constants.ts:112]
```

**19. `TripleAspectsService.detectProgressive`** — depth 8 · orphan-root

```text
🚀 TripleAspectsService.detectProgressive(events: DetectedCalendarEvent[]): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/aspects/modules/triple-aspects/triple-aspects.service.ts:111]
   ↳ Builds duration events by pairing forming/dissolving events per triple-aspect group key.
  └─> TripleAspectsComposerService.pairProgressiveGroup(groupEvents: DetectedCalendarEvent[]): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/aspects/modules/triple-aspects/triple-aspects-composer.service.ts:347]
     ↳ Pairs one triple-aspect group's boundaries into spans, one per occurrence.
    └─> TripleAspectsComposerService.flatMap(…)(…): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/aspects/modules/triple-aspects/triple-aspects-composer.service.ts:357]
      └─> TripleAspectsComposerService.buildProgressiveEvent(…): DetectedCalendarEvent | null [projects/caelundas/caelundas-cli/src/modules/aspects/modules/triple-aspects/triple-aspects-composer.service.ts:204]
         ↳ Builds one triple-aspect duration event from a forming/dissolving pair.
        └─> TripleAspectsComposerService.buildProgressiveBodiesMeta(…): ProgressiveBodiesMeta | null [projects/caelundas/caelundas-cli/src/modules/aspects/modules/triple-aspects/triple-aspects-composer.service.ts:54]
           ↳ Builds progressive bodies meta.
          └─> TripleAspectsComposerService.resolveProgressiveMeta(…): ProgressiveBodiesMeta | null [projects/caelundas/caelundas-cli/src/modules/aspects/modules/triple-aspects/triple-aspects-composer.service.ts:154]
             ↳ Resolves progressive meta.
            └─> TripleAspectsComposerService.resolveTripleBody(displayName: string): Body | undefined [projects/caelundas/caelundas-cli/src/modules/aspects/modules/triple-aspects/triple-aspects-composer.service.ts:193]
               ↳ Inverts a display name to a body tracked by triple aspects.
              └─> bodyFromDisplayName(displayName: string): Body | undefined [projects/caelundas/caelundas-cli/src/modules/caelundas/caelundas.types.ts:161]
                 ↳ Inverts {@link bodyDisplayName}: returns the body a display name belongs to, or `undefined` when the name is not a…
```

**20. `AnnualSolarCycleEdgesService.anonymous`** — depth ≥ 8 · orphan-root

```text
🚀 AnnualSolarCycleEdgesService.anonymous(minute: Moment): number [projects/caelundas/caelundas-cli/src/modules/perfective/modules/annual-solar-cycle/annual-solar-cycle-edges.service.ts:106]
  └─> AnnualSolarCycleEdgesService.getSunLongitude(minute: Moment): number [projects/caelundas/caelundas-cli/src/modules/perfective/modules/annual-solar-cycle/annual-solar-cycle-edges.service.ts:84]
     ↳ The Sun's ecliptic longitude at a minute.
    └─> EphemerisService.getCoordinateEphemerisByBody(…): Record<"lunar apogee" | "lunar perigee" | "north lunar node" | "south lunar node" | "ceres" | "chiron" | "juno" | "lilith" | "pallas" | "vesta" | "jupiter" | "mars" | "mercury" | ... 6 more ... | "venus", CoordinateEphemeris> [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:212]
       ↳ Computes minute-by-minute ecliptic coordinates for all requested bodies.
      └─> EphemerisCoordinateService.computeNodeBodyMinutes(args: { body: Node; end: Moment; start: Moment; }): CoordinateEphemeris [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/coordinates/ephemeris-coordinate.service.ts:181]
         ↳ Computes minute-by-minute coordinates for a node (lunar/solar nodes and lunar perigee).
        └─> EphemerisCoordinateService.computeNodeCoordinate(…): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/coordinates/ephemeris-coordinate.service.ts:95]
           ↳ Computes node coordinate (lunar node or perigee). Dispatches to the appropriate computation based on node type.
          └─> EphemerisCoordinateService.computeRegularNodeCoordinate(…): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/coordinates/ephemeris-coordinate.service.ts:110]
             ↳ Computes regular lunar/solar node ecliptic coordinates. Adjusts south lunar node longitude by 180°.
            └─> EphemerisConstantsService.assertSwissEphemerisResult(result: { error: string; flag: number; }, subject: SwissEphemerisSubject): void [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/constants-lookup/ephemeris-constants.service.ts:46]
               ↳ Throws unless a `calc` or `pheno_ut` result came from the Swiss Ephemeris files; a built-in fallback throws…
              └─> EphemerisUnavailableError.constructor(…): EphemerisUnavailableError [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.constants.ts:112]
```

**21. `AnnualSolarCycleEdgesService.detectAt`** — depth ≥ 8 · orphan-root

```text
🚀 AnnualSolarCycleEdgesService.detectAt(minute: Moment): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/annual-solar-cycle/annual-solar-cycle-edges.service.ts:111]
  └─> AnnualSolarCycleEdgesService.detectPointAt(minute: Moment): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/annual-solar-cycle/annual-solar-cycle-edges.service.ts:57]
     ↳ Detects the point of the year reached at a minute.
    └─> EphemerisService.getCoordinateEphemerisByBody(…): Record<"lunar apogee" | "lunar perigee" | "north lunar node" | "south lunar node" | "ceres" | "chiron" | "juno" | "lilith" | "pallas" | "vesta" | "jupiter" | "mars" | "mercury" | ... 6 more ... | "venus", CoordinateEphemeris> [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:212]
       ↳ Computes minute-by-minute ecliptic coordinates for all requested bodies.
      └─> EphemerisCoordinateService.computeNodeBodyMinutes(args: { body: Node; end: Moment; start: Moment; }): CoordinateEphemeris [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/coordinates/ephemeris-coordinate.service.ts:181]
         ↳ Computes minute-by-minute coordinates for a node (lunar/solar nodes and lunar perigee).
        └─> EphemerisCoordinateService.computeNodeCoordinate(…): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/coordinates/ephemeris-coordinate.service.ts:95]
           ↳ Computes node coordinate (lunar node or perigee). Dispatches to the appropriate computation based on node type.
          └─> EphemerisCoordinateService.computeRegularNodeCoordinate(…): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/coordinates/ephemeris-coordinate.service.ts:110]
             ↳ Computes regular lunar/solar node ecliptic coordinates. Adjusts south lunar node longitude by 180°.
            └─> EphemerisConstantsService.assertSwissEphemerisResult(result: { error: string; flag: number; }, subject: SwissEphemerisSubject): void [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/constants-lookup/ephemeris-constants.service.ts:46]
               ↳ Throws unless a `calc` or `pheno_ut` result came from the Swiss Ephemeris files; a built-in fallback throws…
              └─> EphemerisUnavailableError.constructor(…): EphemerisUnavailableError [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.constants.ts:112]
```

**22. `AnnualSolarCycleEdgesService.detectAt`** — depth ≥ 8 · orphan-root

```text
🚀 AnnualSolarCycleEdgesService.detectAt(minute: Moment): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/annual-solar-cycle/annual-solar-cycle-edges.service.ts:117]
  └─> AnnualSolarCycleEdgesService.detectPointAt(minute: Moment): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/annual-solar-cycle/annual-solar-cycle-edges.service.ts:57]
     ↳ Detects the point of the year reached at a minute.
    └─> EphemerisService.getCoordinateEphemerisByBody(…): Record<"lunar apogee" | "lunar perigee" | "north lunar node" | "south lunar node" | "ceres" | "chiron" | "juno" | "lilith" | "pallas" | "vesta" | "jupiter" | "mars" | "mercury" | ... 6 more ... | "venus", CoordinateEphemeris> [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:212]
       ↳ Computes minute-by-minute ecliptic coordinates for all requested bodies.
      └─> EphemerisCoordinateService.computeNodeBodyMinutes(args: { body: Node; end: Moment; start: Moment; }): CoordinateEphemeris [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/coordinates/ephemeris-coordinate.service.ts:181]
         ↳ Computes minute-by-minute coordinates for a node (lunar/solar nodes and lunar perigee).
        └─> EphemerisCoordinateService.computeNodeCoordinate(…): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/coordinates/ephemeris-coordinate.service.ts:95]
           ↳ Computes node coordinate (lunar node or perigee). Dispatches to the appropriate computation based on node type.
          └─> EphemerisCoordinateService.computeRegularNodeCoordinate(…): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/coordinates/ephemeris-coordinate.service.ts:110]
             ↳ Computes regular lunar/solar node ecliptic coordinates. Adjusts south lunar node longitude by 180°.
            └─> EphemerisConstantsService.assertSwissEphemerisResult(result: { error: string; flag: number; }, subject: SwissEphemerisSubject): void [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/constants-lookup/ephemeris-constants.service.ts:46]
               ↳ Throws unless a `calc` or `pheno_ut` result came from the Swiss Ephemeris files; a built-in fallback throws…
              └─> EphemerisUnavailableError.constructor(…): EphemerisUnavailableError [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.constants.ts:112]
```

**23. `AnnualSolarCycleEdgesService.detectAt`** — depth ≥ 8 · orphan-root

```text
🚀 AnnualSolarCycleEdgesService.detectAt(minute: Moment): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/annual-solar-cycle/annual-solar-cycle-edges.service.ts:123]
  └─> AnnualSolarCycleEdgesService.detectApsisAt(minute: Moment): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/annual-solar-cycle/annual-solar-cycle-edges.service.ts:49]
     ↳ Detects the apsis at a minute, from the Sun's radial speed around it.
    └─> AnnualSolarCycleEdgesService.getSunDistance(…): DistanceEphemeris [projects/caelundas/caelundas-cli/src/modules/perfective/modules/annual-solar-cycle/annual-solar-cycle-edges.service.ts:71]
       ↳ The Sun's distance and radial speed at a minute and as many either side.
      └─> EphemerisService.getDistanceEphemerisByBody(…): Record<"lunar apogee" | "lunar perigee" | "north lunar node" | "south lunar node" | "ceres" | "chiron" | "juno" | "lilith" | "pallas" | "vesta" | "jupiter" | "mars" | "mercury" | ... 6 more ... | "venus", DistanceEphemeris> [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:270]
         ↳ Computes minute-by-minute geocentric distance for the requested bodies.
        └─> EphemerisCoordinateService.computeDistanceForBody(…): DistanceEphemeris [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/coordinates/ephemeris-coordinate.service.ts:157]
           ↳ Geocentric distance for a body per minute, in AU from calc() data[2]; throws when calc fails.
          └─> EphemerisCoordinateService.computeBodyCoordinates(…): { distance: number; distanceSpeed: number; latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/coordinates/ephemeris-coordinate.service.ts:44]
             ↳ Computes body ecliptic coordinates (longitude, latitude, distance) with the given flags.
            └─> EphemerisConstantsService.assertSwissEphemerisResult(result: { error: string; flag: number; }, subject: SwissEphemerisSubject): void [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/constants-lookup/ephemeris-constants.service.ts:46]
               ↳ Throws unless a `calc` or `pheno_ut` result came from the Swiss Ephemeris files; a built-in fallback throws…
              └─> EphemerisUnavailableError.constructor(…): EphemerisUnavailableError [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.constants.ts:112]
```

**24. `MonthlyLunarCycleEdgesService.detectAt`** — depth ≥ 8 · orphan-root

```text
🚀 MonthlyLunarCycleEdgesService.detectAt(minute: Moment): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/monthly-lunar-cycle/monthly-lunar-cycle-edges.service.ts:121]
  └─> MonthlyLunarCycleEdgesService.detectPhaseAt(minute: Moment): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/monthly-lunar-cycle/monthly-lunar-cycle-edges.service.ts:59]
     ↳ Detects the phase beginning at a minute, from the elongation around it.
    └─> EphemerisService.getCoordinateEphemerisByBody(…): Record<"lunar apogee" | "lunar perigee" | "north lunar node" | "south lunar node" | "ceres" | "chiron" | "juno" | "lilith" | "pallas" | "vesta" | "jupiter" | "mars" | "mercury" | ... 6 more ... | "venus", CoordinateEphemeris> [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:212]
       ↳ Computes minute-by-minute ecliptic coordinates for all requested bodies.
      └─> EphemerisCoordinateService.computeNodeBodyMinutes(args: { body: Node; end: Moment; start: Moment; }): CoordinateEphemeris [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/coordinates/ephemeris-coordinate.service.ts:181]
         ↳ Computes minute-by-minute coordinates for a node (lunar/solar nodes and lunar perigee).
        └─> EphemerisCoordinateService.computeNodeCoordinate(…): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/coordinates/ephemeris-coordinate.service.ts:95]
           ↳ Computes node coordinate (lunar node or perigee). Dispatches to the appropriate computation based on node type.
          └─> EphemerisCoordinateService.computeRegularNodeCoordinate(…): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/coordinates/ephemeris-coordinate.service.ts:110]
             ↳ Computes regular lunar/solar node ecliptic coordinates. Adjusts south lunar node longitude by 180°.
            └─> EphemerisConstantsService.assertSwissEphemerisResult(result: { error: string; flag: number; }, subject: SwissEphemerisSubject): void [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/constants-lookup/ephemeris-constants.service.ts:46]
               ↳ Throws unless a `calc` or `pheno_ut` result came from the Swiss Ephemeris files; a built-in fallback throws…
              └─> EphemerisUnavailableError.constructor(…): EphemerisUnavailableError [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.constants.ts:112]
```

**25. `MonthlyLunarCycleEdgesService.stateAt`** — depth ≥ 8 · orphan-root

```text
🚀 MonthlyLunarCycleEdgesService.stateAt(minute: Moment): number [projects/caelundas/caelundas-cli/src/modules/perfective/modules/monthly-lunar-cycle/monthly-lunar-cycle-edges.service.ts:122]
  └─> MonthlyLunarCycleEdgesService.getElongation(minute: Moment): number [projects/caelundas/caelundas-cli/src/modules/perfective/modules/monthly-lunar-cycle/monthly-lunar-cycle-edges.service.ts:78]
     ↳ The Moon's elongation from the Sun at a minute, in [0, 360): its apparent ecliptic longitude minus the Sun's.
    └─> EphemerisService.getCoordinateEphemerisByBody(…): Record<"lunar apogee" | "lunar perigee" | "north lunar node" | "south lunar node" | "ceres" | "chiron" | "juno" | "lilith" | "pallas" | "vesta" | "jupiter" | "mars" | "mercury" | ... 6 more ... | "venus", CoordinateEphemeris> [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:212]
       ↳ Computes minute-by-minute ecliptic coordinates for all requested bodies.
      └─> EphemerisCoordinateService.computeNodeBodyMinutes(args: { body: Node; end: Moment; start: Moment; }): CoordinateEphemeris [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/coordinates/ephemeris-coordinate.service.ts:181]
         ↳ Computes minute-by-minute coordinates for a node (lunar/solar nodes and lunar perigee).
        └─> EphemerisCoordinateService.computeNodeCoordinate(…): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/coordinates/ephemeris-coordinate.service.ts:95]
           ↳ Computes node coordinate (lunar node or perigee). Dispatches to the appropriate computation based on node type.
          └─> EphemerisCoordinateService.computeRegularNodeCoordinate(…): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/coordinates/ephemeris-coordinate.service.ts:110]
             ↳ Computes regular lunar/solar node ecliptic coordinates. Adjusts south lunar node longitude by 180°.
            └─> EphemerisConstantsService.assertSwissEphemerisResult(result: { error: string; flag: number; }, subject: SwissEphemerisSubject): void [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/constants-lookup/ephemeris-constants.service.ts:46]
               ↳ Throws unless a `calc` or `pheno_ut` result came from the Swiss Ephemeris files; a built-in fallback throws…
              └─> EphemerisUnavailableError.constructor(…): EphemerisUnavailableError [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.constants.ts:112]
```

**26. `MonthlyLunarCycleEdgesService.detectAt`** — depth ≥ 8 · orphan-root

```text
🚀 MonthlyLunarCycleEdgesService.detectAt(minute: Moment): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/monthly-lunar-cycle/monthly-lunar-cycle-edges.service.ts:128]
  └─> MonthlyLunarCycleEdgesService.detectApsisAt(minute: Moment): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/monthly-lunar-cycle/monthly-lunar-cycle-edges.service.ts:49]
     ↳ Detects the apsis at a minute, from the Moon's radial speed around it.
    └─> MonthlyLunarCycleEdgesService.getMoonDistance(…): DistanceEphemeris [projects/caelundas/caelundas-cli/src/modules/perfective/modules/monthly-lunar-cycle/monthly-lunar-cycle-edges.service.ts:100]
       ↳ The Moon's distance and radial speed at a minute and as many minutes either side.
      └─> EphemerisService.getDistanceEphemerisByBody(…): Record<"lunar apogee" | "lunar perigee" | "north lunar node" | "south lunar node" | "ceres" | "chiron" | "juno" | "lilith" | "pallas" | "vesta" | "jupiter" | "mars" | "mercury" | ... 6 more ... | "venus", DistanceEphemeris> [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:270]
         ↳ Computes minute-by-minute geocentric distance for the requested bodies.
        └─> EphemerisCoordinateService.computeDistanceForBody(…): DistanceEphemeris [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/coordinates/ephemeris-coordinate.service.ts:157]
           ↳ Geocentric distance for a body per minute, in AU from calc() data[2]; throws when calc fails.
          └─> EphemerisCoordinateService.computeBodyCoordinates(…): { distance: number; distanceSpeed: number; latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/coordinates/ephemeris-coordinate.service.ts:44]
             ↳ Computes body ecliptic coordinates (longitude, latitude, distance) with the given flags.
            └─> EphemerisConstantsService.assertSwissEphemerisResult(result: { error: string; flag: number; }, subject: SwissEphemerisSubject): void [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/constants-lookup/ephemeris-constants.service.ts:46]
               ↳ Throws unless a `calc` or `pheno_ut` result came from the Swiss Ephemeris files; a built-in fallback throws…
              └─> EphemerisUnavailableError.constructor(…): EphemerisUnavailableError [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.constants.ts:112]
```

**27. `PhasesEdgesService.isInside`** — depth ≥ 8 · orphan-root

```text
🚀 PhasesEdgesService.isInside(minute: moment.Moment): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/phases-edges.service.ts:132]
  └─> PhasesEdgesService.getVisibility(planet: Body, minute: Moment): number [projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/phases-edges.service.ts:217]
     ↳ Whether a planet is out of the Sun's glare at a minute: 0 within 6° of it, 1 east (evening), 2 west (morning).
    └─> EphemerisService.getCoordinateEphemerisByBody(…): Record<"lunar apogee" | "lunar perigee" | "north lunar node" | "south lunar node" | "ceres" | "chiron" | "juno" | "lilith" | "pallas" | "vesta" | "jupiter" | "mars" | "mercury" | ... 6 more ... | "venus", CoordinateEphemeris> [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:212]
       ↳ Computes minute-by-minute ecliptic coordinates for all requested bodies.
      └─> EphemerisCoordinateService.computeNodeBodyMinutes(args: { body: Node; end: Moment; start: Moment; }): CoordinateEphemeris [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/coordinates/ephemeris-coordinate.service.ts:181]
         ↳ Computes minute-by-minute coordinates for a node (lunar/solar nodes and lunar perigee).
        └─> EphemerisCoordinateService.computeNodeCoordinate(…): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/coordinates/ephemeris-coordinate.service.ts:95]
           ↳ Computes node coordinate (lunar node or perigee). Dispatches to the appropriate computation based on node type.
          └─> EphemerisCoordinateService.computeRegularNodeCoordinate(…): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/coordinates/ephemeris-coordinate.service.ts:110]
             ↳ Computes regular lunar/solar node ecliptic coordinates. Adjusts south lunar node longitude by 180°.
            └─> EphemerisConstantsService.assertSwissEphemerisResult(result: { error: string; flag: number; }, subject: SwissEphemerisSubject): void [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/constants-lookup/ephemeris-constants.service.ts:46]
               ↳ Throws unless a `calc` or `pheno_ut` result came from the Swiss Ephemeris files; a built-in fallback throws…
              └─> EphemerisUnavailableError.constructor(…): EphemerisUnavailableError [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.constants.ts:112]
```

**28. `PhasesEdgesService.stateAt`** — depth ≥ 8 · orphan-root

```text
🚀 PhasesEdgesService.stateAt(minute: moment.Moment): number [projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/phases-edges.service.ts:256]
  └─> PhasesEdgesService.getVisibility(planet: Body, minute: Moment): number [projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/phases-edges.service.ts:217]
     ↳ Whether a planet is out of the Sun's glare at a minute: 0 within 6° of it, 1 east (evening), 2 west (morning).
    └─> EphemerisService.getCoordinateEphemerisByBody(…): Record<"lunar apogee" | "lunar perigee" | "north lunar node" | "south lunar node" | "ceres" | "chiron" | "juno" | "lilith" | "pallas" | "vesta" | "jupiter" | "mars" | "mercury" | ... 6 more ... | "venus", CoordinateEphemeris> [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:212]
       ↳ Computes minute-by-minute ecliptic coordinates for all requested bodies.
      └─> EphemerisCoordinateService.computeNodeBodyMinutes(args: { body: Node; end: Moment; start: Moment; }): CoordinateEphemeris [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/coordinates/ephemeris-coordinate.service.ts:181]
         ↳ Computes minute-by-minute coordinates for a node (lunar/solar nodes and lunar perigee).
        └─> EphemerisCoordinateService.computeNodeCoordinate(…): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/coordinates/ephemeris-coordinate.service.ts:95]
           ↳ Computes node coordinate (lunar node or perigee). Dispatches to the appropriate computation based on node type.
          └─> EphemerisCoordinateService.computeRegularNodeCoordinate(…): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/coordinates/ephemeris-coordinate.service.ts:110]
             ↳ Computes regular lunar/solar node ecliptic coordinates. Adjusts south lunar node longitude by 180°.
            └─> EphemerisConstantsService.assertSwissEphemerisResult(result: { error: string; flag: number; }, subject: SwissEphemerisSubject): void [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/constants-lookup/ephemeris-constants.service.ts:46]
               ↳ Throws unless a `calc` or `pheno_ut` result came from the Swiss Ephemeris files; a built-in fallback throws…
              └─> EphemerisUnavailableError.constructor(…): EphemerisUnavailableError [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.constants.ts:112]
```

**29. `IngressesService.buildDecanIngressEvent`** — depth 7 · orphan-root

```text
🚀 IngressesService.buildDecanIngressEvent(args: { body: Body; date: Moment; longitude: number; }): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/ingresses/ingresses.service.ts:119]
   ↳ Delegates decan-ingress event construction to the composer service.
  └─> IngressesComposerService.buildDecanIngressEvent(args: { body: Body; date: Moment; longitude: number; }): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/ingresses/ingresses-composer.service.ts:94]
     ↳ Creates a decan ingress event: a body crossing into one of the three 10° decans, each with a sub-ruler and symbol.
    └─> IngressesComposerService.buildDecanIngressEventObject(args: { body: Body; date: Moment; longitude: number; }): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/ingresses/ingresses-composer.service.ts:110]
       ↳ Builds the decan ingress payload without logging side effects.
      └─> IngressesComposerService.resolveDecan(longitude: number): Decan [projects/caelundas/caelundas-cli/src/modules/perfective/modules/ingresses/ingresses-composer.service.ts:426]
         ↳ Converts numeric decan to the validated `Decan` union and throws on invalid values.
        └─> IngressesComposerService.getDecan(longitude: number): number [projects/caelundas/caelundas-cli/src/modules/perfective/modules/ingresses/ingresses-composer.service.ts:302]
           ↳ Maps longitude to decan number (1-3) relative to the current sign start degree.
          └─> IngressesComposerService.getSign(longitude: number): Sign [projects/caelundas/caelundas-cli/src/modules/perfective/modules/ingresses/ingresses-composer.service.ts:76]
             ↳ Maps an ecliptic longitude to its containing zodiac sign range.
            └─> IngressesComposerService.find(…)(…): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/ingresses/ingresses-composer.service.ts:79]
```

**30. `ProgressiveService.anonymous`** — depth 7 · orphan-root

```text
🚀 ProgressiveService.anonymous(): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/progressive/progressive.service.ts:131]
  └─> EclipsesService.detectProgressive(events: DetectedCalendarEvent[]): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/eclipses.service.ts:128]
     ↳ Builds progressive event spans for eclipse periods.
    └─> EclipseEventService.detectProgressive(events: DetectedCalendarEvent[]): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/eclipse-event.service.ts:173]
       ↳ Builds progressive event spans for eclipse periods.
      └─> EclipseEventService.getProgressiveEventsForFrame(…): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/eclipse-event.service.ts:118]
         ↳ Derives progressive frame.
        └─> ProgressiveUtilitiesService.pairProgressiveEvents(…): [DetectedCalendarEvent, DetectedCalendarEvent][] [projects/caelundas/caelundas-cli/src/modules/progressive/progressive-utilities.service.ts:96]
           ↳ Pairs each beginning with the earliest unused ending no later than the next beginning; unpaired events are dropped and…
          └─> ProgressiveUtilitiesService.pairInStartOrder(…): [DetectedCalendarEvent, DetectedCalendarEvent][] [projects/caelundas/caelundas-cli/src/modules/progressive/progressive-utilities.service.ts:33]
             ↳ Walks both lists in start order, pairing each beginning with the first ending at or after it unless the next beginning…
            └─> ProgressiveUtilitiesService.byStart(first: DetectedCalendarEvent, second: DetectedCalendarEvent): number [projects/caelundas/caelundas-cli/src/modules/progressive/progressive-utilities.service.ts:37]
```

**31. `ProgressiveService.anonymous`** — depth ≥ 7 · orphan-root

```text
🚀 ProgressiveService.anonymous(): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/progressive/progressive.service.ts:140]
  └─> TwilightsService.detectProgressive(detectedEvents: DetectedCalendarEvent[]): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/twilights.service.ts:141]
     ↳ Generates span events for the six twilight periods, daylight and night.
    └─> TwilightsComposerService.buildDawnProgressiveEvents(…): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/twilights-composer.service.ts:32]
       ↳ Builds morning twilight intervals from astronomical to nautical and nautical to civil.
      └─> TwilightsComposerService.pairAndBuild(…): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/twilights-composer.service.ts:114]
         ↳ Pairs beginnings/endings via progressive utilities and maps each pair through `builder`.
        └─> ProgressiveUtilitiesService.pairProgressiveEvents(…): [DetectedCalendarEvent, DetectedCalendarEvent][] [projects/caelundas/caelundas-cli/src/modules/progressive/progressive-utilities.service.ts:96]
           ↳ Pairs each beginning with the earliest unused ending no later than the next beginning; unpaired events are dropped and…
          └─> ProgressiveUtilitiesService.pairInStartOrder(…): [DetectedCalendarEvent, DetectedCalendarEvent][] [projects/caelundas/caelundas-cli/src/modules/progressive/progressive-utilities.service.ts:33]
             ↳ Walks both lists in start order, pairing each beginning with the first ending at or after it unless the next beginning…
            └─> ProgressiveUtilitiesService.byStart(first: DetectedCalendarEvent, second: DetectedCalendarEvent): number [projects/caelundas/caelundas-cli/src/modules/progressive/progressive-utilities.service.ts:37]
```

**32. `ProgressiveService.anonymous`** — depth 7 · orphan-root

```text
🚀 ProgressiveService.anonymous(): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/progressive/progressive.service.ts:141]
  └─> PhasesService.detectProgressive(events: DetectedCalendarEvent[]): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/phases.service.ts:88]
     ↳ Pairs planetary rise and set events into visibility spans, and the widening and closing halves of each apparition,…
    └─> VenusianPhaseService.getVenusianPhaseProgressiveEvents(events: DetectedCalendarEvent[]): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/modules/venusian/venusian-phase.service.ts:225]
       ↳ Derives venusian phase progressive events.
      └─> VenusianPhaseService.getVenusianMorningProgressiveEvents(events: DetectedCalendarEvent[]): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/modules/venusian/venusian-phase.service.ts:183]
         ↳ Derives venusian morning progressive events.
        └─> ProgressiveUtilitiesService.pairProgressiveEvents(…): [DetectedCalendarEvent, DetectedCalendarEvent][] [projects/caelundas/caelundas-cli/src/modules/progressive/progressive-utilities.service.ts:96]
           ↳ Pairs each beginning with the earliest unused ending no later than the next beginning; unpaired events are dropped and…
          └─> ProgressiveUtilitiesService.pairInStartOrder(…): [DetectedCalendarEvent, DetectedCalendarEvent][] [projects/caelundas/caelundas-cli/src/modules/progressive/progressive-utilities.service.ts:33]
             ↳ Walks both lists in start order, pairing each beginning with the first ending at or after it unless the next beginning…
            └─> ProgressiveUtilitiesService.byStart(first: DetectedCalendarEvent, second: DetectedCalendarEvent): number [projects/caelundas/caelundas-cli/src/modules/progressive/progressive-utilities.service.ts:37]
```

**33. `MinorAspectsService.detect`** — depth ≥ 7 · orphan-root

```text
🚀 MinorAspectsService.detect(…): DetectedCalendarEvent | null [projects/caelundas/caelundas-cli/src/modules/aspects/modules/minor-aspects/minor-aspects.service.ts:167]
  └─> MinorAspectsService.detectBodyPairAspect(args: DetectBodyPairAspectArguments): DetectedCalendarEvent | null [projects/caelundas/caelundas-cli/src/modules/aspects/modules/minor-aspects/minor-aspects.service.ts:64]
     ↳ Detects a minor-aspect event for one body pair at a specific minute window.
    └─> MinorAspectsEventService.getLongitudesWindowForBody(…): { current: number; next: number; previous: number; } [projects/caelundas/caelundas-cli/src/modules/aspects/modules/minor-aspects/minor-aspects-event.service.ts:72]
       ↳ Returns previous/current/next longitudes for one body at minute resolution.
      └─> AspectCalculationSupportService.getLongitudesWindowForBody(…): { current: number; next: number; previous: number; } [projects/caelundas/caelundas-cli/src/modules/aspects/modules/calculation/aspect-calculation-support.service.ts:82]
         ↳ Returns previous/current/next longitudes for one body from a body-keyed ephemeris map.
        └─> EphemerisService.getLongitudesWindow(…): { current: number; next: number; previous: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:389]
           ↳ Ecliptic longitudes at the previous, current and next minute, in one call; throws when any timestamp is missing.
          └─> EphemerisService.getTimestamp(minute: Moment): string [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:99]
             ↳ The ephemeris key of a minute, remembered while a few hundred are in use.
            └─> EphemerisTimeService.toEphemerisTimestamp(minute: Moment): string [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/time/ephemeris-time.service.ts:69]
               ↳ The ISO 8601 UTC string an ephemeris is keyed by, the same as the moment's `toISOString()` but without the clone and…
```

**34. `SpecialtyAspectsService.detect`** — depth ≥ 7 · orphan-root

```text
🚀 SpecialtyAspectsService.detect(…): DetectedCalendarEvent | null [projects/caelundas/caelundas-cli/src/modules/aspects/modules/specialty-aspects/specialty-aspects.service.ts:190]
  └─> SpecialtyAspectsService.detectBodyPairEvent(…): DetectedCalendarEvent | null [projects/caelundas/caelundas-cli/src/modules/aspects/modules/specialty-aspects/specialty-aspects.service.ts:64]
     ↳ Detects a specialty-aspect event for one body pair using three-point longitude sampling.
    └─> SpecialtyAspectsService.detectBodyPairLongitudes(…): LongitudesWindow [projects/caelundas/caelundas-cli/src/modules/aspects/modules/specialty-aspects/specialty-aspects.service.ts:101]
       ↳ Reads previous/current/next longitudes for a body pair from coordinate ephemerides.
      └─> SpecialtyAspectsEventService.getBodyLongitudesWindow(…): { current: number; next: number; previous: number; } [projects/caelundas/caelundas-cli/src/modules/aspects/modules/specialty-aspects/specialty-aspects-event.service.ts:72]
         ↳ Returns previous/current/next longitudes for one body at minute resolution.
        └─> EphemerisService.getLongitudesWindow(…): { current: number; next: number; previous: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:389]
           ↳ Ecliptic longitudes at the previous, current and next minute, in one call; throws when any timestamp is missing.
          └─> EphemerisService.getTimestamp(minute: Moment): string [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:99]
             ↳ The ephemeris key of a minute, remembered while a few hundred are in use.
            └─> EphemerisTimeService.toEphemerisTimestamp(minute: Moment): string [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/time/ephemeris-time.service.ts:69]
               ↳ The ISO 8601 UTC string an ephemeris is keyed by, the same as the moment's `toISOString()` but without the clone and…
```

**35. `AnnualSolarCycleEdgesService.stateAt`** — depth ≥ 7 · orphan-root

```text
🚀 AnnualSolarCycleEdgesService.stateAt(minute: Moment): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/annual-solar-cycle/annual-solar-cycle-edges.service.ts:124]
  └─> AnnualSolarCycleEdgesService.getSunDistance(…): DistanceEphemeris [projects/caelundas/caelundas-cli/src/modules/perfective/modules/annual-solar-cycle/annual-solar-cycle-edges.service.ts:71]
     ↳ The Sun's distance and radial speed at a minute and as many either side.
    └─> EphemerisService.getDistanceEphemerisByBody(…): Record<"lunar apogee" | "lunar perigee" | "north lunar node" | "south lunar node" | "ceres" | "chiron" | "juno" | "lilith" | "pallas" | "vesta" | "jupiter" | "mars" | "mercury" | ... 6 more ... | "venus", DistanceEphemeris> [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:270]
       ↳ Computes minute-by-minute geocentric distance for the requested bodies.
      └─> EphemerisCoordinateService.computeDistanceForBody(…): DistanceEphemeris [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/coordinates/ephemeris-coordinate.service.ts:157]
         ↳ Geocentric distance for a body per minute, in AU from calc() data[2]; throws when calc fails.
        └─> EphemerisCoordinateService.computeBodyCoordinates(…): { distance: number; distanceSpeed: number; latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/coordinates/ephemeris-coordinate.service.ts:44]
           ↳ Computes body ecliptic coordinates (longitude, latitude, distance) with the given flags.
          └─> EphemerisConstantsService.assertSwissEphemerisResult(result: { error: string; flag: number; }, subject: SwissEphemerisSubject): void [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/constants-lookup/ephemeris-constants.service.ts:46]
             ↳ Throws unless a `calc` or `pheno_ut` result came from the Swiss Ephemeris files; a built-in fallback throws…
            └─> EphemerisUnavailableError.constructor(…): EphemerisUnavailableError [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.constants.ts:112]
```

**36. `MonthlyLunarCycleEdgesService.stateAt`** — depth ≥ 7 · orphan-root

```text
🚀 MonthlyLunarCycleEdgesService.stateAt(minute: Moment): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/monthly-lunar-cycle/monthly-lunar-cycle-edges.service.ts:129]
  └─> MonthlyLunarCycleEdgesService.getMoonDistance(…): DistanceEphemeris [projects/caelundas/caelundas-cli/src/modules/perfective/modules/monthly-lunar-cycle/monthly-lunar-cycle-edges.service.ts:100]
     ↳ The Moon's distance and radial speed at a minute and as many minutes either side.
    └─> EphemerisService.getDistanceEphemerisByBody(…): Record<"lunar apogee" | "lunar perigee" | "north lunar node" | "south lunar node" | "ceres" | "chiron" | "juno" | "lilith" | "pallas" | "vesta" | "jupiter" | "mars" | "mercury" | ... 6 more ... | "venus", DistanceEphemeris> [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:270]
       ↳ Computes minute-by-minute geocentric distance for the requested bodies.
      └─> EphemerisCoordinateService.computeDistanceForBody(…): DistanceEphemeris [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/coordinates/ephemeris-coordinate.service.ts:157]
         ↳ Geocentric distance for a body per minute, in AU from calc() data[2]; throws when calc fails.
        └─> EphemerisCoordinateService.computeBodyCoordinates(…): { distance: number; distanceSpeed: number; latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/coordinates/ephemeris-coordinate.service.ts:44]
           ↳ Computes body ecliptic coordinates (longitude, latitude, distance) with the given flags.
          └─> EphemerisConstantsService.assertSwissEphemerisResult(result: { error: string; flag: number; }, subject: SwissEphemerisSubject): void [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/constants-lookup/ephemeris-constants.service.ts:46]
             ↳ Throws unless a `calc` or `pheno_ut` result came from the Swiss Ephemeris files; a built-in fallback throws…
            └─> EphemerisUnavailableError.constructor(…): EphemerisUnavailableError [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.constants.ts:112]
```

**37. `MinorAspectsComposerService.processAspectGroup`** — depth 7 · orphan-root

```text
🚀 MinorAspectsComposerService.processAspectGroup(…): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/aspects/modules/minor-aspects/minor-aspects-composer.service.ts:217]
   ↳ Processes aspect group.
  └─> MinorAspectsComposerService.map(…)(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/aspects/modules/minor-aspects/minor-aspects-composer.service.ts:235]
    └─> MinorAspectsComposerService.getMinorAspectProgressiveEvent(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/aspects/modules/minor-aspects/minor-aspects-composer.service.ts:190]
       ↳ Creates one minor-aspect duration event from a matched forming/dissolving pair.
      └─> MinorAspectsComposerService.extractAspectComponents(tags: string[]): ExtractAspectComponentsResult [projects/caelundas/caelundas-cli/src/modules/aspects/modules/minor-aspects/minor-aspects-composer.service.ts:145]
         ↳ Extracts aspect components.
        └─> MinorAspectsComposerService.filter(…)(c: string): boolean [projects/caelundas/caelundas-cli/src/modules/aspects/modules/minor-aspects/minor-aspects-composer.service.ts:147]
          └─> MinorAspectsComposerService.map(…)(b: string): string [projects/caelundas/caelundas-cli/src/modules/aspects/modules/minor-aspects/minor-aspects-composer.service.ts:148]
            └─> bodyDisplayName(body: string): string [projects/caelundas/caelundas-cli/src/modules/caelundas/caelundas.types.ts:153]
               ↳ Names a body as every summary, description, and tag does, via lodash start case; invert with {@link…
```

**38. `RefreshMetricsCommand.run`** — depth 6 · decorated-method

```text
🚀 RefreshMetricsCommand.run(): Promise<void> [projects/caelundas/caelundas-cli/src/modules/refresh-metrics/refresh-metrics.command.ts:38]
   ↳ Refreshes the tag sets and the facts, and logs how long it took.
  └─> CalendarEventsService.refreshMetrics(): Promise<void> [projects/caelundas/caelundas-cli/src/modules/calendar-events/calendar-events.service.ts:184]
     ↳ Rebuilds the read model from the stored events: the views, then the facts.
    └─> FactsService.refresh(): Promise<void> [projects/caelundas/caelundas-cli/src/modules/facts/facts.service.ts:269]
       ↳ Adds the filters of each day and tag that has an event, drops those that lost their events, then upserts the changed…
      └─> FactsService.upsertFacts(measure: Measure, groups: FactsGroups): Promise<void> [projects/caelundas/caelundas-cli/src/modules/facts/facts.service.ts:244]
         ↳ Upserts one measure's facts at the day and tag filters, writing only the rows that are new or changed.
        └─> FactsService.measureDays(measure: Measure, groups: FactsGroups): SelectQueryBuilder<CalendarEvent> [projects/caelundas/caelundas-cli/src/modules/facts/facts.service.ts:187]
           ↳ The events of each day filter, measured: one row a filter the measure does not leave at zero or none.
          └─> FactsService.measured(…): SelectQueryBuilder<CalendarEvent> [projects/caelundas/caelundas-cli/src/modules/facts/facts.service.ts:166]
             ↳ Adds the measure's aggregate, over its expression and predicate, grouped by the filter `f` the events join.
```

**39. `AspectsUtilitiesService.getValue`** — depth 6 · orphan-root

```text
🚀 AspectsUtilitiesService.getValue({ body1, body2 }: { body1: Body; body2: Body; }): AspectBodies | null [projects/caelundas/caelundas-cli/src/modules/aspects/modules/utilities/aspects-utilities.service.ts:281]
  └─> AspectsUtilitiesService.find(…)(…): boolean [projects/caelundas/caelundas-cli/src/modules/aspects/modules/utilities/aspects-utilities.service.ts:285]
    └─> AspectsUtilitiesService.every(…)(instant: "previous" | "current" | "next"): boolean [projects/caelundas/caelundas-cli/src/modules/aspects/modules/utilities/aspects-utilities.service.ts:286]
      └─> AspectsUtilitiesService.isAspect(…): boolean [projects/caelundas/caelundas-cli/src/modules/aspects/modules/utilities/aspects-utilities.service.ts:322]
         ↳ Returns `true` when the angular separation between two bodies falls within the configured orb for the given aspect.
        └─> MathService.getAngle(longitude1: Longitude, longitude2: Longitude): number [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/math/math.service.ts:57]
           ↳ Shortest angular distance between two longitudes, in [0, 180]; wraps around 0°/360°.
          └─> MathService.normalizeDegrees(degrees: number): number [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/math/math.service.ts:138]
             ↳ Normalizes an angle in degrees to [0, 360).
```

**40. `AspectsUtilitiesService.anonymous`** — depth 6 · orphan-root

```text
🚀 AspectsUtilitiesService.anonymous(longitudes: LongitudesWindow): "forming" | "perfective" | "dissolving" | null [projects/caelundas/caelundas-cli/src/modules/aspects/modules/utilities/aspects-utilities.service.ts:306]
  └─> AspectsUtilitiesService.getAspectPhase(…): "forming" | "perfective" | "dissolving" | null [projects/caelundas/caelundas-cli/src/modules/aspects/modules/utilities/aspects-utilities.service.ts:160]
     ↳ Resolves whether the aspect is entering, exacting, or leaving orb at the current minute.
    └─> AspectsUtilitiesService.isPerfective(…): boolean [projects/caelundas/caelundas-cli/src/modules/aspects/modules/utilities/aspects-utilities.service.ts:200]
       ↳ Checks whether the aspect becomes exact between the previous and current minute.
      └─> AspectsUtilitiesService.isSignedOffsetSignChange(args: { aspectAngle: number; longitudes: LongitudesWindow; }): boolean [projects/caelundas/caelundas-cli/src/modules/aspects/modules/utilities/aspects-utilities.service.ts:232]
         ↳ Detects perfection when the signed offset from the aspect angle changes sign; the orb gate keeps the ±180° wrap out.
        └─> AspectsUtilitiesService.getSignedOffset(…): number [projects/caelundas/caelundas-cli/src/modules/aspects/modules/utilities/aspects-utilities.service.ts:186]
           ↳ Signed offset of body 1 from body 2 relative to an aspect angle, wrapped to [−180°, 180°).
          └─> MathService.normalizeDegrees(degrees: number): number [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/math/math.service.ts:138]
             ↳ Normalizes an angle in degrees to [0, 360).
```

**41. `MajorAspectProgressiveService.getProgressiveEvent`** — depth ≥ 6 · orphan-root

```text
🚀 MajorAspectProgressiveService.getProgressiveEvent(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/aspects/modules/major-aspects/major-aspect-progressive.service.ts:98]
  └─> MajorAspectProgressiveService.getMajorAspectProgressiveEvent(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/aspects/modules/major-aspects/major-aspect-progressive.service.ts:46]
     ↳ Builds one progressive duration event from a forming/dissolving pair.
    └─> ProgressiveAspectService.createSimpleAspectProgressiveEvent(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/progressive/progressive-aspect.service.ts:174]
       ↳ Create a single progressive event for a simple aspect (major, minor, or specialty).
      └─> ProgressiveAspectService.extractTypedAspectParts(…): TypedAspectParts<TAspect, TBody> [projects/caelundas/caelundas-cli/src/modules/progressive/progressive-aspect.service.ts:223]
         ↳ Extract typed body/aspect values from event tags using aspect/body registries.
        └─> ProgressiveAspectService.map(…)(body: TBody): string [projects/caelundas/caelundas-cli/src/modules/progressive/progressive-aspect.service.ts:236]
          └─> bodyDisplayName(body: string): string [projects/caelundas/caelundas-cli/src/modules/caelundas/caelundas.types.ts:153]
             ↳ Names a body as every summary, description, and tag does, via lodash start case; invert with {@link…
```

**42. `MajorAspectProgressiveService.getProgressiveEvent`** — depth ≥ 6 · orphan-root

```text
🚀 MajorAspectProgressiveService.getProgressiveEvent(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/aspects/modules/major-aspects/major-aspect-progressive.service.ts:124]
  └─> MajorAspectProgressiveService.getMajorAspectProgressiveEvent(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/aspects/modules/major-aspects/major-aspect-progressive.service.ts:46]
     ↳ Builds one progressive duration event from a forming/dissolving pair.
    └─> ProgressiveAspectService.createSimpleAspectProgressiveEvent(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/progressive/progressive-aspect.service.ts:174]
       ↳ Create a single progressive event for a simple aspect (major, minor, or specialty).
      └─> ProgressiveAspectService.extractTypedAspectParts(…): TypedAspectParts<TAspect, TBody> [projects/caelundas/caelundas-cli/src/modules/progressive/progressive-aspect.service.ts:223]
         ↳ Extract typed body/aspect values from event tags using aspect/body registries.
        └─> ProgressiveAspectService.map(…)(body: TBody): string [projects/caelundas/caelundas-cli/src/modules/progressive/progressive-aspect.service.ts:236]
          └─> bodyDisplayName(body: string): string [projects/caelundas/caelundas-cli/src/modules/caelundas/caelundas.types.ts:153]
             ↳ Names a body as every summary, description, and tag does, via lodash start case; invert with {@link…
```

**43. `MajorAspectsService.getLongitudesWindow`** — depth 6 · orphan-root

```text
🚀 MajorAspectsService.getLongitudesWindow(…): { current: number; next: number; previous: number; } [projects/caelundas/caelundas-cli/src/modules/aspects/modules/major-aspects/major-aspects.service.ts:164]
  └─> MajorAspectsService.getLongitudesWindowForBody(…): { current: number; next: number; previous: number; } [projects/caelundas/caelundas-cli/src/modules/aspects/modules/major-aspects/major-aspects.service.ts:112]
     ↳ Derives longitudes window for body.
    └─> AspectCalculationSupportService.getLongitudesWindowForBody(…): { current: number; next: number; previous: number; } [projects/caelundas/caelundas-cli/src/modules/aspects/modules/calculation/aspect-calculation-support.service.ts:82]
       ↳ Returns previous/current/next longitudes for one body from a body-keyed ephemeris map.
      └─> EphemerisService.getLongitudesWindow(…): { current: number; next: number; previous: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:389]
         ↳ Ecliptic longitudes at the previous, current and next minute, in one call; throws when any timestamp is missing.
        └─> EphemerisService.getTimestamp(minute: Moment): string [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:99]
           ↳ The ephemeris key of a minute, remembered while a few hundred are in use.
          └─> EphemerisTimeService.toEphemerisTimestamp(minute: Moment): string [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/time/ephemeris-time.service.ts:69]
             ↳ The ISO 8601 UTC string an ephemeris is keyed by, the same as the moment's `toISOString()` but without the clone and…
```

**44. `ProgressiveService.anonymous`** — depth 6 · orphan-root

```text
🚀 ProgressiveService.anonymous(): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/progressive/progressive.service.ts:144]
  └─> AnnualSolarCycleService.detectProgressive(events: DetectedCalendarEvent[]): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/annual-solar-cycle/annual-solar-cycle.service.ts:255]
     ↳ Pairs apsis events into advancing and retreating spans, and the equinoxes and solstices into the four seasons.
    └─> AnnualSolarCycleService.getAdvancingProgressiveEvents(…): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/annual-solar-cycle/annual-solar-cycle.service.ts:63]
       ↳ Pairs aphelion-to-perihelion markers into Solar Advancing duration events.
      └─> ProgressiveUtilitiesService.pairProgressiveEvents(…): [DetectedCalendarEvent, DetectedCalendarEvent][] [projects/caelundas/caelundas-cli/src/modules/progressive/progressive-utilities.service.ts:96]
         ↳ Pairs each beginning with the earliest unused ending no later than the next beginning; unpaired events are dropped and…
        └─> ProgressiveUtilitiesService.pairInStartOrder(…): [DetectedCalendarEvent, DetectedCalendarEvent][] [projects/caelundas/caelundas-cli/src/modules/progressive/progressive-utilities.service.ts:33]
           ↳ Walks both lists in start order, pairing each beginning with the first ending at or after it unless the next beginning…
          └─> ProgressiveUtilitiesService.byStart(first: DetectedCalendarEvent, second: DetectedCalendarEvent): number [projects/caelundas/caelundas-cli/src/modules/progressive/progressive-utilities.service.ts:37]
```

**45. `MinorAspectsProgressiveService.getProgressiveEvent`** — depth ≥ 6 · orphan-root

```text
🚀 MinorAspectsProgressiveService.getProgressiveEvent(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/aspects/modules/minor-aspects/minor-aspects-progressive.service.ts:80]
  └─> MinorAspectsProgressiveService.getMinorAspectProgressiveEvent(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/aspects/modules/minor-aspects/minor-aspects-progressive.service.ts:96]
     ↳ Creates one minor-aspect duration event from a matched forming/dissolving pair.
    └─> ProgressiveAspectService.createSimpleAspectProgressiveEvent(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/progressive/progressive-aspect.service.ts:174]
       ↳ Create a single progressive event for a simple aspect (major, minor, or specialty).
      └─> ProgressiveAspectService.extractTypedAspectParts(…): TypedAspectParts<TAspect, TBody> [projects/caelundas/caelundas-cli/src/modules/progressive/progressive-aspect.service.ts:223]
         ↳ Extract typed body/aspect values from event tags using aspect/body registries.
        └─> ProgressiveAspectService.map(…)(body: TBody): string [projects/caelundas/caelundas-cli/src/modules/progressive/progressive-aspect.service.ts:236]
          └─> bodyDisplayName(body: string): string [projects/caelundas/caelundas-cli/src/modules/caelundas/caelundas.types.ts:153]
             ↳ Names a body as every summary, description, and tag does, via lodash start case; invert with {@link…
```

**46. `MinorAspectsProgressiveService.getProgressiveEvent`** — depth ≥ 6 · orphan-root

```text
🚀 MinorAspectsProgressiveService.getProgressiveEvent(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/aspects/modules/minor-aspects/minor-aspects-progressive.service.ts:124]
  └─> MinorAspectsProgressiveService.getMinorAspectProgressiveEvent(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/aspects/modules/minor-aspects/minor-aspects-progressive.service.ts:96]
     ↳ Creates one minor-aspect duration event from a matched forming/dissolving pair.
    └─> ProgressiveAspectService.createSimpleAspectProgressiveEvent(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/progressive/progressive-aspect.service.ts:174]
       ↳ Create a single progressive event for a simple aspect (major, minor, or specialty).
      └─> ProgressiveAspectService.extractTypedAspectParts(…): TypedAspectParts<TAspect, TBody> [projects/caelundas/caelundas-cli/src/modules/progressive/progressive-aspect.service.ts:223]
         ↳ Extract typed body/aspect values from event tags using aspect/body registries.
        └─> ProgressiveAspectService.map(…)(body: TBody): string [projects/caelundas/caelundas-cli/src/modules/progressive/progressive-aspect.service.ts:236]
          └─> bodyDisplayName(body: string): string [projects/caelundas/caelundas-cli/src/modules/caelundas/caelundas.types.ts:153]
             ↳ Names a body as every summary, description, and tag does, via lodash start case; invert with {@link…
```

**47. `MinorAspectsService.getLongitudesWindow`** — depth 6 · orphan-root

```text
🚀 MinorAspectsService.getLongitudesWindow(…): { current: number; next: number; previous: number; } [projects/caelundas/caelundas-cli/src/modules/aspects/modules/minor-aspects/minor-aspects.service.ts:181]
  └─> MinorAspectsEventService.getLongitudesWindowForBody(…): { current: number; next: number; previous: number; } [projects/caelundas/caelundas-cli/src/modules/aspects/modules/minor-aspects/minor-aspects-event.service.ts:72]
     ↳ Returns previous/current/next longitudes for one body at minute resolution.
    └─> AspectCalculationSupportService.getLongitudesWindowForBody(…): { current: number; next: number; previous: number; } [projects/caelundas/caelundas-cli/src/modules/aspects/modules/calculation/aspect-calculation-support.service.ts:82]
       ↳ Returns previous/current/next longitudes for one body from a body-keyed ephemeris map.
      └─> EphemerisService.getLongitudesWindow(…): { current: number; next: number; previous: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:389]
         ↳ Ecliptic longitudes at the previous, current and next minute, in one call; throws when any timestamp is missing.
        └─> EphemerisService.getTimestamp(minute: Moment): string [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:99]
           ↳ The ephemeris key of a minute, remembered while a few hundred are in use.
          └─> EphemerisTimeService.toEphemerisTimestamp(minute: Moment): string [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/time/ephemeris-time.service.ts:69]
             ↳ The ISO 8601 UTC string an ephemeris is keyed by, the same as the moment's `toISOString()` but without the clone and…
```

**48. `QuadrupleAspectsComposerService.checkPatternExists`** — depth ≥ 6 · orphan-root

```text
🚀 QuadrupleAspectsComposerService.checkPatternExists(edges: AspectBodies[]): boolean [projects/caelundas/caelundas-cli/src/modules/aspects/modules/quadruple-aspects/quadruple-aspects-composer.service.ts:243]
  └─> QuadrupleAspectsBaseService.checkGrandCrossPattern(…): boolean [projects/caelundas/caelundas-cli/src/modules/aspects/modules/quadruple-aspects/quadruple-aspects-base.service.ts:98]
     ↳ Checks grand cross pattern.
    └─> QuadrupleAspectsBaseService.verifyGrandCrossSquares(…): boolean [projects/caelundas/caelundas-cli/src/modules/aspects/modules/quadruple-aspects/quadruple-aspects-base.service.ts:405]
       ↳ Verifies grand cross squares.
      └─> QuadrupleAspectsBaseService.haveAspect(…): boolean [projects/caelundas/caelundas-cli/src/modules/aspects/modules/quadruple-aspects/quadruple-aspects-base.service.ts:337]
         ↳ Returns `true` when an undirected body pair has the requested aspect in the edge set.
        └─> AspectGraphService.haveAspect(…): boolean [projects/caelundas/caelundas-cli/src/modules/aspects/modules/calculation/aspect-graph.service.ts:74]
           ↳ Returns `true` when an undirected body pair has the requested aspect in the edge set.
          └─> AspectGraphService.some(…)(edge: AspectBodies): boolean [projects/caelundas/caelundas-cli/src/modules/aspects/modules/calculation/aspect-graph.service.ts:82]
```

**49. `QuadrupleAspectsService.detectProgressive`** — depth 6 · orphan-root

```text
🚀 QuadrupleAspectsService.detectProgressive(events: DetectedCalendarEvent[]): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/aspects/modules/quadruple-aspects/quadruple-aspects.service.ts:59]
   ↳ Pairs forming and dissolving events per body quartet into progressive events spanning the active period.
  └─> QuadrupleAspectsService.groupBy(…)(event: DetectedCalendarEvent): string [projects/caelundas/caelundas-cli/src/modules/aspects/modules/quadruple-aspects/quadruple-aspects.service.ts:66]
    └─> QuadrupleAspectsBaseService.makeProgressiveGroupKey(event: DetectedCalendarEvent): string [projects/caelundas/caelundas-cli/src/modules/aspects/modules/quadruple-aspects/quadruple-aspects-base.service.ts:349]
       ↳ Makes progressive group key.
      └─> QuadrupleAspectsBaseService.filter(…)(tag: string): boolean [projects/caelundas/caelundas-cli/src/modules/aspects/modules/quadruple-aspects/quadruple-aspects-base.service.ts:351]
        └─> QuadrupleAspectsBaseService.map(…)(…): string [projects/caelundas/caelundas-cli/src/modules/aspects/modules/quadruple-aspects/quadruple-aspects-base.service.ts:353]
          └─> bodyDisplayName(body: string): string [projects/caelundas/caelundas-cli/src/modules/caelundas/caelundas.types.ts:153]
             ↳ Names a body as every summary, description, and tag does, via lodash start case; invert with {@link…
```

**50. `QuintupleAspectsService.detectProgressive`** — depth 6 · orphan-root

```text
🚀 QuintupleAspectsService.detectProgressive(events: DetectedCalendarEvent[]): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/aspects/modules/quintuple-aspects/quintuple-aspects.service.ts:50]
   ↳ Converts instantaneous quintuple events into progressive events spanning the active period, pairing forming and…
  └─> QuintupleAspectsComposerService.groupQuintupleEventsByKey(events: DetectedCalendarEvent[]): Record<string, DetectedCalendarEvent[]> [projects/caelundas/caelundas-cli/src/modules/aspects/modules/quintuple-aspects/quintuple-aspects-composer.service.ts:314]
     ↳ Groups quintuple events by key.
    └─> QuintupleAspectsComposerService.groupBy(…)(event: DetectedCalendarEvent): string [projects/caelundas/caelundas-cli/src/modules/aspects/modules/quintuple-aspects/quintuple-aspects-composer.service.ts:321]
      └─> QuintupleAspectsComposerService.filter(…)(tag: string): boolean [projects/caelundas/caelundas-cli/src/modules/aspects/modules/quintuple-aspects/quintuple-aspects-composer.service.ts:322]
        └─> QuintupleAspectsComposerService.map(…)(…): string [projects/caelundas/caelundas-cli/src/modules/aspects/modules/quintuple-aspects/quintuple-aspects-composer.service.ts:323]
          └─> bodyDisplayName(body: string): string [projects/caelundas/caelundas-cli/src/modules/caelundas/caelundas.types.ts:153]
             ↳ Names a body as every summary, description, and tag does, via lodash start case; invert with {@link…
```

**51. `SextupleAspectsService.checkPatternExists`** — depth 6 · orphan-root

```text
🚀 SextupleAspectsService.checkPatternExists(edges: AspectBodies[]): boolean [projects/caelundas/caelundas-cli/src/modules/aspects/modules/sextuple-aspects/sextuple-aspects.service.ts:86]
  └─> SextupleAspectsComposerService.findHexagramPattern(bodies: Body[], edges: AspectBodies[]): Body[] | null [projects/caelundas/caelundas-cli/src/modules/aspects/modules/sextuple-aspects/sextuple-aspects-composer.service.ts:268]
     ↳ Checks whether 6 bodies form a hexagram: two interlocking Grand Trines plus sextiles.
    └─> SextupleAspectsComposerService.findValidHexagonArrangement(…): ("lunar apogee" | "lunar perigee" | "north lunar node" | "south lunar node" | "ceres" | "chiron" | "juno" | "lilith" | "pallas" | "vesta" | "jupiter" | "mars" | "mercury" | ... 6 more ... | "venus")[] | null [projects/caelundas/caelundas-cli/src/modules/aspects/modules/sextuple-aspects/sextuple-aspects-composer.service.ts:291]
       ↳ Finds valid hexagon arrangement.
      └─> SextupleAspectsComposerService.tryHexagonArrangement(…): ("lunar apogee" | "lunar perigee" | "north lunar node" | "south lunar node" | "ceres" | "chiron" | "juno" | "lilith" | "pallas" | "vesta" | "jupiter" | "mars" | "mercury" | ... 6 more ... | "venus")[] | null [projects/caelundas/caelundas-cli/src/modules/aspects/modules/sextuple-aspects/sextuple-aspects-composer.service.ts:448]
         ↳ Tries to hexagon arrangement.
        └─> SextupleAspectsComposerService.tryArrangementForPair(…): ("lunar apogee" | "lunar perigee" | "north lunar node" | "south lunar node" | "ceres" | "chiron" | "juno" | "lilith" | "pallas" | "vesta" | "jupiter" | "mars" | "mercury" | ... 6 more ... | "venus")[] | null [projects/caelundas/caelundas-cli/src/modules/aspects/modules/sextuple-aspects/sextuple-aspects-composer.service.ts:414]
           ↳ Tries to arrangement for pair.
          └─> SextupleAspectsComposerService.find(…)(x: number): boolean [projects/caelundas/caelundas-cli/src/modules/aspects/modules/sextuple-aspects/sextuple-aspects-composer.service.ts:425]
```

**52. `SextupleAspectsService.detectProgressive`** — depth 6 · orphan-root

```text
🚀 SextupleAspectsService.detectProgressive(events: DetectedCalendarEvent[]): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/aspects/modules/sextuple-aspects/sextuple-aspects.service.ts:128]
   ↳ Converts instantaneous sextuple events into progressive events spanning the active period, pairing forming and…
  └─> SextupleAspectsComposerService.groupSextupleEventsByKey(events: DetectedCalendarEvent[]): Record<string, DetectedCalendarEvent[]> [projects/caelundas/caelundas-cli/src/modules/aspects/modules/sextuple-aspects/sextuple-aspects-composer.service.ts:376]
     ↳ Groups sextuple events by key.
    └─> SextupleAspectsComposerService.groupBy(…)(event: DetectedCalendarEvent): string [projects/caelundas/caelundas-cli/src/modules/aspects/modules/sextuple-aspects/sextuple-aspects-composer.service.ts:383]
      └─> SextupleAspectsComposerService.filter(…)(tag: string): boolean [projects/caelundas/caelundas-cli/src/modules/aspects/modules/sextuple-aspects/sextuple-aspects-composer.service.ts:384]
        └─> SextupleAspectsComposerService.map(…)(…): string [projects/caelundas/caelundas-cli/src/modules/aspects/modules/sextuple-aspects/sextuple-aspects-composer.service.ts:385]
          └─> bodyDisplayName(body: string): string [projects/caelundas/caelundas-cli/src/modules/caelundas/caelundas.types.ts:153]
             ↳ Names a body as every summary, description, and tag does, via lodash start case; invert with {@link…
```

**53. `SpecialtyAspectsProgressiveService.getProgressiveEvent`** — depth ≥ 6 · orphan-root

```text
🚀 SpecialtyAspectsProgressiveService.getProgressiveEvent(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/aspects/modules/specialty-aspects/specialty-aspects-progressive.service.ts:43]
  └─> SpecialtyAspectsProgressiveService.getSpecialtyAspectProgressiveEvent(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/aspects/modules/specialty-aspects/specialty-aspects-progressive.service.ts:85]
     ↳ Creates one specialty-aspect duration event from a forming/dissolving pair.
    └─> ProgressiveAspectService.createSimpleAspectProgressiveEvent(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/progressive/progressive-aspect.service.ts:174]
       ↳ Create a single progressive event for a simple aspect (major, minor, or specialty).
      └─> ProgressiveAspectService.extractTypedAspectParts(…): TypedAspectParts<TAspect, TBody> [projects/caelundas/caelundas-cli/src/modules/progressive/progressive-aspect.service.ts:223]
         ↳ Extract typed body/aspect values from event tags using aspect/body registries.
        └─> ProgressiveAspectService.map(…)(body: TBody): string [projects/caelundas/caelundas-cli/src/modules/progressive/progressive-aspect.service.ts:236]
          └─> bodyDisplayName(body: string): string [projects/caelundas/caelundas-cli/src/modules/caelundas/caelundas.types.ts:153]
             ↳ Names a body as every summary, description, and tag does, via lodash start case; invert with {@link…
```

**54. `SpecialtyAspectsProgressiveService.getProgressiveEvent`** — depth ≥ 6 · orphan-root

```text
🚀 SpecialtyAspectsProgressiveService.getProgressiveEvent(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/aspects/modules/specialty-aspects/specialty-aspects-progressive.service.ts:113]
  └─> SpecialtyAspectsProgressiveService.getSpecialtyAspectProgressiveEvent(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/aspects/modules/specialty-aspects/specialty-aspects-progressive.service.ts:85]
     ↳ Creates one specialty-aspect duration event from a forming/dissolving pair.
    └─> ProgressiveAspectService.createSimpleAspectProgressiveEvent(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/progressive/progressive-aspect.service.ts:174]
       ↳ Create a single progressive event for a simple aspect (major, minor, or specialty).
      └─> ProgressiveAspectService.extractTypedAspectParts(…): TypedAspectParts<TAspect, TBody> [projects/caelundas/caelundas-cli/src/modules/progressive/progressive-aspect.service.ts:223]
         ↳ Extract typed body/aspect values from event tags using aspect/body registries.
        └─> ProgressiveAspectService.map(…)(body: TBody): string [projects/caelundas/caelundas-cli/src/modules/progressive/progressive-aspect.service.ts:236]
          └─> bodyDisplayName(body: string): string [projects/caelundas/caelundas-cli/src/modules/caelundas/caelundas.types.ts:153]
             ↳ Names a body as every summary, description, and tag does, via lodash start case; invert with {@link…
```

**55. `StelliumService.detectProgressive`** — depth 6 · orphan-root

```text
🚀 StelliumService.detectProgressive(events: DetectedCalendarEvent[]): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/aspects/modules/stellium/stellium.service.ts:276]
   ↳ Converts instantaneous stellium events into progressive events spanning each stellium's active period.
  └─> StelliumService.groupBy(…)(event: DetectedCalendarEvent): string [projects/caelundas/caelundas-cli/src/modules/aspects/modules/stellium/stellium.service.ts:281]
    └─> StelliumService.stelliumGroupKey(event: DetectedCalendarEvent): string [projects/caelundas/caelundas-cli/src/modules/aspects/modules/stellium/stellium.service.ts:240]
       ↳ Handles stellium group key.
      └─> StelliumService.filter(…)(tag: string): boolean [projects/caelundas/caelundas-cli/src/modules/aspects/modules/stellium/stellium.service.ts:242]
        └─> StelliumService.map(…)(…): string [projects/caelundas/caelundas-cli/src/modules/aspects/modules/stellium/stellium.service.ts:243]
          └─> bodyDisplayName(body: string): string [projects/caelundas/caelundas-cli/src/modules/caelundas/caelundas.types.ts:153]
             ↳ Names a body as every summary, description, and tag does, via lodash start case; invert with {@link…
```

**56. `MajorAspectProgressiveService.castAspectPartsToTypes`** — depth ≥ 5 · orphan-root

```text
🚀 MajorAspectProgressiveService.castAspectPartsToTypes(…): { aspect: MajorAspect; body1: Body; body2: Body; } [projects/caelundas/caelundas-cli/src/modules/aspects/modules/major-aspects/major-aspect-progressive.service.ts:66]
   ↳ Backward-compatible wrapper retained for existing unit tests.
  └─> ProgressiveAspectService.extractTypedAspectPartsOrThrow(…): TypedAspectParts<TAspect, TBody> [projects/caelundas/caelundas-cli/src/modules/progressive/progressive-aspect.service.ts:275]
     ↳ Typed extraction wrapper with a normalized error message for compatibility call sites.
    └─> ProgressiveAspectService.extractTypedAspectParts(…): TypedAspectParts<TAspect, TBody> [projects/caelundas/caelundas-cli/src/modules/progressive/progressive-aspect.service.ts:223]
       ↳ Extract typed body/aspect values from event tags using aspect/body registries.
      └─> ProgressiveAspectService.map(…)(body: TBody): string [projects/caelundas/caelundas-cli/src/modules/progressive/progressive-aspect.service.ts:236]
        └─> bodyDisplayName(body: string): string [projects/caelundas/caelundas-cli/src/modules/caelundas/caelundas.types.ts:153]
           ↳ Names a body as every summary, description, and tag does, via lodash start case; invert with {@link…
```

**57. `MajorAspectProgressiveService.getAspectGroupKey`** — depth 5 · orphan-root

```text
🚀 MajorAspectProgressiveService.getAspectGroupKey(event: DetectedCalendarEvent): string [projects/caelundas/caelundas-cli/src/modules/aspects/modules/major-aspects/major-aspect-progressive.service.ts:97]
  └─> MajorAspectProgressiveService.getAspectGroupKey(event: DetectedCalendarEvent): string [projects/caelundas/caelundas-cli/src/modules/aspects/modules/major-aspects/major-aspect-progressive.service.ts:35]
     ↳ Builds a stable grouping key from sorted bodies plus major-aspect label.
    └─> ProgressiveAspectService.buildAspectGroupKeyFromTags(…): string [projects/caelundas/caelundas-cli/src/modules/progressive/progressive-aspect.service.ts:34]
       ↳ Create a stable group key from sorted body labels and aspect label.
      └─> ProgressiveAspectService.map(…)(body: string): string [projects/caelundas/caelundas-cli/src/modules/progressive/progressive-aspect.service.ts:43]
        └─> bodyDisplayName(body: string): string [projects/caelundas/caelundas-cli/src/modules/caelundas/caelundas.types.ts:153]
           ↳ Names a body as every summary, description, and tag does, via lodash start case; invert with {@link…
```

**58. `MajorAspectsService.detectProgressive`** — depth ≥ 5 · orphan-root

```text
🚀 MajorAspectsService.detectProgressive(events: DetectedCalendarEvent[]): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/aspects/modules/major-aspects/major-aspects.service.ts:176]
   ↳ Builds duration events by pairing forming and dissolving events per body-pair/aspect key.
  └─> MajorAspectProgressiveService.detectProgressive(events: DetectedCalendarEvent[]): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/aspects/modules/major-aspects/major-aspect-progressive.service.ts:92]
     ↳ Builds progressive major-aspect events from detected minute-level events.
    └─> ProgressiveAspectService.buildSimpleAspectFamilyProgressiveEvents(…): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/progressive/progressive-aspect.service.ts:134]
       ↳ Builds progressive events for one simple-aspect family, optionally constrained to one precomputed group key.
      └─> ProgressiveAspectService.buildProgressiveAspectEvents(…): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/progressive/progressive-aspect.service.ts:61]
         ↳ Build progressive duration events for an aspect tag by pairing Forming/Dissolving boundaries.
        └─> ProgressiveAspectService.filter(…)(event: DetectedCalendarEvent): boolean [projects/caelundas/caelundas-cli/src/modules/progressive/progressive-aspect.service.ts:83]
```

**59. `MajorAspectsService.getMajorAspect`** — depth 5 · orphan-root

```text
🚀 MajorAspectsService.getMajorAspect(…): "conjunct" | "opposite" | "sextile" | "square" | "trine" | null [projects/caelundas/caelundas-cli/src/modules/aspects/modules/major-aspects/major-aspects.service.ts:183]
   ↳ Returns the first major aspect between two bodies, or `null` if none is within orb.
  └─> MajorAspectEventService.getMajorAspect(args: { longitudeBody1: number; longitudeBody2: number; }): MajorAspect | null [projects/caelundas/caelundas-cli/src/modules/aspects/modules/major-aspects/major-aspect-event.service.ts:154]
     ↳ Returns the first in-orb major aspect for two longitudes.
    └─> AspectsUtilitiesService.isAspect(…): boolean [projects/caelundas/caelundas-cli/src/modules/aspects/modules/utilities/aspects-utilities.service.ts:322]
       ↳ Returns `true` when the angular separation between two bodies falls within the configured orb for the given aspect.
      └─> MathService.getAngle(longitude1: Longitude, longitude2: Longitude): number [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/math/math.service.ts:57]
         ↳ Shortest angular distance between two longitudes, in [0, 180]; wraps around 0°/360°.
        └─> MathService.normalizeDegrees(degrees: number): number [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/math/math.service.ts:138]
           ↳ Normalizes an angle in degrees to [0, 360).
```

**60. `mapClasses`** — depth ≥ 5 · orphan-root

```text
🚀 mapClasses(…): Readonly<Record<string, readonly TagPath[]>> [projects/caelundas/caelundas-cli/src/modules/tags/tag-map.functions.ts:25]
   ↳ Maps each class under `parent`, and each name in it, to its node, title-cased.
  └─> flatMap(…)(…): [[string, readonly TagPath[]], ...[string, readonly TagPath[]][]] [projects/caelundas/caelundas-cli/src/modules/tags/tag-map.functions.ts:30]
    └─> mapEach(names: readonly string[], toPath: (name: string) => TagPath): TagMap [projects/caelundas/caelundas-cli/src/modules/tags/tag-map.functions.ts:49]
       ↳ A map from each name to the one node `toPath` puts it at.
      └─> map(…)(name: string): [string, readonly TagPath[]] [projects/caelundas/caelundas-cli/src/modules/tags/tag-map.functions.ts:54]
        └─> one(path: TagPath): readonly TagPath[] [projects/caelundas/caelundas-cli/src/modules/tags/tag-map.functions.ts:128]
           ↳ A raw tag that stands for exactly one node.
```

**61. `ProgressiveService.anonymous`** — depth 5 · orphan-root

```text
🚀 ProgressiveService.anonymous(): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/progressive/progressive.service.ts:138]
  └─> MonthlyLunarCycleService.detectProgressive(events: DetectedCalendarEvent[]): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/monthly-lunar-cycle/monthly-lunar-cycle.service.ts:289]
     ↳ Pairs consecutive lunar phases into spans, and apsides into the Moon's advancing and retreating.
    └─> MonthlyLunarCycleService.getMonthlyLunarCycleProgressiveEvent(…): DetectedCalendarEvent | null [projects/caelundas/caelundas-cli/src/modules/perfective/modules/monthly-lunar-cycle/monthly-lunar-cycle.service.ts:184]
       ↳ Derives monthly lunar cycle progressive event.
      └─> MonthlyLunarCycleService.extractLunarPhaseFromTags(tags: string[], enteringSummary: string): LunarPhase | null [projects/caelundas/caelundas-cli/src/modules/perfective/modules/monthly-lunar-cycle/monthly-lunar-cycle.service.ts:61]
         ↳ Reads the lunar phase from entering event tags; null, with a warning, when the tag is missing or unknown.
        └─> MonthlyLunarCycleService.map(…)(…): string [projects/caelundas/caelundas-cli/src/modules/perfective/modules/monthly-lunar-cycle/monthly-lunar-cycle.service.ts:66]
```

**62. `MinorAspectsProgressiveService.castAspectComponentsToTypes`** — depth ≥ 5 · orphan-root

```text
🚀 MinorAspectsProgressiveService.castAspectComponentsToTypes(…): { aspect: MinorAspect; body1: Body; body2: Body; } [projects/caelundas/caelundas-cli/src/modules/aspects/modules/minor-aspects/minor-aspects-progressive.service.ts:48]
   ↳ Backward-compatible wrapper retained for existing unit tests.
  └─> ProgressiveAspectService.extractTypedAspectPartsOrThrow(…): TypedAspectParts<TAspect, TBody> [projects/caelundas/caelundas-cli/src/modules/progressive/progressive-aspect.service.ts:275]
     ↳ Typed extraction wrapper with a normalized error message for compatibility call sites.
    └─> ProgressiveAspectService.extractTypedAspectParts(…): TypedAspectParts<TAspect, TBody> [projects/caelundas/caelundas-cli/src/modules/progressive/progressive-aspect.service.ts:223]
       ↳ Extract typed body/aspect values from event tags using aspect/body registries.
      └─> ProgressiveAspectService.map(…)(body: TBody): string [projects/caelundas/caelundas-cli/src/modules/progressive/progressive-aspect.service.ts:236]
        └─> bodyDisplayName(body: string): string [projects/caelundas/caelundas-cli/src/modules/caelundas/caelundas.types.ts:153]
           ↳ Names a body as every summary, description, and tag does, via lodash start case; invert with {@link…
```

**63. `MinorAspectsProgressiveService.getAspectGroupKey`** — depth 5 · orphan-root

```text
🚀 MinorAspectsProgressiveService.getAspectGroupKey(event: DetectedCalendarEvent): string [projects/caelundas/caelundas-cli/src/modules/aspects/modules/minor-aspects/minor-aspects-progressive.service.ts:79]
  └─> MinorAspectsProgressiveService.buildGroupKey(event: DetectedCalendarEvent): string [projects/caelundas/caelundas-cli/src/modules/aspects/modules/minor-aspects/minor-aspects-progressive.service.ts:37]
     ↳ Builds a stable grouping key from sorted bodies plus aspect name for pairing.
    └─> ProgressiveAspectService.buildAspectGroupKeyFromTags(…): string [projects/caelundas/caelundas-cli/src/modules/progressive/progressive-aspect.service.ts:34]
       ↳ Create a stable group key from sorted body labels and aspect label.
      └─> ProgressiveAspectService.map(…)(body: string): string [projects/caelundas/caelundas-cli/src/modules/progressive/progressive-aspect.service.ts:43]
        └─> bodyDisplayName(body: string): string [projects/caelundas/caelundas-cli/src/modules/caelundas/caelundas.types.ts:153]
           ↳ Names a body as every summary, description, and tag does, via lodash start case; invert with {@link…
```

**64. `MinorAspectsService.detectProgressive`** — depth ≥ 5 · orphan-root

```text
🚀 MinorAspectsService.detectProgressive(events: DetectedCalendarEvent[]): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/aspects/modules/minor-aspects/minor-aspects.service.ts:194]
   ↳ Pairs forming and dissolving minor aspect events into duration events spanning each aspect's full time in orb.
  └─> MinorAspectsProgressiveService.detectProgressive(events: DetectedCalendarEvent[]): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/aspects/modules/minor-aspects/minor-aspects-progressive.service.ts:74]
     ↳ Builds progressive minor-aspect events from detected minute-level events.
    └─> ProgressiveAspectService.buildSimpleAspectFamilyProgressiveEvents(…): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/progressive/progressive-aspect.service.ts:134]
       ↳ Builds progressive events for one simple-aspect family, optionally constrained to one precomputed group key.
      └─> ProgressiveAspectService.buildProgressiveAspectEvents(…): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/progressive/progressive-aspect.service.ts:61]
         ↳ Build progressive duration events for an aspect tag by pairing Forming/Dissolving boundaries.
        └─> ProgressiveAspectService.filter(…)(event: DetectedCalendarEvent): boolean [projects/caelundas/caelundas-cli/src/modules/progressive/progressive-aspect.service.ts:83]
```

**65. `QuadrupleAspectsComposerService.checkPatternExists`** — depth 5 · orphan-root

```text
🚀 QuadrupleAspectsComposerService.checkPatternExists(edges: AspectBodies[]): boolean [projects/caelundas/caelundas-cli/src/modules/aspects/modules/quadruple-aspects/quadruple-aspects-composer.service.ts:296]
  └─> QuadrupleAspectsBaseService.checkKitePattern(…): boolean [projects/caelundas/caelundas-cli/src/modules/aspects/modules/quadruple-aspects/quadruple-aspects-base.service.ts:134]
     ↳ Checks kite pattern.
    └─> QuadrupleAspectsBaseService.haveAspect(…): boolean [projects/caelundas/caelundas-cli/src/modules/aspects/modules/quadruple-aspects/quadruple-aspects-base.service.ts:337]
       ↳ Returns `true` when an undirected body pair has the requested aspect in the edge set.
      └─> AspectGraphService.haveAspect(…): boolean [projects/caelundas/caelundas-cli/src/modules/aspects/modules/calculation/aspect-graph.service.ts:74]
         ↳ Returns `true` when an undirected body pair has the requested aspect in the edge set.
        └─> AspectGraphService.some(…)(edge: AspectBodies): boolean [projects/caelundas/caelundas-cli/src/modules/aspects/modules/calculation/aspect-graph.service.ts:82]
```

**66. `SpecialtyAspectsProgressiveService.getAspectGroupKey`** — depth 5 · orphan-root

```text
🚀 SpecialtyAspectsProgressiveService.getAspectGroupKey(event: DetectedCalendarEvent): string [projects/caelundas/caelundas-cli/src/modules/aspects/modules/specialty-aspects/specialty-aspects-progressive.service.ts:42]
  └─> SpecialtyAspectsProgressiveService.specialtyAspectGroupKey(event: DetectedCalendarEvent): string [projects/caelundas/caelundas-cli/src/modules/aspects/modules/specialty-aspects/specialty-aspects-progressive.service.ts:129]
     ↳ Builds a stable grouping key from sorted bodies plus specialty-aspect label.
    └─> ProgressiveAspectService.buildAspectGroupKeyFromTags(…): string [projects/caelundas/caelundas-cli/src/modules/progressive/progressive-aspect.service.ts:34]
       ↳ Create a stable group key from sorted body labels and aspect label.
      └─> ProgressiveAspectService.map(…)(body: string): string [projects/caelundas/caelundas-cli/src/modules/progressive/progressive-aspect.service.ts:43]
        └─> bodyDisplayName(body: string): string [projects/caelundas/caelundas-cli/src/modules/caelundas/caelundas.types.ts:153]
           ↳ Names a body as every summary, description, and tag does, via lodash start case; invert with {@link…
```

**67. `SpecialtyAspectsProgressiveService.extractTypedAspectValues`** — depth ≥ 5 · orphan-root

```text
🚀 SpecialtyAspectsProgressiveService.extractTypedAspectValues(…): { aspect: SpecialtyAspect; body1: Body; body2: Body; } [projects/caelundas/caelundas-cli/src/modules/aspects/modules/specialty-aspects/specialty-aspects-progressive.service.ts:59]
   ↳ Backward-compatible wrapper retained for existing unit tests.
  └─> ProgressiveAspectService.extractTypedAspectPartsOrThrow(…): TypedAspectParts<TAspect, TBody> [projects/caelundas/caelundas-cli/src/modules/progressive/progressive-aspect.service.ts:275]
     ↳ Typed extraction wrapper with a normalized error message for compatibility call sites.
    └─> ProgressiveAspectService.extractTypedAspectParts(…): TypedAspectParts<TAspect, TBody> [projects/caelundas/caelundas-cli/src/modules/progressive/progressive-aspect.service.ts:223]
       ↳ Extract typed body/aspect values from event tags using aspect/body registries.
      └─> ProgressiveAspectService.map(…)(body: TBody): string [projects/caelundas/caelundas-cli/src/modules/progressive/progressive-aspect.service.ts:236]
        └─> bodyDisplayName(body: string): string [projects/caelundas/caelundas-cli/src/modules/caelundas/caelundas.types.ts:153]
           ↳ Names a body as every summary, description, and tag does, via lodash start case; invert with {@link…
```

**68. `SpecialtyAspectsService.getLongitudesWindow`** — depth 5 · orphan-root

```text
🚀 SpecialtyAspectsService.getLongitudesWindow(…): { current: number; next: number; previous: number; } [projects/caelundas/caelundas-cli/src/modules/aspects/modules/specialty-aspects/specialty-aspects.service.ts:203]
  └─> SpecialtyAspectsEventService.getBodyLongitudesWindow(…): { current: number; next: number; previous: number; } [projects/caelundas/caelundas-cli/src/modules/aspects/modules/specialty-aspects/specialty-aspects-event.service.ts:72]
     ↳ Returns previous/current/next longitudes for one body at minute resolution.
    └─> EphemerisService.getLongitudesWindow(…): { current: number; next: number; previous: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:389]
       ↳ Ecliptic longitudes at the previous, current and next minute, in one call; throws when any timestamp is missing.
      └─> EphemerisService.getTimestamp(minute: Moment): string [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:99]
         ↳ The ephemeris key of a minute, remembered while a few hundred are in use.
        └─> EphemerisTimeService.toEphemerisTimestamp(minute: Moment): string [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/time/ephemeris-time.service.ts:69]
           ↳ The ISO 8601 UTC string an ephemeris is keyed by, the same as the moment's `toISOString()` but without the clone and…
```

**69. `SpecialtyAspectsService.detectProgressive`** — depth ≥ 5 · orphan-root

```text
🚀 SpecialtyAspectsService.detectProgressive(events: DetectedCalendarEvent[]): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/aspects/modules/specialty-aspects/specialty-aspects.service.ts:216]
   ↳ Converts instantaneous specialty aspect events into progressive events spanning each aspect's active period.
  └─> SpecialtyAspectsProgressiveService.detectProgressive(events: DetectedCalendarEvent[]): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/aspects/modules/specialty-aspects/specialty-aspects-progressive.service.ts:37]
     ↳ Builds progressive specialty-aspect events from detected minute-level events.
    └─> ProgressiveAspectService.buildSimpleAspectFamilyProgressiveEvents(…): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/progressive/progressive-aspect.service.ts:134]
       ↳ Builds progressive events for one simple-aspect family, optionally constrained to one precomputed group key.
      └─> ProgressiveAspectService.buildProgressiveAspectEvents(…): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/progressive/progressive-aspect.service.ts:61]
         ↳ Build progressive duration events for an aspect tag by pairing Forming/Dissolving boundaries.
        └─> ProgressiveAspectService.filter(…)(event: DetectedCalendarEvent): boolean [projects/caelundas/caelundas-cli/src/modules/progressive/progressive-aspect.service.ts:83]
```

**70. `TripleAspectsDetectorService.checkPatternExists`** — depth 5 · orphan-root

```text
🚀 TripleAspectsDetectorService.checkPatternExists(edges: AspectBodies[]): boolean [projects/caelundas/caelundas-cli/src/modules/aspects/modules/triple-aspects/triple-aspects-detector.service.ts:69]
  └─> TripleAspectsDetectorService.isGrandTrine(…): boolean [projects/caelundas/caelundas-cli/src/modules/aspects/modules/triple-aspects/triple-aspects-detector.service.ts:233]
     ↳ Determines whether grand trine.
    └─> TripleAspectsComposerService.haveAspect(…): boolean [projects/caelundas/caelundas-cli/src/modules/aspects/modules/triple-aspects/triple-aspects-composer.service.ts:335]
       ↳ Returns `true` when an undirected body pair has the requested aspect in the edge set.
      └─> AspectGraphService.haveAspect(…): boolean [projects/caelundas/caelundas-cli/src/modules/aspects/modules/calculation/aspect-graph.service.ts:74]
         ↳ Returns `true` when an undirected body pair has the requested aspect in the edge set.
        └─> AspectGraphService.some(…)(edge: AspectBodies): boolean [projects/caelundas/caelundas-cli/src/modules/aspects/modules/calculation/aspect-graph.service.ts:82]
```

**71. `TripleAspectsDetectorService.checkPatternExists`** — depth 5 · orphan-root

```text
🚀 TripleAspectsDetectorService.checkPatternExists(edges: AspectBodies[]): boolean [projects/caelundas/caelundas-cli/src/modules/aspects/modules/triple-aspects/triple-aspects-detector.service.ts:119]
  └─> TripleAspectsDetectorService.isTSquare(…): boolean [projects/caelundas/caelundas-cli/src/modules/aspects/modules/triple-aspects/triple-aspects-detector.service.ts:265]
     ↳ Determines whether the current edge set forms a t square pattern.
    └─> TripleAspectsComposerService.haveAspect(…): boolean [projects/caelundas/caelundas-cli/src/modules/aspects/modules/triple-aspects/triple-aspects-composer.service.ts:335]
       ↳ Returns `true` when an undirected body pair has the requested aspect in the edge set.
      └─> AspectGraphService.haveAspect(…): boolean [projects/caelundas/caelundas-cli/src/modules/aspects/modules/calculation/aspect-graph.service.ts:74]
         ↳ Returns `true` when an undirected body pair has the requested aspect in the edge set.
        └─> AspectGraphService.some(…)(edge: AspectBodies): boolean [projects/caelundas/caelundas-cli/src/modules/aspects/modules/calculation/aspect-graph.service.ts:82]
```

**72. `TripleAspectsDetectorService.checkPatternExists`** — depth 5 · orphan-root

```text
🚀 TripleAspectsDetectorService.checkPatternExists(edges: AspectBodies[]): boolean [projects/caelundas/caelundas-cli/src/modules/aspects/modules/triple-aspects/triple-aspects-detector.service.ts:170]
  └─> TripleAspectsDetectorService.isYod(…): boolean [projects/caelundas/caelundas-cli/src/modules/aspects/modules/triple-aspects/triple-aspects-detector.service.ts:297]
     ↳ Determines whether yod.
    └─> TripleAspectsComposerService.haveAspect(…): boolean [projects/caelundas/caelundas-cli/src/modules/aspects/modules/triple-aspects/triple-aspects-composer.service.ts:335]
       ↳ Returns `true` when an undirected body pair has the requested aspect in the edge set.
      └─> AspectGraphService.haveAspect(…): boolean [projects/caelundas/caelundas-cli/src/modules/aspects/modules/calculation/aspect-graph.service.ts:74]
         ↳ Returns `true` when an undirected body pair has the requested aspect in the edge set.
        └─> AspectGraphService.some(…)(edge: AspectBodies): boolean [projects/caelundas/caelundas-cli/src/modules/aspects/modules/calculation/aspect-graph.service.ts:82]
```

**73. `MinorAspectsComposerService.getLongitudesWindowForBody`** — depth 5 · orphan-root

```text
🚀 MinorAspectsComposerService.getLongitudesWindowForBody(…): { current: number; next: number; previous: number; } [projects/caelundas/caelundas-cli/src/modules/aspects/modules/minor-aspects/minor-aspects-composer.service.ts:177]
   ↳ Returns previous/current/next longitudes for one body at minute resolution.
  └─> AspectCalculationSupportService.getLongitudesWindowForBody(…): { current: number; next: number; previous: number; } [projects/caelundas/caelundas-cli/src/modules/aspects/modules/calculation/aspect-calculation-support.service.ts:82]
     ↳ Returns previous/current/next longitudes for one body from a body-keyed ephemeris map.
    └─> EphemerisService.getLongitudesWindow(…): { current: number; next: number; previous: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:389]
       ↳ Ecliptic longitudes at the previous, current and next minute, in one call; throws when any timestamp is missing.
      └─> EphemerisService.getTimestamp(minute: Moment): string [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:99]
         ↳ The ephemeris key of a minute, remembered while a few hundred are in use.
        └─> EphemerisTimeService.toEphemerisTimestamp(minute: Moment): string [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/time/ephemeris-time.service.ts:69]
           ↳ The ISO 8601 UTC string an ephemeris is keyed by, the same as the moment's `toISOString()` but without the clone and…
```

**74. `SpecialtyAspectsComposerService.getSpecialtyAspectProgressiveEvent`** — depth 5 · orphan-root

```text
🚀 SpecialtyAspectsComposerService.getSpecialtyAspectProgressiveEvent(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/aspects/modules/specialty-aspects/specialty-aspects-composer.service.ts:158]
   ↳ Creates one specialty-aspect duration event from a forming/dissolving pair.
  └─> SpecialtyAspectsComposerService.extractAspectBodiesFromTags(…): { aspectCapitalized: string; body1Capitalized: string; body2Capitalized: string; } [projects/caelundas/caelundas-cli/src/modules/aspects/modules/specialty-aspects/specialty-aspects-composer.service.ts:86]
     ↳ Extracts aspect bodies from tags.
    └─> SpecialtyAspectsComposerService.filter(…)(tag: string): boolean [projects/caelundas/caelundas-cli/src/modules/aspects/modules/specialty-aspects/specialty-aspects-composer.service.ts:92]
      └─> SpecialtyAspectsComposerService.map(…)(…): string [projects/caelundas/caelundas-cli/src/modules/aspects/modules/specialty-aspects/specialty-aspects-composer.service.ts:93]
        └─> bodyDisplayName(body: string): string [projects/caelundas/caelundas-cli/src/modules/caelundas/caelundas.types.ts:153]
           ↳ Names a body as every summary, description, and tag does, via lodash start case; invert with {@link…
```

**75. `MajorAspectProgressiveService.pairProgressiveEvents`** — depth 4 · orphan-root

```text
🚀 MajorAspectProgressiveService.pairProgressiveEvents(…): [DetectedCalendarEvent, DetectedCalendarEvent][] [projects/caelundas/caelundas-cli/src/modules/aspects/modules/major-aspects/major-aspect-progressive.service.ts:100]
  └─> ProgressiveUtilitiesService.pairProgressiveEvents(…): [DetectedCalendarEvent, DetectedCalendarEvent][] [projects/caelundas/caelundas-cli/src/modules/progressive/progressive-utilities.service.ts:96]
     ↳ Pairs each beginning with the earliest unused ending no later than the next beginning; unpaired events are dropped and…
    └─> ProgressiveUtilitiesService.pairInStartOrder(…): [DetectedCalendarEvent, DetectedCalendarEvent][] [projects/caelundas/caelundas-cli/src/modules/progressive/progressive-utilities.service.ts:33]
       ↳ Walks both lists in start order, pairing each beginning with the first ending at or after it unless the next beginning…
      └─> ProgressiveUtilitiesService.byStart(first: DetectedCalendarEvent, second: DetectedCalendarEvent): number [projects/caelundas/caelundas-cli/src/modules/progressive/progressive-utilities.service.ts:37]
```

**76. `MajorAspectProgressiveService.processAspectGroup`** — depth ≥ 4 · orphan-root

```text
🚀 MajorAspectProgressiveService.processAspectGroup(…): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/aspects/modules/major-aspects/major-aspect-progressive.service.ts:114]
   ↳ Pairs forming and dissolving events for one grouped body-pair/aspect key.
  └─> ProgressiveAspectService.buildSimpleAspectFamilyProgressiveEvents(…): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/progressive/progressive-aspect.service.ts:134]
     ↳ Builds progressive events for one simple-aspect family, optionally constrained to one precomputed group key.
    └─> ProgressiveAspectService.buildProgressiveAspectEvents(…): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/progressive/progressive-aspect.service.ts:61]
       ↳ Build progressive duration events for an aspect tag by pairing Forming/Dissolving boundaries.
      └─> ProgressiveAspectService.filter(…)(event: DetectedCalendarEvent): boolean [projects/caelundas/caelundas-cli/src/modules/progressive/progressive-aspect.service.ts:83]
```

**77. `MajorAspectProgressiveService.pairProgressiveEvents`** — depth 4 · orphan-root

```text
🚀 MajorAspectProgressiveService.pairProgressiveEvents(…): [DetectedCalendarEvent, DetectedCalendarEvent][] [projects/caelundas/caelundas-cli/src/modules/aspects/modules/major-aspects/major-aspect-progressive.service.ts:126]
  └─> ProgressiveUtilitiesService.pairProgressiveEvents(…): [DetectedCalendarEvent, DetectedCalendarEvent][] [projects/caelundas/caelundas-cli/src/modules/progressive/progressive-utilities.service.ts:96]
     ↳ Pairs each beginning with the earliest unused ending no later than the next beginning; unpaired events are dropped and…
    └─> ProgressiveUtilitiesService.pairInStartOrder(…): [DetectedCalendarEvent, DetectedCalendarEvent][] [projects/caelundas/caelundas-cli/src/modules/progressive/progressive-utilities.service.ts:33]
       ↳ Walks both lists in start order, pairing each beginning with the first ending at or after it unless the next beginning…
      └─> ProgressiveUtilitiesService.byStart(first: DetectedCalendarEvent, second: DetectedCalendarEvent): number [projects/caelundas/caelundas-cli/src/modules/progressive/progressive-utilities.service.ts:37]
```

**78. `IngressesService.buildPeakIngressEvent`** — depth 4 · orphan-root

```text
🚀 IngressesService.buildPeakIngressEvent(args: { body: Body; date: Moment; longitude: number; }): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/ingresses/ingresses.service.ts:131]
   ↳ Creates a peak ingress event when a body reaches the 15° midpoint of its current sign, the peak expression of its…
  └─> IngressesComposerService.buildPeakIngressEvent(args: { body: Body; date: Moment; longitude: number; }): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/ingresses/ingresses-composer.service.ts:141]
     ↳ Creates a peak ingress event when a body reaches the 15° midpoint of its current sign, the peak expression of its…
    └─> IngressesComposerService.getSign(longitude: number): Sign [projects/caelundas/caelundas-cli/src/modules/perfective/modules/ingresses/ingresses-composer.service.ts:76]
       ↳ Maps an ecliptic longitude to its containing zodiac sign range.
      └─> IngressesComposerService.find(…)(…): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/ingresses/ingresses-composer.service.ts:79]
```

**79. `IngressesService.buildSignIngressEvent`** — depth 4 · orphan-root

```text
🚀 IngressesService.buildSignIngressEvent(args: { body: Body; date: Moment; longitude: number; }): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/ingresses/ingresses.service.ts:144]
   ↳ Creates a zodiac sign ingress calendar event.
  └─> IngressesComposerService.buildSignIngressEvent(args: { body: Body; date: Moment; longitude: number; }): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/ingresses/ingresses-composer.service.ts:232]
     ↳ Creates a zodiac sign ingress calendar event.
    └─> IngressesComposerService.buildSignEntryEvent(args: { body: Body; date: Moment; sign: Sign; }): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/ingresses/ingresses-composer.service.ts:204]
       ↳ Creates the sign ingress event for a body entering `sign` at `date`, with no log line.
      └─> bodyDisplayName(body: string): string [projects/caelundas/caelundas-cli/src/modules/caelundas/caelundas.types.ts:153]
         ↳ Names a body as every summary, description, and tag does, via lodash start case; invert with {@link…
```

**80. `ProgressiveService.anonymous`** — depth 4 · orphan-root

```text
🚀 ProgressiveService.anonymous(): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/progressive/progressive.service.ts:130]
  └─> DailyCyclesService.detectProgressive(events: DetectedCalendarEvent[]): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles.service.ts:156]
     ↳ Pairs each moonrise with the moonset after it into the span the Moon is up, and each moonset with the moonrise after it…
    └─> DailyCyclesService.flatMap(…)(…): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles.service.ts:165]
      └─> DailyCyclesBuilderService.getMoonUpDurationEvent(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles-builder.service.ts:311]
         ↳ Builds the span the Moon is above the horizon, from moonrise to moonset.
```

**81. `MinorAspectsEventService.isMatchingAspect`** — depth 4 · orphan-root

```text
🚀 MinorAspectsEventService.isMatchingAspect(aspect: "quincunx" | "semisextile" | "semisquare" | "sesquiquadrate"): boolean [projects/caelundas/caelundas-cli/src/modules/aspects/modules/minor-aspects/minor-aspects-event.service.ts:93]
  └─> AspectsUtilitiesService.isAspect(…): boolean [projects/caelundas/caelundas-cli/src/modules/aspects/modules/utilities/aspects-utilities.service.ts:322]
     ↳ Returns `true` when the angular separation between two bodies falls within the configured orb for the given aspect.
    └─> MathService.getAngle(longitude1: Longitude, longitude2: Longitude): number [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/math/math.service.ts:57]
       ↳ Shortest angular distance between two longitudes, in [0, 180]; wraps around 0°/360°.
      └─> MathService.normalizeDegrees(degrees: number): number [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/math/math.service.ts:138]
         ↳ Normalizes an angle in degrees to [0, 360).
```

**82. `MinorAspectsProgressiveService.pairProgressiveEvents`** — depth 4 · orphan-root

```text
🚀 MinorAspectsProgressiveService.pairProgressiveEvents(…): [DetectedCalendarEvent, DetectedCalendarEvent][] [projects/caelundas/caelundas-cli/src/modules/aspects/modules/minor-aspects/minor-aspects-progressive.service.ts:82]
  └─> ProgressiveUtilitiesService.pairProgressiveEvents(…): [DetectedCalendarEvent, DetectedCalendarEvent][] [projects/caelundas/caelundas-cli/src/modules/progressive/progressive-utilities.service.ts:96]
     ↳ Pairs each beginning with the earliest unused ending no later than the next beginning; unpaired events are dropped and…
    └─> ProgressiveUtilitiesService.pairInStartOrder(…): [DetectedCalendarEvent, DetectedCalendarEvent][] [projects/caelundas/caelundas-cli/src/modules/progressive/progressive-utilities.service.ts:33]
       ↳ Walks both lists in start order, pairing each beginning with the first ending at or after it unless the next beginning…
      └─> ProgressiveUtilitiesService.byStart(first: DetectedCalendarEvent, second: DetectedCalendarEvent): number [projects/caelundas/caelundas-cli/src/modules/progressive/progressive-utilities.service.ts:37]
```

**83. `MinorAspectsProgressiveService.processAspectGroup`** — depth ≥ 4 · orphan-root

```text
🚀 MinorAspectsProgressiveService.processAspectGroup(…): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/aspects/modules/minor-aspects/minor-aspects-progressive.service.ts:114]
   ↳ Pairs forming and dissolving events for one grouped body-pair/aspect key.
  └─> ProgressiveAspectService.buildSimpleAspectFamilyProgressiveEvents(…): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/progressive/progressive-aspect.service.ts:134]
     ↳ Builds progressive events for one simple-aspect family, optionally constrained to one precomputed group key.
    └─> ProgressiveAspectService.buildProgressiveAspectEvents(…): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/progressive/progressive-aspect.service.ts:61]
       ↳ Build progressive duration events for an aspect tag by pairing Forming/Dissolving boundaries.
      └─> ProgressiveAspectService.filter(…)(event: DetectedCalendarEvent): boolean [projects/caelundas/caelundas-cli/src/modules/progressive/progressive-aspect.service.ts:83]
```

**84. `MinorAspectsProgressiveService.pairProgressiveEvents`** — depth 4 · orphan-root

```text
🚀 MinorAspectsProgressiveService.pairProgressiveEvents(…): [DetectedCalendarEvent, DetectedCalendarEvent][] [projects/caelundas/caelundas-cli/src/modules/aspects/modules/minor-aspects/minor-aspects-progressive.service.ts:126]
  └─> ProgressiveUtilitiesService.pairProgressiveEvents(…): [DetectedCalendarEvent, DetectedCalendarEvent][] [projects/caelundas/caelundas-cli/src/modules/progressive/progressive-utilities.service.ts:96]
     ↳ Pairs each beginning with the earliest unused ending no later than the next beginning; unpaired events are dropped and…
    └─> ProgressiveUtilitiesService.pairInStartOrder(…): [DetectedCalendarEvent, DetectedCalendarEvent][] [projects/caelundas/caelundas-cli/src/modules/progressive/progressive-utilities.service.ts:33]
       ↳ Walks both lists in start order, pairing each beginning with the first ending at or after it unless the next beginning…
      └─> ProgressiveUtilitiesService.byStart(first: DetectedCalendarEvent, second: DetectedCalendarEvent): number [projects/caelundas/caelundas-cli/src/modules/progressive/progressive-utilities.service.ts:37]
```

**85. `QuintupleAspectsComposerService.checkPatternExists`** — depth 4 · orphan-root

```text
🚀 QuintupleAspectsComposerService.checkPatternExists(edges: AspectBodies[]): boolean [projects/caelundas/caelundas-cli/src/modules/aspects/modules/quintuple-aspects/quintuple-aspects-composer.service.ts:358]
  └─> QuintupleAspectsComposerService.findPentagramPattern(bodies: Body[], edges: AspectBodies[]): Body[] | null [projects/caelundas/caelundas-cli/src/modules/aspects/modules/quintuple-aspects/quintuple-aspects-composer.service.ts:251]
     ↳ Checks whether 5 bodies form a pentagram: each connects to exactly two others by quintile aspects.
    └─> QuintupleAspectsComposerService.traversePentagramPath(connections: Map<Body, Set<Body>>, bodies: Body[]): Body[] | null [projects/caelundas/caelundas-cli/src/modules/aspects/modules/quintuple-aspects/quintuple-aspects-composer.service.ts:379]
       ↳ Traverses pentagram path.
      └─> QuintupleAspectsComposerService.find(…)(…): boolean [projects/caelundas/caelundas-cli/src/modules/aspects/modules/quintuple-aspects/quintuple-aspects-composer.service.ts:390]
```

**86. `SpecialtyAspectsEventService.isMatchingAspect`** — depth 4 · orphan-root

```text
🚀 SpecialtyAspectsEventService.isMatchingAspect(…): boolean [projects/caelundas/caelundas-cli/src/modules/aspects/modules/specialty-aspects/specialty-aspects-event.service.ts:98]
  └─> AspectsUtilitiesService.isAspect(…): boolean [projects/caelundas/caelundas-cli/src/modules/aspects/modules/utilities/aspects-utilities.service.ts:322]
     ↳ Returns `true` when the angular separation between two bodies falls within the configured orb for the given aspect.
    └─> MathService.getAngle(longitude1: Longitude, longitude2: Longitude): number [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/math/math.service.ts:57]
       ↳ Shortest angular distance between two longitudes, in [0, 180]; wraps around 0°/360°.
      └─> MathService.normalizeDegrees(degrees: number): number [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/math/math.service.ts:138]
         ↳ Normalizes an angle in degrees to [0, 360).
```

**87. `SpecialtyAspectsProgressiveService.pairProgressiveEvents`** — depth 4 · orphan-root

```text
🚀 SpecialtyAspectsProgressiveService.pairProgressiveEvents(…): [DetectedCalendarEvent, DetectedCalendarEvent][] [projects/caelundas/caelundas-cli/src/modules/aspects/modules/specialty-aspects/specialty-aspects-progressive.service.ts:45]
  └─> ProgressiveUtilitiesService.pairProgressiveEvents(…): [DetectedCalendarEvent, DetectedCalendarEvent][] [projects/caelundas/caelundas-cli/src/modules/progressive/progressive-utilities.service.ts:96]
     ↳ Pairs each beginning with the earliest unused ending no later than the next beginning; unpaired events are dropped and…
    └─> ProgressiveUtilitiesService.pairInStartOrder(…): [DetectedCalendarEvent, DetectedCalendarEvent][] [projects/caelundas/caelundas-cli/src/modules/progressive/progressive-utilities.service.ts:33]
       ↳ Walks both lists in start order, pairing each beginning with the first ending at or after it unless the next beginning…
      └─> ProgressiveUtilitiesService.byStart(first: DetectedCalendarEvent, second: DetectedCalendarEvent): number [projects/caelundas/caelundas-cli/src/modules/progressive/progressive-utilities.service.ts:37]
```

**88. `SpecialtyAspectsProgressiveService.processAspectGroup`** — depth ≥ 4 · orphan-root

```text
🚀 SpecialtyAspectsProgressiveService.processAspectGroup(…): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/aspects/modules/specialty-aspects/specialty-aspects-progressive.service.ts:103]
   ↳ Pairs forming and dissolving events for one grouped body-pair/aspect key.
  └─> ProgressiveAspectService.buildSimpleAspectFamilyProgressiveEvents(…): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/progressive/progressive-aspect.service.ts:134]
     ↳ Builds progressive events for one simple-aspect family, optionally constrained to one precomputed group key.
    └─> ProgressiveAspectService.buildProgressiveAspectEvents(…): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/progressive/progressive-aspect.service.ts:61]
       ↳ Build progressive duration events for an aspect tag by pairing Forming/Dissolving boundaries.
      └─> ProgressiveAspectService.filter(…)(event: DetectedCalendarEvent): boolean [projects/caelundas/caelundas-cli/src/modules/progressive/progressive-aspect.service.ts:83]
```

**89. `SpecialtyAspectsProgressiveService.pairProgressiveEvents`** — depth 4 · orphan-root

```text
🚀 SpecialtyAspectsProgressiveService.pairProgressiveEvents(…): [DetectedCalendarEvent, DetectedCalendarEvent][] [projects/caelundas/caelundas-cli/src/modules/aspects/modules/specialty-aspects/specialty-aspects-progressive.service.ts:115]
  └─> ProgressiveUtilitiesService.pairProgressiveEvents(…): [DetectedCalendarEvent, DetectedCalendarEvent][] [projects/caelundas/caelundas-cli/src/modules/progressive/progressive-utilities.service.ts:96]
     ↳ Pairs each beginning with the earliest unused ending no later than the next beginning; unpaired events are dropped and…
    └─> ProgressiveUtilitiesService.pairInStartOrder(…): [DetectedCalendarEvent, DetectedCalendarEvent][] [projects/caelundas/caelundas-cli/src/modules/progressive/progressive-utilities.service.ts:33]
       ↳ Walks both lists in start order, pairing each beginning with the first ending at or after it unless the next beginning…
      └─> ProgressiveUtilitiesService.byStart(first: DetectedCalendarEvent, second: DetectedCalendarEvent): number [projects/caelundas/caelundas-cli/src/modules/progressive/progressive-utilities.service.ts:37]
```

**90. `MinorAspectsComposerService.buildGroupKey`** — depth 4 · orphan-root

```text
🚀 MinorAspectsComposerService.buildGroupKey(event: DetectedCalendarEvent): string [projects/caelundas/caelundas-cli/src/modules/aspects/modules/minor-aspects/minor-aspects-composer.service.ts:99]
   ↳ Builds a stable grouping key from sorted bodies plus aspect name for pairing.
  └─> MinorAspectsComposerService.filter(…)(tag: string): boolean [projects/caelundas/caelundas-cli/src/modules/aspects/modules/minor-aspects/minor-aspects-composer.service.ts:101]
    └─> MinorAspectsComposerService.map(…)(…): string [projects/caelundas/caelundas-cli/src/modules/aspects/modules/minor-aspects/minor-aspects-composer.service.ts:103]
      └─> bodyDisplayName(body: string): string [projects/caelundas/caelundas-cli/src/modules/caelundas/caelundas.types.ts:153]
         ↳ Names a body as every summary, description, and tag does, via lodash start case; invert with {@link…
```

**91. `SpecialtyAspectsComposerService.getBodyLongitudesWindow`** — depth 4 · orphan-root

```text
🚀 SpecialtyAspectsComposerService.getBodyLongitudesWindow(…): { current: number; next: number; previous: number; } [projects/caelundas/caelundas-cli/src/modules/aspects/modules/specialty-aspects/specialty-aspects-composer.service.ts:140]
   ↳ Returns previous/current/next longitudes for one body at minute resolution.
  └─> EphemerisService.getLongitudesWindow(…): { current: number; next: number; previous: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:389]
     ↳ Ecliptic longitudes at the previous, current and next minute, in one call; throws when any timestamp is missing.
    └─> EphemerisService.getTimestamp(minute: Moment): string [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:99]
       ↳ The ephemeris key of a minute, remembered while a few hundred are in use.
      └─> EphemerisTimeService.toEphemerisTimestamp(minute: Moment): string [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/time/ephemeris-time.service.ts:69]
         ↳ The ISO 8601 UTC string an ephemeris is keyed by, the same as the moment's `toISOString()` but without the clone and…
```

**92. `SpecialtyAspectsComposerService.specialtyAspectGroupKey`** — depth 4 · orphan-root

```text
🚀 SpecialtyAspectsComposerService.specialtyAspectGroupKey(event: DetectedCalendarEvent): string [projects/caelundas/caelundas-cli/src/modules/aspects/modules/specialty-aspects/specialty-aspects-composer.service.ts:225]
   ↳ Builds a stable grouping key from sorted bodies plus specialty-aspect label.
  └─> SpecialtyAspectsComposerService.filter(…)(tag: string): boolean [projects/caelundas/caelundas-cli/src/modules/aspects/modules/specialty-aspects/specialty-aspects-composer.service.ts:227]
    └─> SpecialtyAspectsComposerService.map(…)(…): string [projects/caelundas/caelundas-cli/src/modules/aspects/modules/specialty-aspects/specialty-aspects-composer.service.ts:228]
      └─> bodyDisplayName(body: string): string [projects/caelundas/caelundas-cli/src/modules/caelundas/caelundas.types.ts:153]
         ↳ Names a body as every summary, description, and tag does, via lodash start case; invert with {@link…
```

**93. `EphemerisDownloadCommand.run`** — depth 3 · decorated-method

```text
🚀 EphemerisDownloadCommand.run(): Promise<void> [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-download/ephemeris-download.command.ts:42]
   ↳ Downloads the data files.
  └─> EphemerisDownloadService.download(): Promise<void> [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-download/ephemeris-download.service.ts:85]
     ↳ Downloads every data file that is not already present.
    └─> EphemerisDownloadService.resolveEphemerisDirectory(): string [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-download/ephemeris-download.service.ts:130]
       ↳ The absolute directory the data files live in, from the working directory.
```

**94. `map(…)`** — depth 3 · orphan-root

```text
🚀 map(…)(…): [string, readonly TagPath[]] [projects/caelundas/caelundas-cli/src/modules/tags/tag-map.constants.ts:231]
  └─> bodyPaths(body: Body): readonly TagPath[] [projects/caelundas/caelundas-cli/src/modules/tags/tag-map.functions.ts:18]
     ↳ The one node a body's raw tag stands for, under its class.
    └─> bodyDisplayName(body: string): string [projects/caelundas/caelundas-cli/src/modules/caelundas/caelundas.types.ts:153]
       ↳ Names a body as every summary, description, and tag does, via lodash start case; invert with {@link…
```

**95. `map(…)`** — depth 3 · orphan-root

```text
🚀 map(…)(…): [string, Readonly<Record<string, readonly TagPath[]>>] [projects/caelundas/caelundas-cli/src/modules/tags/tag-map.constants.ts:310]
  └─> map(…)(…): [string, readonly TagPath[]] [projects/caelundas/caelundas-cli/src/modules/tags/tag-map.constants.ts:320]
    └─> one(path: TagPath): readonly TagPath[] [projects/caelundas/caelundas-cli/src/modules/tags/tag-map.functions.ts:128]
       ↳ A raw tag that stands for exactly one node.
```

**96. `flatMap(…)`** — depth 3 · orphan-root

```text
🚀 flatMap(…)(…): [string, readonly TagPath[]][] [projects/caelundas/caelundas-cli/src/modules/tags/modules/tag-metadata/tag-metadata-parents.constants.ts:38]
  └─> flatMap(…)(this: undefined, node: TagPath): [] | [[string, readonly TagPath[]]] [projects/caelundas/caelundas-cli/src/modules/tags/modules/tag-metadata/tag-metadata-parents.constants.ts:46]
    └─> natureAndHarmonicPaths([nature, harmonic]: readonly [string, number]): readonly TagPath[] [projects/caelundas/caelundas-cli/src/modules/tags/tag-map.functions.ts:117]
       ↳ The nodes an aspect's nature and harmonic stand for; both sit under Aspect.
```

**97. `flatMap(…)`** — depth 3 · orphan-root

```text
🚀 flatMap(…)(…): [string, readonly TagPath[]][] [projects/caelundas/caelundas-cli/src/modules/tags/modules/tag-metadata/tag-metadata-parents.constants.ts:69]
  └─> map(…)(…): [string, readonly TagPath[]] [projects/caelundas/caelundas-cli/src/modules/tags/modules/tag-metadata/tag-metadata-parents.constants.ts:70]
    └─> natureAndHarmonicPaths([nature, harmonic]: readonly [string, number]): readonly TagPath[] [projects/caelundas/caelundas-cli/src/modules/tags/tag-map.functions.ts:117]
       ↳ The nodes an aspect's nature and harmonic stand for; both sit under Aspect.
```

**98. `flatMap(…)`** — depth 3 · orphan-root

```text
🚀 flatMap(…)(…): [string, readonly TagPath[]][] [projects/caelundas/caelundas-cli/src/modules/tags/modules/tag-metadata/tag-metadata-parents.constants.ts:76]
  └─> bodyPaths(body: Body): readonly TagPath[] [projects/caelundas/caelundas-cli/src/modules/tags/tag-map.functions.ts:18]
     ↳ The one node a body's raw tag stands for, under its class.
    └─> bodyDisplayName(body: string): string [projects/caelundas/caelundas-cli/src/modules/caelundas/caelundas.types.ts:153]
       ↳ Names a body as every summary, description, and tag does, via lodash start case; invert with {@link…
```

**99. `DailyCyclesService.buildLunarNadirEvent`** — depth ≥ 3 · orphan-root

```text
🚀 DailyCyclesService.buildLunarNadirEvent(date: Moment): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles.service.ts:81]
   ↳ Creates a lunar nadir calendar event.
  └─> DailyCyclesBuilderService.buildLunarNadirEvent(date: Moment): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles-builder.service.ts:79]
     ↳ Creates the lunar nadir event at the Moon's lowest point below the horizon (anti-culmination).
    └─> CalendarService.buildInstantEvent(args: BuildInstantEventArguments): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/calendar/calendar.service.ts:30]
       ↳ Builds a one-minute-point event where start and end are the same timestamp.
```

**100. `DailyCyclesService.buildLunarZenithEvent`** — depth ≥ 3 · orphan-root

```text
🚀 DailyCyclesService.buildLunarZenithEvent(date: Moment): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles.service.ts:88]
   ↳ Creates a lunar zenith (culmination) calendar event.
  └─> DailyCyclesBuilderService.buildLunarZenithEvent(date: Moment): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles-builder.service.ts:97]
     ↳ Creates the lunar zenith event, the Moon's highest point above the horizon (meridian transit).
    └─> CalendarService.buildInstantEvent(args: BuildInstantEventArguments): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/calendar/calendar.service.ts:30]
       ↳ Builds a one-minute-point event where start and end are the same timestamp.
```

**101. `DailyCyclesService.buildMoonriseEvent`** — depth ≥ 3 · orphan-root

```text
🚀 DailyCyclesService.buildMoonriseEvent(date: Moment): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles.service.ts:95]
   ↳ Creates a moonrise calendar event.
  └─> DailyCyclesBuilderService.buildMoonriseEvent(date: Moment): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles-builder.service.ts:115]
     ↳ Creates the moonrise event, when the Moon's upper limb appears above the horizon, allowing for its ~16 arcminute radius.
    └─> CalendarService.buildInstantEvent(args: BuildInstantEventArguments): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/calendar/calendar.service.ts:30]
       ↳ Builds a one-minute-point event where start and end are the same timestamp.
```

**102. `DailyCyclesService.buildMoonsetEvent`** — depth ≥ 3 · orphan-root

```text
🚀 DailyCyclesService.buildMoonsetEvent(date: Moment): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles.service.ts:102]
   ↳ Creates a moonset calendar event.
  └─> DailyCyclesBuilderService.buildMoonsetEvent(date: Moment): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles-builder.service.ts:133]
     ↳ Creates the moonset event, when the Moon's upper limb dips below the horizon, allowing for its radius.
    └─> CalendarService.buildInstantEvent(args: BuildInstantEventArguments): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/calendar/calendar.service.ts:30]
       ↳ Builds a one-minute-point event where start and end are the same timestamp.
```

**103. `DailyCyclesService.buildSolarNadirEvent`** — depth ≥ 3 · orphan-root

```text
🚀 DailyCyclesService.buildSolarNadirEvent(date: Moment): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles.service.ts:109]
   ↳ Creates a formatted calendar event for solar nadir (solar midnight).
  └─> DailyCyclesBuilderService.buildSolarNadirEvent(date: Moment): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles-builder.service.ts:151]
     ↳ Creates the solar nadir event: solar midnight, the Sun's lowest point below the horizon.
    └─> CalendarService.buildInstantEvent(args: BuildInstantEventArguments): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/calendar/calendar.service.ts:30]
       ↳ Builds a one-minute-point event where start and end are the same timestamp.
```

**104. `DailyCyclesService.buildSolarZenithEvent`** — depth ≥ 3 · orphan-root

```text
🚀 DailyCyclesService.buildSolarZenithEvent(date: Moment): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles.service.ts:116]
   ↳ Creates a formatted calendar event for solar zenith (solar noon).
  └─> DailyCyclesBuilderService.buildSolarZenithEvent(date: Moment): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles-builder.service.ts:169]
     ↳ Creates the solar zenith event: solar noon, the Sun's highest point in the sky.
    └─> CalendarService.buildInstantEvent(args: BuildInstantEventArguments): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/calendar/calendar.service.ts:30]
       ↳ Builds a one-minute-point event where start and end are the same timestamp.
```

**105. `DailyCyclesService.buildSunriseEvent`** — depth ≥ 3 · orphan-root

```text
🚀 DailyCyclesService.buildSunriseEvent(date: Moment): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles.service.ts:123]
   ↳ Creates a formatted calendar event for sunrise.
  └─> DailyCyclesBuilderService.buildSunriseEvent(date: Moment): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles-builder.service.ts:187]
     ↳ Creates the sunrise event, when the Sun's center crosses the geometric horizon upward (no refraction).
    └─> CalendarService.buildInstantEvent(args: BuildInstantEventArguments): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/calendar/calendar.service.ts:30]
       ↳ Builds a one-minute-point event where start and end are the same timestamp.
```

**106. `DailyCyclesService.buildSunsetEvent`** — depth ≥ 3 · orphan-root

```text
🚀 DailyCyclesService.buildSunsetEvent(date: Moment): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles.service.ts:130]
   ↳ Creates a formatted calendar event for sunset.
  └─> DailyCyclesBuilderService.buildSunsetEvent(date: Moment): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles-builder.service.ts:205]
     ↳ Creates the sunset event, when the Sun's center crosses the geometric horizon downward (no refraction).
    └─> CalendarService.buildInstantEvent(args: BuildInstantEventArguments): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/calendar/calendar.service.ts:30]
       ↳ Builds a one-minute-point event where start and end are the same timestamp.
```

**107. `EclipsesService.buildLunarEclipseEvent`** — depth 3 · orphan-root

```text
🚀 EclipsesService.buildLunarEclipseEvent(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/eclipses.service.ts:48]
   ↳ Creates a lunar eclipse calendar event.
  └─> EclipseEventService.buildLunarEclipseEvent(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/eclipse-event.service.ts:149]
     ↳ Creates a lunar eclipse calendar event.
    └─> EclipseEventService.buildEclipseEvent(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/eclipse-event.service.ts:57]
       ↳ Builds one eclipse contact event, titled with its type, body and phase, for example "🌐🌙🐉▶️ Total Lunar Eclipse…
```

**108. `EclipsesService.buildSolarEclipseEvent`** — depth 3 · orphan-root

```text
🚀 EclipsesService.buildSolarEclipseEvent(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/eclipses.service.ts:60]
   ↳ Creates a solar eclipse calendar event.
  └─> EclipseEventService.buildSolarEclipseEvent(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/eclipse-event.service.ts:161]
     ↳ Creates a solar eclipse calendar event.
    └─> EclipseEventService.buildEclipseEvent(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/eclipse-event.service.ts:57]
       ↳ Builds one eclipse contact event, titled with its type, body and phase, for example "🌐🌙🐉▶️ Total Lunar Eclipse…
```

**109. `TwilightsService.buildAstronomicalDawnEvent`** — depth 3 · orphan-root

```text
🚀 TwilightsService.buildAstronomicalDawnEvent(date: Moment): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/twilights.service.ts:61]
   ↳ Creates an astronomical dawn calendar event. Marks when the sky begins to lighten (Sun at -18° elevation).
  └─> TwilightsBuilderService.buildAstronomicalDawnEvent(date: Moment): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/twilights-builder.service.ts:58]
     ↳ Builds the instant when Sun crosses -18 degrees upward.
    └─> TwilightsBuilderService.buildTransitionEvent(date: Moment, description: string, emoji: string): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/twilights-builder.service.ts:32]
       ↳ Creates a timestamped twilight transition event and logs the detected boundary.
```

**110. `TwilightsService.buildAstronomicalDuskEvent`** — depth 3 · orphan-root

```text
🚀 TwilightsService.buildAstronomicalDuskEvent(date: Moment): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/twilights.service.ts:71]
   ↳ Creates an astronomical dusk calendar event.
  └─> TwilightsBuilderService.buildAstronomicalDuskEvent(date: Moment): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/twilights-builder.service.ts:65]
     ↳ Builds the instant when Sun crosses -18 degrees downward.
    └─> TwilightsBuilderService.buildTransitionEvent(date: Moment, description: string, emoji: string): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/twilights-builder.service.ts:32]
       ↳ Creates a timestamped twilight transition event and logs the detected boundary.
```

**111. `TwilightsService.buildCivilDawnEvent`** — depth 3 · orphan-root

```text
🚀 TwilightsService.buildCivilDawnEvent(date: Moment): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/twilights.service.ts:81]
   ↳ Creates a civil dawn calendar event.
  └─> TwilightsBuilderService.buildCivilDawnEvent(date: Moment): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/twilights-builder.service.ts:72]
     ↳ Builds the instant when Sun crosses -6 degrees upward.
    └─> TwilightsBuilderService.buildTransitionEvent(date: Moment, description: string, emoji: string): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/twilights-builder.service.ts:32]
       ↳ Creates a timestamped twilight transition event and logs the detected boundary.
```

**112. `TwilightsService.buildCivilDuskEvent`** — depth 3 · orphan-root

```text
🚀 TwilightsService.buildCivilDuskEvent(date: Moment): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/twilights.service.ts:91]
   ↳ Creates a civil dusk calendar event.
  └─> TwilightsBuilderService.buildCivilDuskEvent(date: Moment): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/twilights-builder.service.ts:79]
     ↳ Builds the instant when Sun crosses -6 degrees downward.
    └─> TwilightsBuilderService.buildTransitionEvent(date: Moment, description: string, emoji: string): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/twilights-builder.service.ts:32]
       ↳ Creates a timestamped twilight transition event and logs the detected boundary.
```

**113. `TwilightsService.buildNauticalDawnEvent`** — depth 3 · orphan-root

```text
🚀 TwilightsService.buildNauticalDawnEvent(date: Moment): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/twilights.service.ts:101]
   ↳ Creates a nautical dawn calendar event. Marks when the horizon becomes visible at sea (Sun at −12° elevation).
  └─> TwilightsBuilderService.buildNauticalDawnEvent(date: Moment): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/twilights-builder.service.ts:86]
     ↳ Builds the instant when Sun crosses -12 degrees upward.
    └─> TwilightsBuilderService.buildTransitionEvent(date: Moment, description: string, emoji: string): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/twilights-builder.service.ts:32]
       ↳ Creates a timestamped twilight transition event and logs the detected boundary.
```

**114. `TwilightsService.buildNauticalDuskEvent`** — depth 3 · orphan-root

```text
🚀 TwilightsService.buildNauticalDuskEvent(date: Moment): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/twilights.service.ts:111]
   ↳ Creates a nautical dusk calendar event. Marks when the sea horizon becomes indistinguishable (Sun at −12° elevation).
  └─> TwilightsBuilderService.buildNauticalDuskEvent(date: Moment): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/twilights-builder.service.ts:93]
     ↳ Builds the instant when Sun crosses -12 degrees downward.
    └─> TwilightsBuilderService.buildTransitionEvent(date: Moment, description: string, emoji: string): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/twilights-builder.service.ts:32]
       ↳ Creates a timestamped twilight transition event and logs the detected boundary.
```

**115. `map(…)`** — depth 2 · orphan-root

```text
🚀 map(…)(…): [string, "lunar apogee" | "lunar perigee" | "north lunar node" | "south lunar node" | "ceres" | "chiron" | "juno" | "lilith" | "pallas" | "vesta" | "jupiter" | "mars" | "mercury" | ... 6 more ... | "venus"] [projects/caelundas/caelundas-cli/src/modules/caelundas/caelundas.types.ts:295]
  └─> bodyDisplayName(body: string): string [projects/caelundas/caelundas-cli/src/modules/caelundas/caelundas.types.ts:153]
     ↳ Names a body as every summary, description, and tag does, via lodash start case; invert with {@link…
```

**116. `EphemerisService.constructor`** — depth 2 · orphan-root

```text
🚀 EphemerisService.constructor(…): EphemerisService [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:42]
  └─> initializeSwissEphemeris(directory: string): void [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.constants.ts:128]
     ↳ Points the Swiss Ephemeris at its data files at startup.
```

**117. `MajorAspectsService.constructor`** — depth 2 · orphan-root

```text
🚀 MajorAspectsService.constructor(…): MajorAspectsService [projects/caelundas/caelundas-cli/src/modules/aspects/modules/major-aspects/major-aspects.service.ts:37]
  └─> AspectsUtilitiesService.getIsAspect(aspectsToDetect: Aspect[]): (args: LongitudesWindow) => AspectPhase | null [projects/caelundas/caelundas-cli/src/modules/aspects/modules/utilities/aspects-utilities.service.ts:303]
     ↳ Returns a phase detector for the aspects, reading three minutes; conjunctions and oppositions are perfective on a…
```

**118. `flatMap(…)`** — depth 2 · orphan-root

```text
🚀 flatMap(…)(…): { decan: "1" | "2" | "3"; sign: "aquarius" | "aries" | "cancer" | "capricorn" | "gemini" | "leo" | "libra" | "pisces" | "sagittarius" | "scorpio" | "taurus" | "virgo"; }[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/ingresses/ingresses.constants.ts:52]
  └─> map(…)(…): { decan: "1" | "2" | "3"; sign: "aquarius" | "aries" | "cancer" | "capricorn" | "gemini" | "leo" | "libra" | "pisces" | "sagittarius" | "scorpio" | "taurus" | "virgo"; } [projects/caelundas/caelundas-cli/src/modules/perfective/modules/ingresses/ingresses.constants.ts:53]
```

**119. `flatMap(…)`** — depth 2 · orphan-root

```text
🚀 flatMap(…)(…): { half: "1" | "2"; sign: "aquarius" | "aries" | "cancer" | "capricorn" | "gemini" | "leo" | "libra" | "pisces" | "sagittarius" | "scorpio" | "taurus" | "virgo"; }[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/ingresses/ingresses.constants.ts:57]
  └─> map(…)(…): { half: "1" | "2"; sign: "aquarius" | "aries" | "cancer" | "capricorn" | "gemini" | "leo" | "libra" | "pisces" | "sagittarius" | "scorpio" | "taurus" | "virgo"; } [projects/caelundas/caelundas-cli/src/modules/perfective/modules/ingresses/ingresses.constants.ts:58]
```

**120. `mapNone`** — depth 2 · orphan-root

```text
🚀 mapNone(names: readonly string[]): TagMap [projects/caelundas/caelundas-cli/src/modules/tags/tag-map.functions.ts:62]
   ↳ A map from each name to no node at all, as it classifies nothing.
  └─> map(…)(name: string): [string, readonly TagPath[]] [projects/caelundas/caelundas-cli/src/modules/tags/tag-map.functions.ts:64]
```

**121. `mapPlanetaryPhases`** — depth 2 · orphan-root

```text
🚀 mapPlanetaryPhases(…): Readonly<Record<string, readonly TagPath[]>> [projects/caelundas/caelundas-cli/src/modules/tags/tag-map.functions.ts:71]
   ↳ Raw tags of one planet's phase events, keyed by the marker tag such as `Venusian`; each stage sits under its planet, so…
  └─> map(…)(phase: string): [string, readonly TagPath[]] [projects/caelundas/caelundas-cli/src/modules/tags/tag-map.functions.ts:84]
```

**122. `map(…)`** — depth 2 · orphan-root

```text
🚀 map(…)(…): string [projects/caelundas/caelundas-cli/src/modules/tags/tag-map.constants.ts:53]
  └─> bodyDisplayName(body: string): string [projects/caelundas/caelundas-cli/src/modules/caelundas/caelundas.types.ts:153]
     ↳ Names a body as every summary, description, and tag does, via lodash start case; invert with {@link…
```

**123. `map(…)`** — depth 2 · orphan-root

```text
🚀 map(…)(…): [string, readonly TagPath[]] [projects/caelundas/caelundas-cli/src/modules/tags/tag-map.constants.ts:135]
  └─> natureAndHarmonicPaths([nature, harmonic]: readonly [string, number]): readonly TagPath[] [projects/caelundas/caelundas-cli/src/modules/tags/tag-map.functions.ts:117]
     ↳ The nodes an aspect's nature and harmonic stand for; both sit under Aspect.
```

**124. `map(…)`** — depth 2 · orphan-root

```text
🚀 map(…)(…): [string, readonly TagPath[]] [projects/caelundas/caelundas-cli/src/modules/tags/tag-map.constants.ts:166]
  └─> natureAndHarmonicPaths([nature, harmonic]: readonly [string, number]): readonly TagPath[] [projects/caelundas/caelundas-cli/src/modules/tags/tag-map.functions.ts:117]
     ↳ The nodes an aspect's nature and harmonic stand for; both sit under Aspect.
```

**125. `map(…)`** — depth 2 · orphan-root

```text
🚀 map(…)(…): [string, readonly TagPath[]] [projects/caelundas/caelundas-cli/src/modules/tags/tag-map.constants.ts:237]
  └─> signPaths(sign: Sign): readonly TagPath[] [projects/caelundas/caelundas-cli/src/modules/tags/tag-map.functions.ts:136]
     ↳ The nodes a sign stands for: the sign itself, and beside it, in the Sign root, the element, modality and polarity it…
```

**126. `map(…)`** — depth 2 · orphan-root

```text
🚀 map(…)([rawTag, name]: [string, string]): [string, readonly TagPath[]] [projects/caelundas/caelundas-cli/src/modules/tags/tag-map.constants.ts:250]
  └─> one(path: TagPath): readonly TagPath[] [projects/caelundas/caelundas-cli/src/modules/tags/tag-map.functions.ts:128]
     ↳ A raw tag that stands for exactly one node.
```

**127. `map(…)`** — depth 2 · orphan-root

```text
🚀 map(…)(…): [string, readonly TagPath[]] [projects/caelundas/caelundas-cli/src/modules/tags/modules/tag-metadata/tag-metadata-parents.constants.ts:64]
  └─> signPaths(sign: Sign): readonly TagPath[] [projects/caelundas/caelundas-cli/src/modules/tags/tag-map.functions.ts:136]
     ↳ The nodes a sign stands for: the sign itself, and beside it, in the Sign root, the element, modality and polarity it…
```

**128. `flatMap(…)`** — depth 2 · orphan-root

```text
🚀 flatMap(…)(…): (readonly [`Aspect / Simple / ${string} / ${string}`, string])[] [projects/caelundas/caelundas-cli/src/modules/tags/modules/tag-metadata/tag-metadata-notes.constants.ts:268]
  └─> map(…)(kind: string): readonly [`Aspect / Simple / ${string} / ${string}`, string] [projects/caelundas/caelundas-cli/src/modules/tags/modules/tag-metadata/tag-metadata-notes.constants.ts:270]
```

**129. `flatMap(…)`** — depth 2 · orphan-root

```text
🚀 flatMap(…)(…): (readonly [`Aspect / Compound / ${string} / ${string}`, string])[] [projects/caelundas/caelundas-cli/src/modules/tags/modules/tag-metadata/tag-metadata-notes.constants.ts:275]
  └─> map(…)(kind: string): readonly [`Aspect / Compound / ${string} / ${string}`, string] [projects/caelundas/caelundas-cli/src/modules/tags/modules/tag-metadata/tag-metadata-notes.constants.ts:277]
```

**130. `flatMap(…)`** — depth 2 · orphan-root

```text
🚀 flatMap(…)(…): [readonly [`Aspect / Compound / Focal Body / ${string} Focal`, `The pattern points at ${string}.`], ...(readonly [`Body / ${string} / ${string}`, string])[]] [projects/caelundas/caelundas-cli/src/modules/tags/modules/tag-metadata/tag-metadata-notes.constants.ts:321]
  └─> map(…)(bodyClass: string): readonly [`Body / ${string} / ${string}`, string] [projects/caelundas/caelundas-cli/src/modules/tags/modules/tag-metadata/tag-metadata-notes.constants.ts:333]
```

**131. `flatMap(…)`** — depth 2 · orphan-root

```text
🚀 flatMap(…)(…): (readonly [`Planetary / Synodic Stage / ${string} / ${string}`, string])[] [projects/caelundas/caelundas-cli/src/modules/tags/modules/tag-metadata/tag-metadata-notes.constants.ts:337]
  └─> map(…)(…): readonly [`Planetary / Synodic Stage / ${string} / ${string}`, string] [projects/caelundas/caelundas-cli/src/modules/tags/modules/tag-metadata/tag-metadata-notes.constants.ts:339]
```

**132. `flatMap(…)`** — depth 2 · orphan-root

```text
🚀 flatMap(…)(…): (readonly [`Planetary / Synodic / ${string} / ${string}`, string])[] [projects/caelundas/caelundas-cli/src/modules/tags/modules/tag-metadata/tag-metadata-notes.constants.ts:345]
  └─> map(…)(…): readonly [`Planetary / Synodic / ${string} / ${string}`, string] [projects/caelundas/caelundas-cli/src/modules/tags/modules/tag-metadata/tag-metadata-notes.constants.ts:347]
```

**133. `IngressesService.getSign`** — depth 2 · orphan-root

```text
🚀 IngressesService.getSign(longitude: number): Sign [projects/caelundas/caelundas-cli/src/modules/perfective/modules/ingresses/ingresses.service.ts:75]
   ↳ Determines which zodiac sign corresponds to an ecliptic longitude.
  └─> IngressesService.find(…)(…): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/ingresses/ingresses.service.ts:78]
```

**134. `TwilightsComposerService.builder`** — depth 2 · orphan-root

```text
🚀 TwilightsComposerService.builder(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/twilights-composer.service.ts:40]
  └─> TwilightsBuilderService.getAstronomicalTwilightMorningDurationEvent(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/twilights-builder.service.ts:119]
     ↳ Builds morning astronomical-twilight interval from transition boundaries.
```

**135. `TwilightsComposerService.builder`** — depth 2 · orphan-root

```text
🚀 TwilightsComposerService.builder(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/twilights-composer.service.ts:50]
  └─> TwilightsBuilderService.getNauticalTwilightMorningDurationEvent(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/twilights-builder.service.ts:170]
     ↳ Builds morning nautical-twilight interval from transition boundaries.
```

**136. `TwilightsComposerService.builder`** — depth 2 · orphan-root

```text
🚀 TwilightsComposerService.builder(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/twilights-composer.service.ts:80]
  └─> TwilightsBuilderService.getDaylightDurationEvent(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/twilights-builder.service.ts:138]
     ↳ Builds daylight interval between civil dawn and civil dusk boundaries.
```

**137. `TwilightsComposerService.builder`** — depth 2 · orphan-root

```text
🚀 TwilightsComposerService.builder(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/twilights-composer.service.ts:90]
  └─> TwilightsBuilderService.getNauticalTwilightEveningDurationEvent(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/twilights-builder.service.ts:154]
     ↳ Builds evening nautical-twilight interval from transition boundaries.
```

**138. `TwilightsComposerService.builder`** — depth 2 · orphan-root

```text
🚀 TwilightsComposerService.builder(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/twilights-composer.service.ts:100]
  └─> TwilightsBuilderService.getAstronomicalTwilightEveningDurationEvent(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/twilights-builder.service.ts:100]
     ↳ Builds evening astronomical-twilight interval from transition boundaries.
```

**139. `TwilightsService.builder`** — depth 2 · orphan-root

```text
🚀 TwilightsService.builder(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/twilights.service.ts:171]
  └─> TwilightsBuilderService.getNightDurationEvent(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/twilights-builder.service.ts:186]
     ↳ Builds night interval spanning from astronomical dusk to next astronomical dawn.
```

**140. `MinorAspectsService.constructor`** — depth 2 · orphan-root

```text
🚀 MinorAspectsService.constructor(…): MinorAspectsService [projects/caelundas/caelundas-cli/src/modules/aspects/modules/minor-aspects/minor-aspects.service.ts:41]
  └─> AspectsUtilitiesService.getIsAspect(aspectsToDetect: Aspect[]): (args: LongitudesWindow) => AspectPhase | null [projects/caelundas/caelundas-cli/src/modules/aspects/modules/utilities/aspects-utilities.service.ts:303]
     ↳ Returns a phase detector for the aspects, reading three minutes; conjunctions and oppositions are perfective on a…
```

**141. `QuadrupleAspectsService.getOtherBody`** — depth 2 · orphan-root

```text
🚀 QuadrupleAspectsService.getOtherBody(edge: AspectBodies, body: Body): Body | null [projects/caelundas/caelundas-cli/src/modules/aspects/modules/quadruple-aspects/quadruple-aspects.service.ts:84]
   ↳ Returns the other body in an aspect edge relative to the given body.
  └─> QuadrupleAspectsBaseService.getOtherBody(edge: AspectBodies, body: Body): Body | null [projects/caelundas/caelundas-cli/src/modules/aspects/modules/quadruple-aspects/quadruple-aspects-base.service.ts:266]
     ↳ Returns the other body in an aspect edge relative to the given body.
```

**142. `SpecialtyAspectsService.constructor`** — depth 2 · orphan-root

```text
🚀 SpecialtyAspectsService.constructor(…): SpecialtyAspectsService [projects/caelundas/caelundas-cli/src/modules/aspects/modules/specialty-aspects/specialty-aspects.service.ts:41]
  └─> AspectsUtilitiesService.getIsAspect(aspectsToDetect: Aspect[]): (args: LongitudesWindow) => AspectPhase | null [projects/caelundas/caelundas-cli/src/modules/aspects/modules/utilities/aspects-utilities.service.ts:303]
     ↳ Returns a phase detector for the aspects, reading three minutes; conjunctions and oppositions are perfective on a…
```

**143. `TripleAspectsService.findBodiesWithAspectTo`** — depth 2 · orphan-root

```text
🚀 TripleAspectsService.findBodiesWithAspectTo(body: Body, aspectType: Aspect, edges: AspectBodies[]): Body[] [projects/caelundas/caelundas-cli/src/modules/aspects/modules/triple-aspects/triple-aspects.service.ts:36]
   ↳ Backward-compatible static utility retained for existing unit tests.
  └─> TripleAspectsService.map(…)(…): "lunar apogee" | "lunar perigee" | "north lunar node" | "south lunar node" | "ceres" | "chiron" | "juno" | "lilith" | "pallas" | "vesta" | "jupiter" | "mars" | "mercury" | "moon" | ... 5 more ... | "venus" [projects/caelundas/caelundas-cli/src/modules/aspects/modules/triple-aspects/triple-aspects.service.ts:47]
```

**144. `TripleAspectsService.groupAspectsByType`** — depth ≥ 2 · orphan-root

```text
🚀 TripleAspectsService.groupAspectsByType<T extends AspectBodies>(edges: T[]): Map<Aspect, T[]> [projects/caelundas/caelundas-cli/src/modules/aspects/modules/triple-aspects/triple-aspects.service.ts:55]
   ↳ Backward-compatible static utility retained for existing unit tests.
  └─> TripleAspectsService.groupByToMap(…)(…): "biquintile" | "decile" | "novile" | "quintile" | "septile" | "tredecile" | "undecile" | "quincunx" | "semisextile" | "semisquare" | "sesquiquadrate" | "conjunct" | "opposite" | "sextile" | "square" | "trine" [projects/caelundas/caelundas-cli/src/modules/aspects/modules/triple-aspects/triple-aspects.service.ts:58]
```

**145. `TripleAspectsService.haveAspect`** — depth 2 · orphan-root

```text
🚀 TripleAspectsService.haveAspect(…): boolean [projects/caelundas/caelundas-cli/src/modules/aspects/modules/triple-aspects/triple-aspects.service.ts:64]
   ↳ Backward-compatible static utility retained for existing unit tests.
  └─> TripleAspectsService.some(…)(edge: AspectBodies): boolean [projects/caelundas/caelundas-cli/src/modules/aspects/modules/triple-aspects/triple-aspects.service.ts:72]
```

**146. `PhasesEdgesService.isBoundary`** — depth 2 · orphan-root

```text
🚀 PhasesEdgesService.isBoundary(event: DetectedCalendarEvent): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/phases-edges.service.ts:252]
  └─> PhasesEdgesService.some(…)(tag: string): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/phases-edges.service.ts:253]
```

**147. `MinorAspectsComposerService.assembleMinorAspectEvent`** — depth 2 · orphan-root

```text
🚀 MinorAspectsComposerService.assembleMinorAspectEvent(args: AssembleMinorAspectEventArguments): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/aspects/modules/minor-aspects/minor-aspects-composer.service.ts:60]
   ↳ Assembles minor aspect event.
  └─> bodyDisplayName(body: string): string [projects/caelundas/caelundas-cli/src/modules/caelundas/caelundas.types.ts:153]
     ↳ Names a body as every summary, description, and tag does, via lodash start case; invert with {@link…
```

</details>

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `TwilightsDetectorService.buildTwilightTransitionEvents` | 12 | `TwilightsDetectorService.isAstronomicalDawn`, `TwilightsBuilderService.buildAstronomicalDawnEvent`, `TwilightsDetectorService.isNauticalDawn`, `TwilightsBuilderService.buildNauticalDawnEvent`, `TwilightsDetectorService.isCivilDawn`, `TwilightsBuilderService.buildCivilDawnEvent`, `TwilightsDetectorService.isCivilDusk`, `TwilightsBuilderService.buildCivilDuskEvent`, `TwilightsDetectorService.isNauticalDusk`, `TwilightsBuilderService.buildNauticalDuskEvent`, `TwilightsDetectorService.isAstronomicalDusk`, `TwilightsBuilderService.buildAstronomicalDuskEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/twilights-detector.service.ts:41` |
| `DailyCyclesService.getDailyLunarCycleEvents` | 10 | `DailyCyclesBuilderService.getElevationWindow`, `DailyCyclesBuilderService.getHorizonClearanceWindow`, `DailyCyclesBuilderService.isRise`, `DailyCyclesBuilderService.buildMoonriseEvent`, `MathService.isMaximum`, `DailyCyclesBuilderService.buildLunarZenithEvent`, `DailyCyclesBuilderService.isSet`, `DailyCyclesBuilderService.buildMoonsetEvent`, `MathService.isMinimum`, `DailyCyclesBuilderService.buildLunarNadirEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles.service.ts:202` |
| `DailyCyclesService.getDailySolarCycleEvents` | 10 | `DailyCyclesBuilderService.getElevationWindow`, `DailyCyclesBuilderService.getHorizonClearanceWindow`, `DailyCyclesBuilderService.isRise`, `DailyCyclesBuilderService.buildSunriseEvent`, `MathService.isMaximum`, `DailyCyclesBuilderService.buildSolarZenithEvent`, `DailyCyclesBuilderService.isSet`, `DailyCyclesBuilderService.buildSunsetEvent`, `MathService.isMinimum`, `DailyCyclesBuilderService.buildSolarNadirEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles.service.ts:247` |

<details>
<summary>840 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `EphemerisService.getCoordinateEphemerisByBody` | 9 | `EphemerisConstantsService.isNode`, `EphemerisService.getConstantsService`, `EphemerisCoordinateService.computeNodeBodyMinutes`, `EphemerisService.getCoordinateService`, `EphemerisTimeService.generateMinutes`, `EphemerisService.getTimeService`, `EphemerisTimeService.dateToJulianDays`, `EphemerisCoordinateService.computeBodyCoordinate`, `typedFromEntries` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:212` |
| `TagPathsService.classifyEvent` | 9 | `TagPathsService.flatMap(…)`, `TagPathsService.tagPathKey`, `TagPathsService.pruneAncestorPaths`, `TagPathsService.filter(…)`, `TagPathsService.flatMap(…)`, `TagPathsService.ingressPaths`, `TagPathsService.eclipsePaths`, `TagPathsService.durationPaths`, `TagPathsService.isInstant` | `projects/caelundas/caelundas-cli/src/modules/tags/modules/tag-paths/tag-paths.service.ts:155` |
| `EclipseTopocentricService.getTopocentricEvents` | 9 | `EclipseTopocentricService.isInProgressGeocentrically(…)`, `EclipseTopocentricService.isInProgressGeocentrically`, `EclipseTopocentricService.isInProgressGeocentrically(…)`, `EclipseGeometryService.getAllTopocentricSamples`, `EclipseTopocentricService.getSolarTopocentricPhases`, `EclipseTopocentricService.continueSolarOccurrence`, `EclipseTopocentricService.getLunarTopocentricPhases`, `EclipseTopocentricService.map(…)`, `EclipseTopocentricService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/geometry/eclipse-topocentric.service.ts:342` |
| `FactsService.refresh` | 8 | `FactsService.groupIds`, `FactsService.addDayFilters`, `FactsService.addTagFilters`, `FactsService.deleteUnwantedFilters`, `FactsService.deleteUnusedFacts`, `FactsService.readStoredMeasures`, `FactsService.upsertFacts`, `FactsService.deleteGoneFacts` | `projects/caelundas/caelundas-cli/src/modules/facts/facts.service.ts:269` |
| `AnnualSolarCycleEventsService.getAutumnEvents` | 8 | `AnnualSolarCycleEventsService.isAutumnalEquinox`, `AnnualSolarCycleEventsService.buildAutumnalEquinoxEvent`, `AnnualSolarCycleEventsService.isNinthHexadecan`, `AnnualSolarCycleEventsService.buildNinthHexadecanEvent`, `AnnualSolarCycleEventsService.isSamhain`, `AnnualSolarCycleEventsService.buildSamhainEvent`, `AnnualSolarCycleEventsService.isEleventhHexadecan`, `AnnualSolarCycleEventsService.buildEleventhHexadecanEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/annual-solar-cycle/annual-solar-cycle-events.service.ts:60` |
| `AnnualSolarCycleEventsService.getSpringEvents` | 8 | `AnnualSolarCycleEventsService.isVernalEquinox`, `AnnualSolarCycleEventsService.buildVernalEquinoxEvent`, `AnnualSolarCycleEventsService.isFirstHexadecan`, `AnnualSolarCycleEventsService.buildFirstHexadecanEvent`, `AnnualSolarCycleEventsService.isBeltane`, `AnnualSolarCycleEventsService.buildBeltaneEvent`, `AnnualSolarCycleEventsService.isThirdHexadecan`, `AnnualSolarCycleEventsService.buildThirdHexadecanEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/annual-solar-cycle/annual-solar-cycle-events.service.ts:81` |
| `AnnualSolarCycleEventsService.getSummerEvents` | 8 | `AnnualSolarCycleEventsService.isSummerSolstice`, `AnnualSolarCycleEventsService.buildSummerSolsticeEvent`, `AnnualSolarCycleEventsService.isFifthHexadecan`, `AnnualSolarCycleEventsService.buildFifthHexadecanEvent`, `AnnualSolarCycleEventsService.isLammas`, `AnnualSolarCycleEventsService.buildLammasEvent`, `AnnualSolarCycleEventsService.isSeventhHexadecan`, `AnnualSolarCycleEventsService.buildSeventhHexadecanEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/annual-solar-cycle/annual-solar-cycle-events.service.ts:102` |
| `AnnualSolarCycleEventsService.getWinterEvents` | 8 | `AnnualSolarCycleEventsService.isWinterSolstice`, `AnnualSolarCycleEventsService.buildWinterSolsticeEvent`, `AnnualSolarCycleEventsService.isThirteenthHexadecan`, `AnnualSolarCycleEventsService.buildThirteenthHexadecanEvent`, `AnnualSolarCycleEventsService.isImbolc`, `AnnualSolarCycleEventsService.buildImbolcEvent`, `AnnualSolarCycleEventsService.isFifteenthHexadecan`, `AnnualSolarCycleEventsService.buildFifteenthHexadecanEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/annual-solar-cycle/annual-solar-cycle-events.service.ts:123` |
| `PerfectiveService.detectOrbitalEvents` | 8 | `RetrogradesService.detect`, `IngressesService.detect`, `MonthlyLunarCycleService.detect`, `MonthlyLunarCycleService.detectApsides`, `AnnualSolarCycleService.detect`, `PhasesService.getMartianPhaseEvents`, `PhasesService.getMercurianPhaseEvents`, `PhasesService.getVenusianPhaseEvents` | `projects/caelundas/caelundas-cli/src/modules/perfective/perfective.service.ts:181` |
| `AnnualSolarCycleService.detectProgressive` | 7 | `AnnualSolarCycleService.filter(…)`, `AnnualSolarCycleService.filter(…)`, `AnnualSolarCycleService.filter(…)`, `AnnualSolarCycleService.getAdvancingProgressiveEvents`, `AnnualSolarCycleService.getRetreatingProgressiveEvents`, `AnnualSolarCycleService.getSeasonProgressiveEvents`, `AnnualSolarCycleService.getIntervalProgressiveEvents` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/annual-solar-cycle/annual-solar-cycle.service.ts:255` |
| `RetrogradesService.flatMap(…)` | 7 | `bodyDisplayName`, `RetrogradesService.getEdgeStations`, `RetrogradesService.filter(…)`, `RetrogradesService.filter(…)`, `RetrogradesService.map(…)`, `ProgressiveUtilitiesService.pairProgressiveEvents`, `RetrogradesService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/retrogrades/retrogrades.service.ts:452` |
| `PerfectiveService.ephemerisNeedsFor` | 7 | `PerfectiveService.map(…)`, `PerfectiveService.filter(…)`, `PerfectiveService.filter(…)`, `PerfectiveService.filter(…)`, `PerfectiveService.filter(…)`, `PerfectiveService.some(…)`, `PerfectiveService.filter(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/perfective.service.ts:294` |
| `ProgressiveService.getEventsWithEdges` | 7 | `AnnualSolarCycleEdgesService.findEdgeEvents`, `DailyCyclesEdgesService.findEdgeEvents`, `EclipsesEdgesService.findEdgeEvents`, `MonthlyLunarCycleEdgesService.findEdgeEvents`, `PhasesEdgesService.findEdgeEvents`, `TwilightsEdgesService.findEdgeEvents`, `BoundarySearchService.withEdgeEvents` | `projects/caelundas/caelundas-cli/src/modules/progressive/progressive.service.ts:64` |
| `TagPathsService.dignityPaths` | 6 | `TagPathsService.find(…)`, `TagPathsService.map(…)`, `TagPathsService.find(…)`, `TagPathsService.map(…)`, `isSign`, `TagPathsService.find(…)` | `projects/caelundas/caelundas-cli/src/modules/tags/modules/tag-paths/tag-paths.service.ts:36` |
| `TagsService.saveNode` | 6 | `TagsService.claimSlug`, `TagMetadataService.tagMetadata`, `TagMetadataService.tagMenuFlags`, `TagPathsService.tagRank`, `TagPathsService.tagEdgeKey`, `TagPathsService.tagNodeKey` | `projects/caelundas/caelundas-cli/src/modules/tags/tags.service.ts:164` |
| `CalendarEventsService.transaction(…)` | 6 | `TagsService.resolve`, `CalendarEventsService.flatMap(…)`, `CalendarEventsService.writeRows`, `CalendarEventsService.map(…)`, `CalendarEventsService.replaceTagLinks`, `CalendarEventsService.toTagLinks` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/calendar-events.service.ts:267` |
| `AspectsService.detectCompositeAspects` | 6 | `QuadrupleAspectsService.detect`, `QuintupleAspectsService.detect`, `SextupleAspectsService.detect`, `StelliumService.detect`, `TripleAspectsService.detect`, `AspectsService.compoundEventKey` | `projects/caelundas/caelundas-cli/src/modules/aspects/aspects.service.ts:85` |
| `EclipseClassificationService.getSolarEclipseType` | 6 | `EclipseClassificationService.isInProgress(…)`, `EclipseClassificationService.isInProgress`, `EclipseClassificationService.getClosestApproach(…)`, `EclipseClassificationService.getClosestApproach`, `EclipseClassificationService.getGamma`, `EclipseClassificationService.getUmbralRadius` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/calculation/eclipse-classification.service.ts:192` |
| `EclipseCalculationService.getGeocentricEvents` | 6 | `EclipseCalculationService.getSolarEclipsePhases`, `EclipseCalculationService.getLunarEclipsePhases`, `EclipseCalculationService.continueOccurrence`, `EclipseClassificationService.getSolarEclipseType`, `EclipseClassificationService.getLunarEclipseType`, `EclipseCalculationService.buildGeocentricEclipseEvents` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/calculation/eclipse-calculation.service.ts:171` |
| `IngressesService.detectProgressive` | 6 | `IngressesComposerService.groupSignIngressEventsByBody`, `IngressesComposerService.filterSignIngressEvents`, `IngressesService.flatMap(…)`, `IngressesService.filter(…)`, `IngressesService.flatMap(…)`, `IngressStaysService.detect` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/ingresses/ingresses.service.ts:175` |
| `MartianPhaseService.detectMartianPhases` | 6 | `PhaseCalculationService.isMorningRise`, `PhaseCalculationService.isMorningSet`, `PhaseCalculationService.isEveningRise`, `PhaseCalculationService.isEveningSet`, `PhaseCalculationService.isOpposition`, `MartianPhaseService.buildMartianPhaseEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/modules/martian/martian-phase.service.ts:48` |
| `CaelundasCommand.run` | 6 | `EphemerisService.verifyFiles`, `InputService.parse`, `PerfectiveService.detectByDay`, `CaelundasCommand.store`, `ProgressiveService.detect`, `CalendarEventsService.refreshMetrics` | `projects/caelundas/caelundas-cli/src/modules/caelundas/caelundas.command.ts:57` |
| `PhasesEdgesService.findElongation` | 6 | `PhasesEdgesService.getVisibility`, `PhasesEdgesService.search`, `PhasesEdgesService.findPeak`, `PhasesEdgesService.find(…)`, `PhasesEdgesService.detectAt`, `BoundarySearchService.clip` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/phases-edges.service.ts:115` |
| `MetricExpressionsService.renderFlowchart` | 6 | `MetricExpressionsService.entriesOfMetric`, `MetricExpressionsService.plainText`, `MetricExpressionsService.map(…)`, `MetricExpressionsService.nodeLines`, `MetricExpressionsService.map(…)`, `MetricExpressionsService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/refresh-metrics/modules/metric-expressions/metric-expressions.service.ts:211` |
| `EphemerisAggregationService.processNonNodeBodyMinute` | 5 | `EphemerisTimeService.dateToJulianDays`, `EphemerisCoordinateService.getBodyCoordinatesWithDistance`, `EphemerisConstantsService.isHorizonBody`, `EphemerisHorizonService.computeAzimuthElevationForMinute`, `EphemerisPhenomenaService.computePhenoForMinute` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/aggregation/ephemeris-aggregation.service.ts:102` |
| `EphemerisService.computeAllEphemerides` | 5 | `EphemerisService.getAggregationService`, `EphemerisAggregationService.buildEphemerisFeatureSets`, `EphemerisAggregationService.buildEphemerisEntries`, `EphemerisAggregationService.accumulateBodyEphemeris`, `EphemerisAggregationService.entriesToEphemerides` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:119` |
| `ProgressiveAspectService.buildProgressiveAspectEvents` | 5 | `ProgressiveAspectService.filter(…)`, `ProgressiveAspectService.groupBy(…)`, `ProgressiveAspectService.filter(…)`, `ProgressiveAspectService.filter(…)`, `ProgressiveAspectService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/progressive/progressive-aspect.service.ts:61` |
| `CalendarEventsService.upsert` | 5 | `CalendarEventsService.tidyText`, `CalendarEventsService.calendarEventKey`, `TagPathsService.classifyEvent`, `CalendarEventsService.transaction(…)`, `CalendarEventsService.refreshMetrics` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/calendar-events.service.ts:240` |
| `EclipseEventService.getProgressiveEventsForFrame` | 5 | `EclipseEventService.filter(…)`, `EclipseEventService.filter(…)`, `EclipseEventService.filter(…)`, `ProgressiveUtilitiesService.pairProgressiveEvents`, `EclipseEventService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/eclipse-event.service.ts:118` |
| `EclipseClassificationService.getLunarEclipseType` | 5 | `EclipseClassificationService.isInProgress(…)`, `EclipseClassificationService.isInProgress`, `EclipseClassificationService.getClosestApproach(…)`, `EclipseClassificationService.getClosestApproach`, `EclipseGeometryService.getDiscAngles` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/calculation/eclipse-classification.service.ts:153` |
| `IngressStaysService.getChangeMinutes` | 5 | `bodyDisplayName`, `IngressStaysService.filter(…)`, `IngressStaysService.map(…)`, `IngressStaysService.uniqBy(…)`, `IngressStaysService.sortBy(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/ingresses/ingress-stays.service.ts:106` |
| `IngressStaysService.getStays` | 5 | `SignTransitsService.getZoneEntry`, `SignTransitsService.getZoneExit`, `IngressStaysService.map(…)`, `IngressStaysService.filter(…)`, `IngressStaysService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/ingresses/ingress-stays.service.ts:131` |
| `IngressesService.buildWindowSpansForBody` | 5 | `SignTransitsService.getEntry`, `IngressesComposerService.buildProgressiveSpansForBody`, `bodyDisplayName`, `IngressesComposerService.buildSignEntryEvent`, `SignTransitsService.getExit` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/ingresses/ingresses.service.ts:93` |
| `MercurianPhaseService.detectMercurianEveningPhases` | 5 | `PhaseCalculationService.isEveningRise`, `PhaseCalculationService.isEasternElongation`, `PhaseCalculationService.isEasternBrightest`, `PhaseCalculationService.isEveningSet`, `MercurianPhaseService.buildMercurianPhaseEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/modules/mercurian/mercurian-phase.service.ts:60` |
| `MercurianPhaseService.detectMercurianMorningPhases` | 5 | `PhaseCalculationService.isMorningRise`, `PhaseCalculationService.isWesternBrightest`, `PhaseCalculationService.isWesternElongation`, `PhaseCalculationService.isMorningSet`, `MercurianPhaseService.buildMercurianPhaseEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/modules/mercurian/mercurian-phase.service.ts:90` |
| `VenusianPhaseService.detectVenusianEveningPhases` | 5 | `PhaseCalculationService.isEveningRise`, `PhaseCalculationService.isEasternElongation`, `PhaseCalculationService.isEasternBrightest`, `PhaseCalculationService.isEveningSet`, `VenusianPhaseService.buildVenusianPhaseEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/modules/venusian/venusian-phase.service.ts:60` |
| `VenusianPhaseService.detectVenusianMorningPhases` | 5 | `PhaseCalculationService.isMorningRise`, `PhaseCalculationService.isWesternBrightest`, `PhaseCalculationService.isWesternElongation`, `PhaseCalculationService.isMorningSet`, `VenusianPhaseService.buildVenusianPhaseEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/modules/venusian/venusian-phase.service.ts:88` |
| `PhasesService.detectProgressive` | 5 | `PhasesService.filter(…)`, `VenusianPhaseService.getVenusianPhaseProgressiveEvents`, `PhasesService.byPlanet`, `MercurianPhaseService.getMercurianPhaseProgressiveEvents`, `ElongationSpansService.detectProgressive` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/phases.service.ts:88` |
| `RetrogradesService.getStationDirections` | 5 | `EphemerisService.getCoordinateFromEphemeris`, `RetrogradesService.getNextLongitudes`, `RetrogradesService.getPreviousLongitudes`, `RetrogradesService.isRetrograde`, `RetrogradesService.isDirect` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/retrogrades/retrogrades.service.ts:236` |
| `TwilightsService.detectProgressive` | 5 | `TwilightsService.filter(…)`, `TwilightsService.getEventsByTag`, `TwilightsComposerService.buildDawnProgressiveEvents`, `TwilightsComposerService.buildDuskProgressiveEvents`, `TwilightsComposerService.pairAndBuild` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/twilights.service.ts:141` |
| `PerfectiveService.detectDayEvents` | 5 | `EphemerisService.getEphemerides`, `PerfectiveService.ephemerisNeedsFor`, `AspectsService.seed`, `DatetimeService.generateMinutes`, `PerfectiveService.detectMinuteEvents` | `projects/caelundas/caelundas-cli/src/modules/perfective/perfective.service.ts:73` |
| `SextupleAspectsService.composeHexagrams` | 5 | `SextupleAspectsComposerService.groupAspectsByType`, `SextupleAspectsService.pruneHexagramCandidates`, `SextupleAspectsComposerService.collectTrineBodies`, `SextupleAspectsService.processHexagramCombinations`, `MathService.getCombinations` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/sextuple-aspects/sextuple-aspects.service.ts:36` |
| `StelliumService.composeStelliums` | 5 | `StelliumService.findStelliumsByKey`, `StelliumService.map(…)`, `StelliumService.missingFrom`, `StelliumService.map(…)`, `StelliumService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/stellium/stellium.service.ts:81` |
| `StelliumService.extendCliques` | 5 | `StelliumService.maxBy(…)`, `StelliumService.neighborsOf`, `StelliumService.filter(…)`, `StelliumService.filter(…)`, `StelliumService.filter(…)` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/stellium/stellium.service.ts:144` |
| `TripleAspectsDetectorService.composeGrandTrines` | 5 | `AspectGraphService.unionAspectBodies`, `TripleAspectsDetectorService.groupAspectsByType`, `AspectGraphService.canonicalBodyOrder`, `TripleAspectsDetectorService.getUniqueBodyTriplets`, `TripleAspectsDetectorService.checkGrandTrineTriplet` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/triple-aspects/triple-aspects-detector.service.ts:331` |
| `TripleAspectsDetectorService.composeTSquares` | 5 | `AspectGraphService.unionAspectBodies`, `TripleAspectsDetectorService.groupAspectsByType`, `TripleAspectsDetectorService.canonicalPair`, `TripleAspectsComposerService.findBodiesWithAspectTo`, `TripleAspectsDetectorService.checkTSquareFocalBody` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/triple-aspects/triple-aspects-detector.service.ts:377` |
| `TripleAspectsDetectorService.composeYods` | 5 | `AspectGraphService.unionAspectBodies`, `TripleAspectsDetectorService.groupAspectsByType`, `TripleAspectsDetectorService.canonicalPair`, `TripleAspectsComposerService.findBodiesWithAspectTo`, `TripleAspectsDetectorService.checkYodApexBody` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/triple-aspects/triple-aspects-detector.service.ts:432` |
| `EclipsesEdgesService.isUnderway` | 5 | `EphemerisService.computeAllEphemerides`, `EclipseCalculationService.getAllEclipseCoordinates`, `EclipsesEdgesService.some(…)`, `EclipseGeometryService.getLunarContactGeometry`, `EclipseGeometryService.getSolarContactGeometry` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/eclipses-edges.service.ts:90` |
| `PhasesEdgesService.detectAt` | 5 | `EphemerisService.getCoordinateEphemerisByBody`, `EphemerisService.getIlluminationEphemerisByBody`, `PhasesService.getMartianPhaseEvents`, `PhasesService.getMercurianPhaseEvents`, `PhasesService.getVenusianPhaseEvents` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/phases-edges.service.ts:63` |
| `MetricExpressionsService.nodeLines` | 5 | `MetricExpressionsService.filter(…)`, `MetricExpressionsService.reference`, `MetricExpressionsService.map(…)`, `MetricExpressionsService.map(…)`, `MetricExpressionsService.filter(…)` | `projects/caelundas/caelundas-cli/src/modules/refresh-metrics/modules/metric-expressions/metric-expressions.service.ts:150` |
| `SkyfieldService.buildSkyfieldRows` | 5 | `SkyfieldService.parseStarCatalog`, `SkyfieldService.traceConstellationEdges`, `SkyfieldService.indexStars`, `SkyfieldService.parseConstellations`, `SkyfieldService.filter(…)` | `projects/caelundas/caelundas-cli/src/modules/skyfield/skyfield.service.ts:218` |
| `EphemerisPhenomenaService.computeIlluminationForBody` | 4 | `EphemerisConstantsService.getSwissEphemerisConstantForBody`, `EphemerisTimeService.generateMinutes`, `EphemerisTimeService.dateToJulianDays`, `EphemerisConstantsService.assertSwissEphemerisResult` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/phenomena/ephemeris-phenomena.service.ts:45` |
| `EphemerisAggregationService.accumulateBodyEphemeris` | 4 | `EphemerisConstantsService.isNode`, `EphemerisCoordinateService.computeNodeBodyMinutes`, `EphemerisConstantsService.getSwissEphemerisConstantForBody`, `EphemerisAggregationService.computeNonNodeBodyMinutes` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/aggregation/ephemeris-aggregation.service.ts:156` |
| `ProgressiveAspectService.buildAspectGroupKeyFromTags` | 4 | `ProgressiveAspectService.map(…)`, `ProgressiveAspectService.map(…)`, `ProgressiveAspectService.filter(…)`, `ProgressiveAspectService.find(…)` | `projects/caelundas/caelundas-cli/src/modules/progressive/progressive-aspect.service.ts:34` |
| `ProgressiveAspectService.extractTypedAspectParts` | 4 | `ProgressiveAspectService.map(…)`, `ProgressiveAspectService.map(…)`, `ProgressiveAspectService.filter(…)`, `ProgressiveAspectService.find(…)` | `projects/caelundas/caelundas-cli/src/modules/progressive/progressive-aspect.service.ts:223` |
| `flatMap(…)` | 4 | `one`, `mapEach(…)`, `mapEach`, `map(…)` | `projects/caelundas/caelundas-cli/src/modules/tags/tag-map.functions.ts:30` |
| `TagPathsService.pruneAncestorPaths` | 4 | `TagPathsService.map(…)`, `TagPathsService.map(…)`, `TagPathsService.toSorted(…)`, `TagPathsService.filter(…)` | `projects/caelundas/caelundas-cli/src/modules/tags/modules/tag-paths/tag-paths.service.ts:138` |
| `TagsService.ensureExtraParents` | 4 | `TagPathsService.tagExtraParents`, `TagsService.ensurePath`, `TagPathsService.tagEdgeKey`, `TagsService.claimSibling` | `projects/caelundas/caelundas-cli/src/modules/tags/tags.service.ts:82` |
| `TagsService.ensurePath` | 4 | `TagPathsService.tagNodeKey`, `TagsService.saveNode`, `TagsService.syncFlags`, `TagsService.ensureExtraParents` | `projects/caelundas/caelundas-cli/src/modules/tags/tags.service.ts:103` |
| `AspectEdgesService.buildBoundaryEvent` | 4 | `AspectEdgesService.getEphemerisAround`, `AspectEdgesService.clipEphemeris`, `AspectEdgesService.find(…)`, `AspectEdgesService.flatMap(…)` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/calculation/aspect-edges.service.ts:59` |
| `AspectEdgesService.findEdge` | 4 | `AspectEdgesService.isInOrb`, `AspectEdgesService.every(…)`, `BoundarySearchService.getLimit`, `BoundarySearchService.find` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/calculation/aspect-edges.service.ts:174` |
| `AspectEdgesService.parseBoundary` | 4 | `AspectEdgesService.filter(…)`, `AspectEdgesService.map(…)`, `AspectEdgesService.find(…)`, `AspectEdgesService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/calculation/aspect-edges.service.ts:289` |
| `AspectEdgesService.complete` | 4 | `AspectEdgesService.getEphemerisAround`, `AspectEdgesService.flatMap(…)`, `AspectEdgesService.flatMap(…)`, `AspectEdgesService.groupBoundaries` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/calculation/aspect-edges.service.ts:324` |
| `AspectsService.detectCompoundEdges` | 4 | `AspectsService.groupBy(…)`, `AspectsService.filter(…)`, `AspectsService.flatMap(…)`, `AspectsService.toSorted(…)` | `projects/caelundas/caelundas-cli/src/modules/aspects/aspects.service.ts:111` |
| `AnnualSolarCycleService.getSolarApsisEvents` | 4 | `AnnualSolarCycleService.getSolarDistanceSpeeds`, `AnnualSolarCycleService.getNearestApsisMinute`, `AnnualSolarCycleEventsService.buildAphelionEvent`, `AnnualSolarCycleEventsService.buildPerihelionEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/annual-solar-cycle/annual-solar-cycle.service.ts:312` |
| `EclipseTopocentricService.getClosestVisibleApproach` | 4 | `EclipseGeometryService.getTopocentricSample`, `EclipseGeometryService.getTopocentricSolarContactGeometry`, `EclipseTopocentricService.getVisibilityMargin`, `EclipseTopocentricService.getClosestApproach` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/geometry/eclipse-topocentric.service.ts:163` |
| `EclipseTopocentricService.getSolarTopocentricPhases` | 4 | `EclipseGeometryService.getTopocentricSolarContactGeometry`, `EclipseTopocentricService.getVisiblePhases`, `EclipseTopocentricService.getVisibilityMargin`, `MathService.isMinimum` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/geometry/eclipse-topocentric.service.ts:303` |
| `EclipseCalculationService.getContactPhases` | 4 | `MathService.crossesUpwardNearCurrent`, `EclipseCalculationService.values(…)`, `EclipseCalculationService.values`, `EclipseCalculationService.values(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/calculation/eclipse-calculation.service.ts:116` |
| `EclipseCalculationService.getSolarEclipsePhases` | 4 | `EclipseGeometryService.getSolarContactGeometry`, `MathService.isMinimum`, `EclipseClassificationService.getSolarGamma`, `EclipseCalculationService.getContactPhases` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/calculation/eclipse-calculation.service.ts:250` |
| `IngressesComposerService.buildDecanIngressEventObject` | 4 | `IngressesComposerService.getSign`, `IngressesComposerService.resolveDecan`, `bodyDisplayName`, `capitalize` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/ingresses/ingresses-composer.service.ts:110` |
| `IngressesService.getDecanIngressEvents` | 4 | `IngressesComposerService.getLongitudes`, `IngressesComposerService.isSignIngress`, `IngressesComposerService.isDecanIngress`, `IngressesComposerService.buildDecanIngressEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/ingresses/ingresses.service.ts:216` |
| `MonthlyLunarCycleService.detectProgressive` | 4 | `MonthlyLunarCycleService.filter(…)`, `MonthlyLunarCycleService.sortBy(…)`, `MonthlyLunarCycleService.getMonthlyLunarCycleProgressiveEvent`, `MonthlyLunarCycleService.getApsisProgressiveEvents` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/monthly-lunar-cycle/monthly-lunar-cycle.service.ts:289` |
| `ElongationSpansService.flatMap(…)` | 4 | `ElongationSpansService.filter(…)`, `ElongationSpansService.map(…)`, `ProgressiveUtilitiesService.pairProgressiveEvents`, `ElongationSpansService.withTag` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/modules/elongation/elongation-spans.service.ts:88` |
| `RetrogradesService.findStation` | 4 | `RetrogradesService.isRetrogradeAt`, `BoundarySearchService.getLimit`, `BoundarySearchService.find`, `RetrogradesService.scanForStation` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/retrogrades/retrogrades.service.ts:83` |
| `ProgressiveService.detect` | 4 | `ProgressiveService.getSweepWindow`, `ProgressiveService.getEventsWithEdges`, `ProgressiveService.flatMap(…)`, `ProgressiveService.filter(…)` | `projects/caelundas/caelundas-cli/src/modules/progressive/progressive.service.ts:107` |
| `QuadrupleAspectsBaseService.checkGrandCrossPattern` | 4 | `QuadrupleAspectsBaseService.groupAspectsByType`, `QuadrupleAspectsBaseService.haveAspect`, `QuadrupleAspectsBaseService.buildGrandCrossOppositeMap`, `QuadrupleAspectsBaseService.verifyGrandCrossSquares` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/quadruple-aspects/quadruple-aspects-base.service.ts:98` |
| `QuadrupleAspectsComposerService.composeKites` | 4 | `AspectGraphService.unionAspectBodies`, `QuadrupleAspectsBaseService.groupAspectsByType`, `QuadrupleAspectsBaseService.findGrandTrines`, `QuadrupleAspectsComposerService.collectKiteEventsForGrandTrine` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/quadruple-aspects/quadruple-aspects-composer.service.ts:181` |
| `QuadrupleAspectsComposerService.tryBuildGrandCross` | 4 | `AspectGraphService.canonicalBodyOrder`, `QuadrupleAspectsBaseService.buildGrandCrossOppositeMap`, `QuadrupleAspectsBaseService.verifyGrandCrossSquares`, `QuadrupleAspectsComposerService.resolveGrandCrossEvent` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/quadruple-aspects/quadruple-aspects-composer.service.ts:329` |
| `QuadrupleAspectsComposerService.tryBuildKite` | 4 | `QuadrupleAspectsComposerService.involvesBody`, `QuadrupleAspectsBaseService.getOtherBody`, `QuadrupleAspectsBaseService.haveAspect`, `QuadrupleAspectsComposerService.resolveKiteEvent` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/quadruple-aspects/quadruple-aspects-composer.service.ts:375` |
| `QuintupleAspectsComposerService.composePentagrams` | 4 | `QuintupleAspectsComposerService.groupAspectsByType`, `QuintupleAspectsComposerService.collectQuintileBodies`, `QuintupleAspectsComposerService.processPentagramCombinations`, `MathService.getCombinations` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/quintuple-aspects/quintuple-aspects-composer.service.ts:208` |
| `SextupleAspectsComposerService.tryArrangementForPair` | 4 | `SextupleAspectsComposerService.find(…)`, `SextupleAspectsComposerService.find(…)`, `SextupleAspectsComposerService.filter(…)`, `SextupleAspectsComposerService.checkHexagonSextiles` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/sextuple-aspects/sextuple-aspects-composer.service.ts:414` |
| `StelliumService.findStelliumCliques` | 4 | `StelliumService.buildConjunctionNeighbors`, `StelliumService.extendCliques`, `StelliumService.map(…)`, `StelliumService.filter(…)` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/stellium/stellium.service.ts:182` |
| `StelliumService.findStelliumsByKey` | 4 | `StelliumService.groupAspectsByType`, `AspectGraphService.unionAspectBodies`, `StelliumService.map(…)`, `StelliumService.findStelliumCliques` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/stellium/stellium.service.ts:200` |
| `StelliumService.detectProgressive` | 4 | `StelliumService.filter(…)`, `StelliumService.groupBy(…)`, `ProgressiveUtilitiesService.pairCompoundBoundaries`, `StelliumService.buildProgressiveStelliumEvent` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/stellium/stellium.service.ts:276` |
| `TripleAspectsComposerService.buildProgressiveBodiesMeta` | 4 | `TripleAspectsComposerService.map(…)`, `TripleAspectsComposerService.filter(…)`, `TripleAspectsComposerService.resolveAspectType`, `TripleAspectsComposerService.resolveProgressiveMeta` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/triple-aspects/triple-aspects-composer.service.ts:54` |
| `EclipsesEdgesService.findEdgeEvents` | 4 | `EclipsesEdgesService.map(…)`, `EclipsesEdgesService.filter(…)`, `EclipsesEdgesService.flatMap(…)`, `EclipsesEdgesService.filter(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/eclipses-edges.service.ts:121` |
| `MetricExpressionsService.nodeOf` | 4 | `MetricExpressionsService.measureNodeOf`, `MetricExpressionsService.metricNodeOf`, `MetricExpressionsService.map(…)`, `MetricExpressionsService.toSorted(…)` | `projects/caelundas/caelundas-cli/src/modules/refresh-metrics/modules/metric-expressions/metric-expressions.service.ts:178` |
| `MetricExpressionsService.renderTable` | 4 | `MetricExpressionsService.map(…)`, `MetricExpressionsService.line`, `MetricExpressionsService.map(…)`, `MetricExpressionsService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/refresh-metrics/modules/metric-expressions/metric-expressions.service.ts:249` |
| `MetricExpressionsService.renderMetricExpressionsBlock` | 4 | `MetricExpressionsService.map(…)`, `MetricExpressionsService.renderTable`, `MetricExpressionsService.map(…)`, `MetricExpressionsService.flatMap(…)` | `projects/caelundas/caelundas-cli/src/modules/refresh-metrics/modules/metric-expressions/metric-expressions.service.ts:337` |
| `SkyfieldService.findStar` | 4 | `SkyfieldService.toBand`, `SkyfieldService.flatMap(…)`, `SkyfieldService.toSorted(…)`, `SkyfieldService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/skyfield/skyfield.service.ts:252` |
| `MinorAspectsComposerService.processAspectGroup` | 4 | `MinorAspectsComposerService.filter(…)`, `MinorAspectsComposerService.filter(…)`, `ProgressiveUtilitiesService.pairProgressiveEvents`, `MinorAspectsComposerService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/minor-aspects/minor-aspects-composer.service.ts:217` |
| `EphemerisCoordinateService.computeDistanceForBody` | 3 | `EphemerisTimeService.generateMinutes`, `EphemerisTimeService.dateToJulianDays`, `EphemerisCoordinateService.computeBodyCoordinates` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/coordinates/ephemeris-coordinate.service.ts:157` |
| `EphemerisCoordinateService.computeNodeBodyMinutes` | 3 | `EphemerisTimeService.generateMinutes`, `EphemerisTimeService.dateToJulianDays`, `EphemerisCoordinateService.computeNodeCoordinate` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/coordinates/ephemeris-coordinate.service.ts:181` |
| `EphemerisHorizonService.computeAzimuthElevationForBody` | 3 | `EphemerisTimeService.generateMinutes`, `EphemerisTimeService.dateToJulianDays`, `EphemerisHorizonService.computeAzimuthElevationForMinute` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/horizon/ephemeris-horizon.service.ts:43` |
| `EphemerisDownloadService.download` | 3 | `EphemerisDownloadService.resolveEphemerisDirectory`, `EphemerisDownloadService.isEphemerisFilePresent`, `EphemerisDownloadService.fetchFile` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-download/ephemeris-download.service.ts:85` |
| `EphemerisService.getAzimuthElevationEphemerisByBody` | 3 | `EphemerisHorizonService.computeAzimuthElevationForBody`, `EphemerisService.getHorizonService`, `typedFromEntries` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:168` |
| `EphemerisService.getDistanceEphemerisByBody` | 3 | `EphemerisCoordinateService.computeDistanceForBody`, `EphemerisService.getCoordinateService`, `typedFromEntries` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:270` |
| `EphemerisService.getIlluminationEphemerisByBody` | 3 | `EphemerisPhenomenaService.computeIlluminationForBody`, `EphemerisService.getPhenomenaService`, `typedFromEntries` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:346` |
| `ProgressiveUtilitiesService.pairCompoundBoundaries` | 3 | `ProgressiveUtilitiesService.filter(…)`, `ProgressiveUtilitiesService.pairProgressiveEvents`, `ProgressiveUtilitiesService.boundariesFor` | `projects/caelundas/caelundas-cli/src/modules/progressive/progressive-utilities.service.ts:73` |
| `MajorAspectsService.detectAspectForBodyPair` | 3 | `MajorAspectsService.getLongitudesWindowForBody`, `MajorAspectsService.detectPhaseFromWindows`, `MajorAspectsService.buildMajorAspectEvent` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/major-aspects/major-aspects.service.ts:63` |
| `TagPathsService.mapRawTag` | 3 | `TagPathsService.filter(…)`, `TagPathsService.map(…)`, `TagPathsService.filter(…)` | `projects/caelundas/caelundas-cli/src/modules/tags/modules/tag-paths/tag-paths.service.ts:121` |
| `TagsService.resolve` | 3 | `TagsService.readTree`, `TagPathsService.tagPathKey`, `TagsService.ensurePath` | `projects/caelundas/caelundas-cli/src/modules/tags/tags.service.ts:223` |
| `BoundarySearchService.flatMap(…)` | 3 | `BoundarySearchService.findBeyondLimit`, `BoundarySearchService.detectBoundary`, `BoundarySearchService.clip` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/boundary-search/boundary-search.service.ts:167` |
| `AspectEdgesService.flatMap(…)` | 3 | `MajorAspectsService.detect`, `MinorAspectsService.detect`, `SpecialtyAspectsService.detect` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/calculation/aspect-edges.service.ts:71` |
| `AspectEdgesService.clipEphemeris` | 3 | `EphemerisService.getCoordinateFromEphemeris`, `AspectEdgesService.find(…)`, `AspectEdgesService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/calculation/aspect-edges.service.ts:100` |
| `AspectEdgesService.isInOrb` | 3 | `EphemerisService.getCoordinateEphemerisByBody`, `AspectsUtilitiesService.isAspect`, `AspectEdgesService.longitude` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/calculation/aspect-edges.service.ts:258` |
| `AspectEdgesService.flatMap(…)` | 3 | `MajorAspectsService.detectActive`, `MinorAspectsService.detectActive`, `SpecialtyAspectsService.detectActive` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/calculation/aspect-edges.service.ts:330` |
| `AspectsService.flatMap(…)` | 3 | `AspectsService.computeAspectBodies`, `AspectsService.some(…)`, `AspectsService.detectCompositeAspects` | `projects/caelundas/caelundas-cli/src/modules/aspects/aspects.service.ts:129` |
| `AspectsService.detectSimpleAspects` | 3 | `MajorAspectsService.detect`, `MinorAspectsService.detect`, `SpecialtyAspectsService.detect` | `projects/caelundas/caelundas-cli/src/modules/aspects/aspects.service.ts:143` |
| `AspectsService.parseSimpleAspectEvent` | 3 | `AspectsService.map(…)`, `AspectsService.extractEventBodies`, `AspectsService.find(…)` | `projects/caelundas/caelundas-cli/src/modules/aspects/aspects.service.ts:173` |
| `AspectsService.computeAspectBodies` | 3 | `AspectsService.map(…)`, `AspectsService.map(…)`, `AspectsService.applyEventToMap` | `projects/caelundas/caelundas-cli/src/modules/aspects/aspects.service.ts:202` |
| `AspectsService.detect` | 3 | `AspectsService.detectSimpleAspects`, `AspectsService.computeAspectBodies`, `AspectsService.detectCompositeAspects` | `projects/caelundas/caelundas-cli/src/modules/aspects/aspects.service.ts:223` |
| `AspectsService.flatMap(…)` | 3 | `MajorAspectsService.detectActive`, `MinorAspectsService.detectActive`, `SpecialtyAspectsService.detectActive` | `projects/caelundas/caelundas-cli/src/modules/aspects/aspects.service.ts:292` |
| `AnnualSolarCycleService.getIntervalProgressiveEvents` | 3 | `AnnualSolarCycleService.sortBy(…)`, `AnnualSolarCycleService.filter(…)`, `AnnualSolarCycleService.flatMap(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/annual-solar-cycle/annual-solar-cycle.service.ts:106` |
| `AnnualSolarCycleService.getSeasonProgressiveEvents` | 3 | `AnnualSolarCycleService.sortBy(…)`, `AnnualSolarCycleService.filter(…)`, `AnnualSolarCycleService.flatMap(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/annual-solar-cycle/annual-solar-cycle.service.ts:160` |
| `AnnualSolarCycleService.getAnnualSolarCycleEvents` | 3 | `EphemerisService.getCoordinateFromEphemeris`, `AnnualSolarCycleEventsService.getVernalToAutumnalEvents`, `AnnualSolarCycleEventsService.getAutumnalToVernalEvents` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/annual-solar-cycle/annual-solar-cycle.service.ts:277` |
| `DailyCyclesService.detectProgressive` | 3 | `DailyCyclesService.sortBy(…)`, `DailyCyclesService.filter(…)`, `DailyCyclesService.flatMap(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles.service.ts:156` |
| `EclipseGeometryService.getLunarContactGeometry` | 3 | `EclipseGeometryService.getDiscAngles`, `EclipseGeometryService.getAngularSeparation`, `EclipseGeometryService.getAntisolarPoint` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/geometry/eclipse-geometry.service.ts:270` |
| `EclipseGeometryService.getSolarContactGeometry` | 3 | `EclipseGeometryService.getDiscAngles`, `EclipseGeometryService.getAngularSeparation`, `EclipseGeometryService.getSunPosition` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/geometry/eclipse-geometry.service.ts:296` |
| `EclipseCalculationService.getLunarEclipsePhases` | 3 | `EclipseGeometryService.getLunarContactGeometry`, `MathService.isMinimum`, `EclipseCalculationService.getContactPhases` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/calculation/eclipse-calculation.service.ts:227` |
| `EclipsesService.detect` | 3 | `EclipseCalculationService.getAllEclipseCoordinates`, `EclipseCalculationService.getGeocentricEvents`, `EclipseCalculationService.getTopocentricEventsForDetect` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/eclipses.service.ts:72` |
| `SignTransitsService.getZoneEntry` | 3 | `SignTransitsService.getZoneAt`, `SignTransitsService.findBoundary`, `BoundarySearchService.getLimit` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/ingresses/sign-transits.service.ts:139` |
| `SignTransitsService.getZoneExit` | 3 | `SignTransitsService.findBoundary`, `SignTransitsService.getZoneAt`, `BoundarySearchService.getLimit` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/ingresses/sign-transits.service.ts:175` |
| `IngressStaysService.flatMap(…)` | 3 | `IngressStaysService.map(…)`, `IngressStaysService.getStays`, `IngressStaysService.getChangeMinutes` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/ingresses/ingress-stays.service.ts:179` |
| `IngressesComposerService.buildPeakIngressEvent` | 3 | `IngressesComposerService.getSign`, `bodyDisplayName`, `capitalize` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/ingresses/ingresses-composer.service.ts:141` |
| `IngressesComposerService.extractSignAndBodyFromTags` | 3 | `IngressesComposerService.find(…)`, `bodyFromDisplayName`, `isSign` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/ingresses/ingresses-composer.service.ts:255` |
| `IngressesService.detect` | 3 | `IngressesService.getSignIngressEvents`, `IngressesService.getDecanIngressEvents`, `IngressesService.getPeakIngressEvents` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/ingresses/ingresses.service.ts:156` |
| `IngressesService.getPeakIngressEvents` | 3 | `IngressesComposerService.getLongitudes`, `IngressesComposerService.isPeakIngress`, `IngressesComposerService.buildPeakIngressEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/ingresses/ingresses.service.ts:270` |
| `IngressesService.getSignIngressEvents` | 3 | `IngressesComposerService.getLongitudes`, `IngressesComposerService.isSignIngress`, `IngressesComposerService.buildSignIngressEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/ingresses/ingresses.service.ts:320` |
| `LunarApsidesService.detect` | 3 | `LunarApsidesService.getRadialSpeed`, `LunarApsidesService.isApsis`, `LunarApsidesService.buildApsisEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/monthly-lunar-cycle/lunar-apsides.service.ts:125` |
| `MonthlyLunarCycleService.extractLunarPhaseFromTags` | 3 | `MonthlyLunarCycleService.map(…)`, `MonthlyLunarCycleService.find(…)`, `isLunarPhase` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/monthly-lunar-cycle/monthly-lunar-cycle.service.ts:61` |
| `MonthlyLunarCycleService.getApsisProgressiveEvents` | 3 | `MonthlyLunarCycleService.sortBy(…)`, `MonthlyLunarCycleService.filter(…)`, `MonthlyLunarCycleService.flatMap(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/monthly-lunar-cycle/monthly-lunar-cycle.service.ts:93` |
| `PhaseCalculationService.gatherCurrentEphemeris` | 3 | `PhaseCalculationService.gatherPositions`, `EphemerisService.getMagnitudeFromEphemeris`, `EphemerisService.getPhaseAngleFromEphemeris` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/modules/calculation/phase-calculation.service.ts:112` |
| `PhaseCalculationService.gatherPhaseParameters` | 3 | `PhaseCalculationService.gatherCurrentEphemeris`, `PhaseCalculationService.gatherMarginEphemeris`, `PhaseCalculationService.gatherPositions` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/modules/calculation/phase-calculation.service.ts:181` |
| `MercurianPhaseService.getMercurianEveningProgressiveEvents` | 3 | `ProgressiveUtilitiesService.pairProgressiveEvents`, `PhaseCalculationService.filterByTag`, `MercurianPhaseService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/modules/mercurian/mercurian-phase.service.ts:156` |
| `MercurianPhaseService.getMercurianMorningProgressiveEvents` | 3 | `ProgressiveUtilitiesService.pairProgressiveEvents`, `PhaseCalculationService.filterByTag`, `MercurianPhaseService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/modules/mercurian/mercurian-phase.service.ts:172` |
| `MercurianPhaseService.getMercurianPhaseEvents` | 3 | `PhaseCalculationService.gatherPhaseParameters`, `MercurianPhaseService.detectMercurianMorningPhases`, `MercurianPhaseService.detectMercurianEveningPhases` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/modules/mercurian/mercurian-phase.service.ts:188` |
| `VenusianPhaseService.getVenusianEveningProgressiveEvents` | 3 | `ProgressiveUtilitiesService.pairProgressiveEvents`, `PhaseCalculationService.filterByTag`, `VenusianPhaseService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/modules/venusian/venusian-phase.service.ts:167` |
| `VenusianPhaseService.getVenusianMorningProgressiveEvents` | 3 | `ProgressiveUtilitiesService.pairProgressiveEvents`, `PhaseCalculationService.filterByTag`, `VenusianPhaseService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/modules/venusian/venusian-phase.service.ts:183` |
| `VenusianPhaseService.getVenusianPhaseEvents` | 3 | `PhaseCalculationService.gatherPhaseParameters`, `VenusianPhaseService.detectVenusianMorningPhases`, `VenusianPhaseService.detectVenusianEveningPhases` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/modules/venusian/venusian-phase.service.ts:199` |
| `PhasesService.detect` | 3 | `PhasesService.getMartianPhaseEvents`, `PhasesService.getMercurianPhaseEvents`, `PhasesService.getVenusianPhaseEvents` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/phases.service.ts:52` |
| `RetrogradesService.isRetrogradeAt` | 3 | `EphemerisService.getCoordinateEphemerisByBody`, `EphemerisService.getCoordinateFromEphemeris`, `MathService.normalizeForComparison` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/retrogrades/retrogrades.service.ts:346` |
| `PerfectiveService.detectMinuteEvents` | 3 | `AspectsService.detect`, `PerfectiveService.detectObservationalEvents`, `PerfectiveService.detectOrbitalEvents` | `projects/caelundas/caelundas-cli/src/modules/perfective/perfective.service.ts:119` |
| `PerfectiveService.detectObservationalEvents` | 3 | `EclipsesService.detect`, `DailyCyclesService.detect`, `TwilightsService.detect` | `projects/caelundas/caelundas-cli/src/modules/perfective/perfective.service.ts:142` |
| `MinorAspectsService.detectBodyPairAspect` | 3 | `MinorAspectsEventService.getLongitudesWindowForBody`, `MinorAspectsService.detectPhaseFromWindows`, `MinorAspectsService.buildMinorAspectEvent` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/minor-aspects/minor-aspects.service.ts:64` |
| `QuadrupleAspectsBaseService.getQuadrupleAspectEvent` | 3 | `bodyDisplayName`, `QuadrupleAspectsBaseService.buildQuadrupleAspectDescription`, `QuadrupleAspectsBaseService.makeQuadrupleAspectTags` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/quadruple-aspects/quadruple-aspects-base.service.ts:279` |
| `QuadrupleAspectsComposerService.collectProgressiveEventsFromGroup` | 3 | `QuadrupleAspectsBaseService.makeProgressiveGroupKey`, `ProgressiveUtilitiesService.pairCompoundBoundaries`, `QuadrupleAspectsBaseService.buildProgressiveEvent` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/quadruple-aspects/quadruple-aspects-composer.service.ts:114` |
| `QuadrupleAspectsComposerService.composeGrandCrosses` | 3 | `AspectGraphService.unionAspectBodies`, `QuadrupleAspectsBaseService.groupAspectsByType`, `QuadrupleAspectsComposerService.collectGrandCrossesForOpp1` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/quadruple-aspects/quadruple-aspects-composer.service.ts:141` |
| `QuadrupleAspectsService.detectProgressive` | 3 | `QuadrupleAspectsService.filter(…)`, `QuadrupleAspectsService.groupBy(…)`, `QuadrupleAspectsComposerService.collectProgressiveEventsFromGroup` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/quadruple-aspects/quadruple-aspects.service.ts:59` |
| `QuintupleAspectsComposerService.findPentagramPattern` | 3 | `QuintupleAspectsComposerService.buildQuintileConnections`, `QuintupleAspectsComposerService.traversePentagramPath`, `QuintupleAspectsComposerService.countUniqueQuintilePairs` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/quintuple-aspects/quintuple-aspects-composer.service.ts:251` |
| `QuintupleAspectsComposerService.getQuintupleAspectEvent` | 3 | `QuintupleAspectsComposerService.map(…)`, `QuintupleAspectsComposerService.map(…)`, `QuintupleAspectsComposerService.buildQuintupleEventFromParameters` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/quintuple-aspects/quintuple-aspects-composer.service.ts:274` |
| `QuintupleAspectsComposerService.processPentagramCombinations` | 3 | `QuintupleAspectsComposerService.findPentagramPattern`, `AspectCalculationSupportService.determineCompoundPhaseFromSnapshots`, `QuintupleAspectsComposerService.buildPentagramEvent` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/quintuple-aspects/quintuple-aspects-composer.service.ts:335` |
| `QuintupleAspectsService.detectProgressive` | 3 | `QuintupleAspectsComposerService.groupQuintupleEventsByKey`, `ProgressiveUtilitiesService.pairCompoundBoundaries`, `QuintupleAspectsComposerService.buildProgressiveQuintupleEvent` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/quintuple-aspects/quintuple-aspects.service.ts:50` |
| `SextupleAspectsComposerService.buildAspectConnectionMaps` | 3 | `SextupleAspectsComposerService.map(…)`, `SextupleAspectsComposerService.map(…)`, `SextupleAspectsComposerService.addConnection` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/sextuple-aspects/sextuple-aspects-composer.service.ts:64` |
| `SextupleAspectsComposerService.findHexagramPattern` | 3 | `SextupleAspectsComposerService.buildAspectConnectionMaps`, `SextupleAspectsComposerService.findGrandTrinePairs`, `SextupleAspectsComposerService.findValidHexagonArrangement` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/sextuple-aspects/sextuple-aspects-composer.service.ts:268` |
| `SextupleAspectsComposerService.getSextupleAspectEvent` | 3 | `SextupleAspectsComposerService.map(…)`, `SextupleAspectsComposerService.map(…)`, `SextupleAspectsComposerService.buildSextupleEventFromParameters` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/sextuple-aspects/sextuple-aspects-composer.service.ts:335` |
| `SextupleAspectsService.processHexagramCombinations` | 3 | `SextupleAspectsComposerService.findHexagramPattern`, `AspectCalculationSupportService.determineCompoundPhaseFromSnapshots`, `SextupleAspectsComposerService.buildHexagramEvent` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/sextuple-aspects/sextuple-aspects.service.ts:62` |
| `SextupleAspectsService.detectProgressive` | 3 | `SextupleAspectsComposerService.groupSextupleEventsByKey`, `ProgressiveUtilitiesService.pairCompoundBoundaries`, `SextupleAspectsComposerService.buildProgressiveSextupleEvent` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/sextuple-aspects/sextuple-aspects.service.ts:128` |
| `TripleAspectsComposerService.buildTripleAspectEvent` | 3 | `bodyDisplayName`, `TripleAspectsComposerService.buildTripleAspectDescription`, `TripleAspectsComposerService.buildTripleAspectTags` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/triple-aspects/triple-aspects-composer.service.ts:242` |
| `TripleAspectsComposerService.getProgressiveGroupKey` | 3 | `TripleAspectsComposerService.map(…)`, `TripleAspectsComposerService.filter(…)`, `TripleAspectsComposerService.find(…)` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/triple-aspects/triple-aspects-composer.service.ts:315` |
| `TripleAspectsComposerService.pairProgressiveGroup` | 3 | `TripleAspectsComposerService.getProgressiveGroupKey`, `ProgressiveUtilitiesService.pairCompoundBoundaries`, `TripleAspectsComposerService.flatMap(…)` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/triple-aspects/triple-aspects-composer.service.ts:347` |
| `TripleAspectsDetectorService.checkGrandTrineTriplet` | 3 | `TripleAspectsDetectorService.isGrandTrine`, `AspectCalculationSupportService.determineCompoundPhaseFromSnapshots`, `TripleAspectsComposerService.buildTripleAspectEvent` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/triple-aspects/triple-aspects-detector.service.ts:44` |
| `TripleAspectsDetectorService.checkTSquareFocalBody` | 3 | `TripleAspectsDetectorService.isTSquare`, `AspectCalculationSupportService.determineCompoundPhaseFromSnapshots`, `TripleAspectsComposerService.buildTripleAspectEvent` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/triple-aspects/triple-aspects-detector.service.ts:94` |
| `TripleAspectsDetectorService.checkYodApexBody` | 3 | `TripleAspectsDetectorService.isYod`, `AspectCalculationSupportService.determineCompoundPhaseFromSnapshots`, `TripleAspectsComposerService.buildTripleAspectEvent` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/triple-aspects/triple-aspects-detector.service.ts:145` |
| `TripleAspectsService.detect` | 3 | `TripleAspectsDetectorService.composeTSquares`, `TripleAspectsDetectorService.composeYods`, `TripleAspectsDetectorService.composeGrandTrines` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/triple-aspects/triple-aspects.service.ts:82` |
| `TripleAspectsService.detectProgressive` | 3 | `TripleAspectsService.filter(…)`, `TripleAspectsService.groupBy(…)`, `TripleAspectsComposerService.pairProgressiveGroup` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/triple-aspects/triple-aspects.service.ts:111` |
| `PhasesEdgesService.getSeparation` | 3 | `EphemerisService.getCoordinateEphemerisByBody`, `MathService.getAngularSeparation`, `PhasesEdgesService.position` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/phases-edges.service.ts:187` |
| `PhasesEdgesService.getVisibility` | 3 | `EphemerisService.getCoordinateEphemerisByBody`, `MathService.normalizeDegrees`, `PhasesEdgesService.longitude` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/phases-edges.service.ts:217` |
| `TwilightsEdgesService.getTwilightBand` | 3 | `EphemerisService.getAzimuthElevationFromEphemeris`, `TwilightsEdgesService.getSunHorizon`, `TwilightsEdgesService.filter(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/modules/edges/twilights-edges.service.ts:62` |
| `MetricExpressionsService.buildMetricExpressionTrees` | 3 | `MetricExpressionsService.map(…)`, `MetricExpressionsService.flatMap(…)`, `MetricExpressionsService.toSorted(…)` | `projects/caelundas/caelundas-cli/src/modules/refresh-metrics/modules/metric-expressions/metric-expressions.service.ts:276` |
| `MetricExpressionsService.sync` | 3 | `MetricExpressionsService.spliceMetricExpressionsMarkdown`, `MetricExpressionsService.read`, `MetricExpressionsCheckError.constructor` | `projects/caelundas/caelundas-cli/src/modules/refresh-metrics/modules/metric-expressions/metric-expressions.service.ts:401` |
| `SkyfieldService.ingest` | 3 | `SkyfieldService.buildSkyfieldRows`, `SkyfieldService.transaction(…)`, `SkyfieldService.reduce(…)` | `projects/caelundas/caelundas-cli/src/modules/skyfield/skyfield.service.ts:296` |
| `SkyfieldService.parseStarCatalog` | 3 | `SkyfieldService.splitCsvLine`, `SkyfieldService.map(…)`, `SkyfieldService.flatMap(…)` | `projects/caelundas/caelundas-cli/src/modules/skyfield/skyfield.service.ts:343` |
| `SkyfieldService.flatMap(…)` | 3 | `SkyfieldService.splitCsvLine`, `SkyfieldService.readCatalogStar`, `SkyfieldService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/skyfield/skyfield.service.ts:354` |
| `SkyfieldService.traceConstellationEdges` | 3 | `SkyfieldService.map(…)`, `SkyfieldService.toSorted(…)`, `SkyfieldService.groupEdges` | `projects/caelundas/caelundas-cli/src/modules/skyfield/skyfield.service.ts:369` |
| `MinorAspectsComposerService.extractAspectComponents` | 3 | `MinorAspectsComposerService.filter(…)`, `MinorAspectsComposerService.find(…)`, `MinorAspectsComposerService.castAspectComponentsToTypes` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/minor-aspects/minor-aspects-composer.service.ts:145` |
| `EphemerisCoordinateService.computeBodyCoordinates` | 2 | `EphemerisConstantsService.getSwissEphemerisConstantForBody`, `EphemerisConstantsService.assertSwissEphemerisResult` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/coordinates/ephemeris-coordinate.service.ts:44` |
| `EphemerisCoordinateService.computeNodeCoordinate` | 2 | `EphemerisCoordinateService.computeLunarPerigeeCoordinate`, `EphemerisCoordinateService.computeRegularNodeCoordinate` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/coordinates/ephemeris-coordinate.service.ts:95` |
| `EphemerisCoordinateService.computeRegularNodeCoordinate` | 2 | `EphemerisConstantsService.assertSwissEphemerisResult`, `MathService.normalizeDegrees` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/coordinates/ephemeris-coordinate.service.ts:110` |
| `EphemerisHorizonService.computeAzimuthElevationForMinute` | 2 | `EphemerisCoordinateService.getTopocentricBodyCoordinates`, `EphemerisHorizonService.computeSemidiameter` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/horizon/ephemeris-horizon.service.ts:70` |
| `EphemerisAggregationService.computeNonNodeBodyMinutes` | 2 | `EphemerisTimeService.generateMinutes`, `EphemerisAggregationService.processNonNodeBodyMinute` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/aggregation/ephemeris-aggregation.service.ts:54` |
| `EphemerisDownloadService.assertEphemerisFilesPresent` | 2 | `EphemerisDownloadService.findMissingEphemerisFiles`, `EphemerisFilesMissingError.constructor` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-download/ephemeris-download.service.ts:74` |
| `EphemerisService.constructor` | 2 | `initializeSwissEphemeris`, `EphemerisDownloadService.resolveEphemerisDirectory` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:42` |
| `EphemerisService.getLongitudesWindow` | 2 | `EphemerisService.getCoordinateFromEphemeris`, `EphemerisService.getTimestamp` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:389` |
| `AspectsUtilitiesService.isPerfective` | 2 | `AspectsUtilitiesService.isSignedOffsetSignChange`, `AspectsUtilitiesService.isPerfectiveByUnsignedAngle` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/utilities/aspects-utilities.service.ts:200` |
| `AspectsUtilitiesService.getActiveAspectBodies` | 2 | `AspectsUtilitiesService.map(…)`, `AspectsUtilitiesService.scanUniqueBodyPairs` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/utilities/aspects-utilities.service.ts:259` |
| `AspectsUtilitiesService.anonymous` | 2 | `AspectsUtilitiesService.computeAngles`, `AspectsUtilitiesService.getAspectPhase` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/utilities/aspects-utilities.service.ts:306` |
| `MajorAspectEventService.buildMajorAspectEvent` | 2 | `MajorAspectEventService.getMajorAspect`, `MajorAspectEventService.assembleMajorAspectEvent` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/major-aspects/major-aspect-event.service.ts:119` |
| `ProgressiveUtilitiesService.boundariesFor` | 2 | `ProgressiveUtilitiesService.uniqBy(…)`, `ProgressiveUtilitiesService.filter(…)` | `projects/caelundas/caelundas-cli/src/modules/progressive/progressive-utilities.service.ts:77` |
| `FactsService.deleteGoneFacts` | 2 | `FactsService.measureDays`, `FactsService.measureTags` | `projects/caelundas/caelundas-cli/src/modules/facts/facts.service.ts:95` |
| `FactsService.upsertFacts` | 2 | `FactsService.measureDays`, `FactsService.measureTags` | `projects/caelundas/caelundas-cli/src/modules/facts/facts.service.ts:244` |
| `map(…)` | 2 | `bodyDisplayName`, `bodyPaths` | `projects/caelundas/caelundas-cli/src/modules/tags/tag-map.constants.ts:231` |
| `map(…)` | 2 | `one`, `map(…)` | `projects/caelundas/caelundas-cli/src/modules/tags/tag-map.constants.ts:310` |
| `flatMap(…)` | 2 | `map(…)`, `flatMap(…)` | `projects/caelundas/caelundas-cli/src/modules/tags/modules/tag-metadata/tag-metadata-parents.constants.ts:38` |
| `flatMap(…)` | 2 | `map(…)`, `bodyPaths` | `projects/caelundas/caelundas-cli/src/modules/tags/modules/tag-metadata/tag-metadata-parents.constants.ts:76` |
| `TagPathsService.durationPaths` | 2 | `TagPathsService.isInstant`, `TagPathsService.findLast(…)` | `projects/caelundas/caelundas-cli/src/modules/tags/modules/tag-paths/tag-paths.service.ts:60` |
| `TagPathsService.ingressPaths` | 2 | `TagPathsService.find(…)`, `TagPathsService.dignityPaths` | `projects/caelundas/caelundas-cli/src/modules/tags/modules/tag-paths/tag-paths.service.ts:99` |
| `TagsService.claimSibling` | 2 | `TagPathsService.tagNodeKey`, `TagsService.claimSlug` | `projects/caelundas/caelundas-cli/src/modules/tags/tags.service.ts:41` |
| `TagsService.claimSlug` | 2 | `TagPathsService.tagSlug`, `TagPathsService.tagNodeKey` | `projects/caelundas/caelundas-cli/src/modules/tags/tags.service.ts:60` |
| `TagsService.readTree` | 2 | `TagPathsService.tagNodeKey`, `TagPathsService.tagEdgeKey` | `projects/caelundas/caelundas-cli/src/modules/tags/tags.service.ts:137` |
| `CalendarEventsService.writeRows` | 2 | `CalendarEventsService.mapWrittenIds`, `CalendarEventsService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/calendar-events.service.ts:111` |
| `CalendarEventsService.refreshMetrics` | 2 | `DatabaseService.refreshViews`, `FactsService.refresh` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/calendar-events.service.ts:184` |
| `BoundarySearchService.clip` | 2 | `BoundarySearchService.getLimit`, `BoundarySearchService.bound` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/boundary-search/boundary-search.service.ts:97` |
| `BoundarySearchService.findBeyondLimit` | 2 | `BoundarySearchService.find`, `BoundarySearchService.getLimit` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/boundary-search/boundary-search.service.ts:143` |
| `BoundarySearchService.withEdgeEvents` | 2 | `BoundarySearchService.map(…)`, `BoundarySearchService.filter(…)` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/boundary-search/boundary-search.service.ts:199` |
| `AspectEdgesService.find(…)` | 2 | `AspectEdgesService.parseBoundary`, `AspectEdgesService.keyOf` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/calculation/aspect-edges.service.ts:74` |
| `AspectEdgesService.completeGroup` | 2 | `AspectEdgesService.toSorted(…)`, `AspectEdgesService.flatMap(…)` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/calculation/aspect-edges.service.ts:144` |
| `AspectEdgesService.flatMap(…)` | 2 | `AspectEdgesService.findEdge`, `AspectEdgesService.buildBoundaryEvent` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/calculation/aspect-edges.service.ts:159` |
| `AspectEdgesService.groupBoundaries` | 2 | `AspectEdgesService.keyOf`, `AspectEdgesService.parseBoundary` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/calculation/aspect-edges.service.ts:222` |
| `AspectsService.applyEventToMap` | 2 | `AspectsService.parseSimpleAspectEvent`, `AspectsService.makeKey` | `projects/caelundas/caelundas-cli/src/modules/aspects/aspects.service.ts:60` |
| `AspectsService.detectProgressive` | 2 | `AspectEdgesService.complete`, `AspectsService.detectCompoundEdges` | `projects/caelundas/caelundas-cli/src/modules/aspects/aspects.service.ts:256` |
| `AnnualSolarCycleEventsService.getAutumnalToVernalEvents` | 2 | `AnnualSolarCycleEventsService.getAutumnEvents`, `AnnualSolarCycleEventsService.getWinterEvents` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/annual-solar-cycle/annual-solar-cycle-events.service.ts:335` |
| `AnnualSolarCycleEventsService.getVernalToAutumnalEvents` | 2 | `AnnualSolarCycleEventsService.getSpringEvents`, `AnnualSolarCycleEventsService.getSummerEvents` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/annual-solar-cycle/annual-solar-cycle-events.service.ts:346` |
| `AnnualSolarCycleService.getAdvancingProgressiveEvents` | 2 | `ProgressiveUtilitiesService.pairProgressiveEvents`, `AnnualSolarCycleService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/annual-solar-cycle/annual-solar-cycle.service.ts:63` |
| `AnnualSolarCycleService.flatMap(…)` | 2 | `AnnualSolarCycleService.indexOf`, `AnnualSolarCycleService.getIntervalEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/annual-solar-cycle/annual-solar-cycle.service.ts:116` |
| `AnnualSolarCycleService.getRetreatingProgressiveEvents` | 2 | `ProgressiveUtilitiesService.pairProgressiveEvents`, `AnnualSolarCycleService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/annual-solar-cycle/annual-solar-cycle.service.ts:141` |
| `AnnualSolarCycleService.detect` | 2 | `AnnualSolarCycleService.getAnnualSolarCycleEvents`, `AnnualSolarCycleService.getSolarApsisEvents` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/annual-solar-cycle/annual-solar-cycle.service.ts:244` |
| `DailyCyclesService.detect` | 2 | `DailyCyclesService.getDailySolarCycleEvents`, `DailyCyclesService.getDailyLunarCycleEvents` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles.service.ts:137` |
| `DailyCyclesService.flatMap(…)` | 2 | `DailyCyclesBuilderService.getMoonUpDurationEvent`, `DailyCyclesBuilderService.getMoonDownDurationEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles.service.ts:165` |
| `EclipseEventService.detectProgressive` | 2 | `EclipseEventService.filter(…)`, `EclipseEventService.getProgressiveEventsForFrame` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/eclipse-event.service.ts:173` |
| `EclipseGeometryService.getEclipseCoordinates` | 2 | `EphemerisService.getDistanceFromEphemeris`, `EclipseGeometryService.coordinate` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/geometry/eclipse-geometry.service.ts:89` |
| `EclipseTopocentricService.continueSolarOccurrence` | 2 | `EclipseTopocentricService.some(…)`, `EclipseTopocentricService.getFirstLocalSolarEclipseType` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/geometry/eclipse-topocentric.service.ts:135` |
| `EclipseTopocentricService.getFirstLocalSolarEclipseType` | 2 | `EclipseTopocentricService.getClosestVisibleApproach`, `EclipseTopocentricService.getLocalSolarEclipseType` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/geometry/eclipse-topocentric.service.ts:201` |
| `EclipseTopocentricService.getSolarVisibilityMargin` | 2 | `EclipseTopocentricService.getVisibilityMargin`, `EclipseGeometryService.getTopocentricSolarContactGeometry` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/geometry/eclipse-topocentric.service.ts:220` |
| `EclipseTopocentricService.getLunarTopocentricPhases` | 2 | `EclipseTopocentricService.getVisiblePhases`, `EclipseTopocentricService.margin` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/geometry/eclipse-topocentric.service.ts:274` |
| `EclipseTopocentricService.margin` | 2 | `EclipseTopocentricService.getVisibilityMargin`, `EclipseGeometryService.getLunarContactGeometry` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/geometry/eclipse-topocentric.service.ts:280` |
| `EclipseClassificationService.getSolarGamma` | 2 | `EclipseClassificationService.getGamma`, `EclipseGeometryService.getSolarContactGeometry` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/calculation/eclipse-classification.service.ts:241` |
| `EclipseCalculationService.buildGeocentricEclipseEvents` | 2 | `EclipseCalculationService.map(…)`, `EclipseCalculationService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/calculation/eclipse-calculation.service.ts:87` |
| `SignTransitsService.findBoundary` | 2 | `BoundarySearchService.find`, `BoundarySearchService.getLimit` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/ingresses/sign-transits.service.ts:47` |
| `SignTransitsService.getEntry` | 2 | `SignTransitsService.getZoneEntry`, `SignTransitsService.signOf` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/ingresses/sign-transits.service.ts:83` |
| `SignTransitsService.getLongitudeAt` | 2 | `EphemerisService.getCoordinateEphemerisByBody`, `EphemerisService.getCoordinateFromEphemeris` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/ingresses/sign-transits.service.ts:105` |
| `SignTransitsService.getSignAt` | 2 | `SignTransitsService.signOf`, `SignTransitsService.getZoneAt` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/ingresses/sign-transits.service.ts:123` |
| `IngressStaysService.buildDecanStay` | 2 | `IngressStaysService.pickZone`, `bodyDisplayName` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/ingresses/ingress-stays.service.ts:54` |
| `IngressStaysService.buildHalfStay` | 2 | `IngressStaysService.pickZone`, `bodyDisplayName` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/ingresses/ingress-stays.service.ts:78` |
| `IngressStaysService.map(…)` | 2 | `IngressStaysService.buildDecanStay`, `IngressStaysService.buildHalfStay` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/ingresses/ingress-stays.service.ts:185` |
| `IngressesComposerService.getSign` | 2 | `IngressesComposerService.find(…)`, `objectEntries` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/ingresses/ingresses-composer.service.ts:76` |
| `IngressesComposerService.buildProgressiveSpansForBody` | 2 | `IngressesComposerService.sortBy(…)`, `IngressesComposerService.getSignIngressDurationEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/ingresses/ingresses-composer.service.ts:181` |
| `IngressesComposerService.buildSignIngressEvent` | 2 | `IngressesComposerService.buildSignEntryEvent`, `IngressesComposerService.getSign` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/ingresses/ingresses-composer.service.ts:232` |
| `IngressesComposerService.resolveDecan` | 2 | `IngressesComposerService.getDecan`, `isDecan` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/ingresses/ingresses-composer.service.ts:426` |
| `IngressesService.getSign` | 2 | `IngressesService.find(…)`, `objectEntries` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/ingresses/ingresses.service.ts:75` |
| `IngressesService.flatMap(…)` | 2 | `IngressesService.buildWindowSpansForBody`, `bodyDisplayName` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/ingresses/ingresses.service.ts:193` |
| `MonthlyLunarCycleService.getLunarPhases` | 2 | `MonthlyLunarCycleService.getElongationWindow`, `MonthlyLunarCycleService.filter(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/monthly-lunar-cycle/monthly-lunar-cycle.service.ts:171` |
| `MonthlyLunarCycleService.detect` | 2 | `MonthlyLunarCycleService.map(…)`, `MonthlyLunarCycleService.getLunarPhases` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/monthly-lunar-cycle/monthly-lunar-cycle.service.ts:266` |
| `ElongationSpansService.detectProgressive` | 2 | `ElongationSpansService.flatMap(…)`, `ElongationSpansService.flatMap(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/modules/elongation/elongation-spans.service.ts:65` |
| `PhaseCalculationService.isEasternBrightest` | 2 | `PhaseCalculationService.isEastern`, `PhaseCalculationService.isBrightest` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/modules/calculation/phase-calculation.service.ts:268` |
| `PhaseCalculationService.isEasternElongation` | 2 | `PhaseCalculationService.isElongation`, `PhaseCalculationService.isEastern` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/modules/calculation/phase-calculation.service.ts:275` |
| `PhaseCalculationService.isElongation` | 2 | `MathService.isMaximum`, `PhaseCalculationService.getElongationAngle` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/modules/calculation/phase-calculation.service.ts:282` |
| `PhaseCalculationService.isEveningRise` | 2 | `PhaseCalculationService.isEvening`, `PhaseCalculationService.isRise` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/modules/calculation/phase-calculation.service.ts:309` |
| `PhaseCalculationService.isEveningSet` | 2 | `PhaseCalculationService.isEvening`, `PhaseCalculationService.isSet` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/modules/calculation/phase-calculation.service.ts:316` |
| `PhaseCalculationService.isMorningRise` | 2 | `PhaseCalculationService.isMorning`, `PhaseCalculationService.isRise` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/modules/calculation/phase-calculation.service.ts:330` |
| `PhaseCalculationService.isMorningSet` | 2 | `PhaseCalculationService.isMorning`, `PhaseCalculationService.isSet` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/modules/calculation/phase-calculation.service.ts:337` |
| `PhaseCalculationService.isWesternBrightest` | 2 | `PhaseCalculationService.isWestern`, `PhaseCalculationService.isBrightest` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/modules/calculation/phase-calculation.service.ts:419` |
| `PhaseCalculationService.isWesternElongation` | 2 | `PhaseCalculationService.isElongation`, `PhaseCalculationService.isWestern` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/modules/calculation/phase-calculation.service.ts:426` |
| `MartianPhaseService.getMartianPhaseEvents` | 2 | `PhaseCalculationService.gatherPhaseParameters`, `MartianPhaseService.detectMartianPhases` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/modules/martian/martian-phase.service.ts:107` |
| `MercurianPhaseService.getMercurianPhaseProgressiveEvents` | 2 | `MercurianPhaseService.getMercurianMorningProgressiveEvents`, `MercurianPhaseService.getMercurianEveningProgressiveEvents` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/modules/mercurian/mercurian-phase.service.ts:214` |
| `VenusianPhaseService.getVenusianPhaseProgressiveEvents` | 2 | `VenusianPhaseService.getVenusianMorningProgressiveEvents`, `VenusianPhaseService.getVenusianEveningProgressiveEvents` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/modules/venusian/venusian-phase.service.ts:225` |
| `RetrogradesService.detectBodyStations` | 2 | `RetrogradesService.map(…)`, `RetrogradesService.getStationDirections` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/retrogrades/retrogrades.service.ts:69` |
| `RetrogradesService.getEdgeStations` | 2 | `RetrogradesService.findStation`, `RetrogradesService.flatMap(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/retrogrades/retrogrades.service.ts:143` |
| `RetrogradesService.getStationEvent` | 2 | `bodyDisplayName`, `capitalize` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/retrogrades/retrogrades.service.ts:260` |
| `RetrogradesService.isDirect` | 2 | `RetrogradesService.every(…)`, `RetrogradesService.every(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/retrogrades/retrogrades.service.ts:285` |
| `RetrogradesService.isRetrograde` | 2 | `RetrogradesService.every(…)`, `RetrogradesService.every(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/retrogrades/retrogrades.service.ts:315` |
| `RetrogradesService.scanForStation` | 2 | `EphemerisService.getCoordinateEphemerisByBody`, `RetrogradesService.getStationDirections` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/retrogrades/retrogrades.service.ts:372` |
| `RetrogradesService.detectProgressive` | 2 | `RetrogradesService.filter(…)`, `RetrogradesService.flatMap(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/retrogrades/retrogrades.service.ts:446` |
| `TwilightsComposerService.pairAndBuild` | 2 | `ProgressiveUtilitiesService.pairProgressiveEvents`, `TwilightsComposerService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/twilights-composer.service.ts:114` |
| `TwilightsService.detect` | 2 | `TwilightsDetectorService.getSunElevations`, `TwilightsDetectorService.buildTwilightTransitionEvents` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/twilights.service.ts:118` |
| `PerfectiveService.detectByDay` | 2 | `DatetimeService.generateDates`, `PerfectiveService.detectDayEvents` | `projects/caelundas/caelundas-cli/src/modules/perfective/perfective.service.ts:262` |
| `AspectGraphService.findBodiesWithAspectTo` | 2 | `AspectGraphService.map(…)`, `AspectGraphService.filter(…)` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/calculation/aspect-graph.service.ts:48` |
| `AspectGraphService.groupAspectsByType` | 2 | `AspectGraphService.groupByToMap(…)`, `groupByToMap` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/calculation/aspect-graph.service.ts:67` |
| `AspectEventFormattingService.assembleSimpleAspectEvent` | 2 | `bodyDisplayName`, `AspectEventFormattingService.resolveAspectPhaseDetails` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/formatting/aspect-event-formatting.service.ts:66` |
| `AspectEventFormattingService.buildProgressiveCompoundEvent` | 2 | `AspectEventFormattingService.spanTitle`, `AspectEventFormattingService.filter(…)` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/formatting/aspect-event-formatting.service.ts:123` |
| `MinorAspectsService.buildMinorAspectEvent` | 2 | `MinorAspectsService.getMinorAspect`, `MinorAspectsEventService.assembleMinorAspectEvent` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/minor-aspects/minor-aspects.service.ts:126` |
| `QuadrupleAspectsBaseService.buildProgressiveEvent` | 2 | `QuadrupleAspectsBaseService.filter(…)`, `AspectEventFormattingService.spanTitle` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/quadruple-aspects/quadruple-aspects-base.service.ts:60` |
| `QuadrupleAspectsBaseService.findGrandTrines` | 2 | `QuadrupleAspectsBaseService.checkTrineTriple`, `AspectGraphService.canonicalBodyOrder` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/quadruple-aspects/quadruple-aspects-base.service.ts:230` |
| `QuadrupleAspectsBaseService.makeProgressiveGroupKey` | 2 | `QuadrupleAspectsBaseService.filter(…)`, `QuadrupleAspectsBaseService.find(…)` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/quadruple-aspects/quadruple-aspects-base.service.ts:349` |
| `QuadrupleAspectsBaseService.verifyGrandCrossSquares` | 2 | `QuadrupleAspectsBaseService.filter(…)`, `QuadrupleAspectsBaseService.haveAspect` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/quadruple-aspects/quadruple-aspects-base.service.ts:405` |
| `QuadrupleAspectsComposerService.collectKiteEventsForGrandTrine` | 2 | `QuadrupleAspectsComposerService.filter(…)`, `QuadrupleAspectsComposerService.tryBuildKite` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/quadruple-aspects/quadruple-aspects-composer.service.ts:77` |
| `QuadrupleAspectsComposerService.resolveGrandCrossEvent` | 2 | `AspectCalculationSupportService.determineCompoundPhaseFromSnapshots`, `QuadrupleAspectsBaseService.getQuadrupleAspectEvent` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/quadruple-aspects/quadruple-aspects-composer.service.ts:232` |
| `QuadrupleAspectsComposerService.resolveKiteEvent` | 2 | `AspectCalculationSupportService.determineCompoundPhaseFromSnapshots`, `QuadrupleAspectsBaseService.getQuadrupleAspectEvent` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/quadruple-aspects/quadruple-aspects-composer.service.ts:274` |
| `QuadrupleAspectsService.detect` | 2 | `QuadrupleAspectsComposerService.composeGrandCrosses`, `QuadrupleAspectsComposerService.composeKites` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/quadruple-aspects/quadruple-aspects.service.ts:36` |
| `QuintupleAspectsComposerService.buildQuintupleEventFromParameters` | 2 | `QuintupleAspectsComposerService.buildQuintupleAspectSummary`, `QuintupleAspectsComposerService.buildQuintupleAspectTags` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/quintuple-aspects/quintuple-aspects-composer.service.ts:158` |
| `QuintupleAspectsComposerService.countUniqueQuintilePairs` | 2 | `QuintupleAspectsComposerService.map(…)`, `QuintupleAspectsComposerService.filter(…)` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/quintuple-aspects/quintuple-aspects-composer.service.ts:227` |
| `QuintupleAspectsComposerService.groupAspectsByType` | 2 | `QuintupleAspectsComposerService.groupByToMap(…)`, `groupByToMap` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/quintuple-aspects/quintuple-aspects-composer.service.ts:307` |
| `QuintupleAspectsComposerService.groupQuintupleEventsByKey` | 2 | `QuintupleAspectsComposerService.filter(…)`, `QuintupleAspectsComposerService.groupBy(…)` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/quintuple-aspects/quintuple-aspects-composer.service.ts:314` |
| `QuintupleAspectsComposerService.groupBy(…)` | 2 | `QuintupleAspectsComposerService.filter(…)`, `QuintupleAspectsComposerService.find(…)` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/quintuple-aspects/quintuple-aspects-composer.service.ts:321` |
| `SextupleAspectsComposerService.buildSextupleEventFromParameters` | 2 | `SextupleAspectsComposerService.buildSextupleAspectSummary`, `SextupleAspectsComposerService.buildSextupleAspectTags` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/sextuple-aspects/sextuple-aspects-composer.service.ts:173` |
| `SextupleAspectsComposerService.findGrandTrinePairs` | 2 | `SextupleAspectsComposerService.getGrandTrineNeighbors`, `SextupleAspectsComposerService.forEach(…)` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/sextuple-aspects/sextuple-aspects-composer.service.ts:241` |
| `SextupleAspectsComposerService.groupAspectsByType` | 2 | `SextupleAspectsComposerService.groupByToMap(…)`, `groupByToMap` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/sextuple-aspects/sextuple-aspects-composer.service.ts:369` |
| `SextupleAspectsComposerService.groupSextupleEventsByKey` | 2 | `SextupleAspectsComposerService.filter(…)`, `SextupleAspectsComposerService.groupBy(…)` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/sextuple-aspects/sextuple-aspects-composer.service.ts:376` |
| `SextupleAspectsComposerService.groupBy(…)` | 2 | `SextupleAspectsComposerService.filter(…)`, `SextupleAspectsComposerService.find(…)` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/sextuple-aspects/sextuple-aspects-composer.service.ts:383` |
| `SextupleAspectsService.pruneHexagramCandidates` | 2 | `SextupleAspectsService.map(…)`, `SextupleAspectsService.filter(…)` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/sextuple-aspects/sextuple-aspects.service.ts:154` |
| `SpecialtyAspectsService.detectBodyPairEvent` | 2 | `SpecialtyAspectsService.detectBodyPairLongitudes`, `SpecialtyAspectsService.buildSpecialtyAspectEvent` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/specialty-aspects/specialty-aspects.service.ts:64` |
| `SpecialtyAspectsService.buildSpecialtyAspectEvent` | 2 | `SpecialtyAspectsService.getSpecialtyAspect`, `SpecialtyAspectsEventService.assembleSpecialtyAspectEvent` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/specialty-aspects/specialty-aspects.service.ts:147` |
| `StelliumService.createStelliumEvent` | 2 | `StelliumService.map(…)`, `StelliumService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/stellium/stellium.service.ts:105` |
| `StelliumService.missingFrom` | 2 | `StelliumService.map(…)`, `StelliumService.filter(…)` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/stellium/stellium.service.ts:228` |
| `StelliumService.stelliumGroupKey` | 2 | `StelliumService.filter(…)`, `StelliumService.find(…)` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/stellium/stellium.service.ts:240` |
| `TripleAspectsComposerService.flatMap(…)` | 2 | `TripleAspectsComposerService.find(…)`, `TripleAspectsComposerService.buildProgressiveEvent` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/triple-aspects/triple-aspects-composer.service.ts:357` |
| `TripleAspectsService.findBodiesWithAspectTo` | 2 | `TripleAspectsService.map(…)`, `TripleAspectsService.filter(…)` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/triple-aspects/triple-aspects.service.ts:36` |
| `TripleAspectsService.groupAspectsByType` | 2 | `TripleAspectsService.groupByToMap(…)`, `groupByToMap` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/triple-aspects/triple-aspects.service.ts:55` |
| `AnnualSolarCycleEdgesService.detectApsisAt` | 2 | `AnnualSolarCycleService.getSolarApsisEvents`, `AnnualSolarCycleEdgesService.getSunDistance` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/annual-solar-cycle/annual-solar-cycle-edges.service.ts:49` |
| `AnnualSolarCycleEdgesService.detectPointAt` | 2 | `AnnualSolarCycleService.getAnnualSolarCycleEvents`, `EphemerisService.getCoordinateEphemerisByBody` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/annual-solar-cycle/annual-solar-cycle-edges.service.ts:57` |
| `AnnualSolarCycleEdgesService.getSunLongitude` | 2 | `EphemerisService.getCoordinateFromEphemeris`, `EphemerisService.getCoordinateEphemerisByBody` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/annual-solar-cycle/annual-solar-cycle-edges.service.ts:84` |
| `AnnualSolarCycleEdgesService.findEdgeEvents` | 2 | `BoundarySearchService.findEdgeEvents`, `AnnualSolarCycleEdgesService.sliceOf` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/annual-solar-cycle/annual-solar-cycle-edges.service.ts:103` |
| `AnnualSolarCycleEdgesService.stateAt` | 2 | `EphemerisService.getDistanceSpeedFromEphemeris`, `AnnualSolarCycleEdgesService.getSunDistance` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/annual-solar-cycle/annual-solar-cycle-edges.service.ts:124` |
| `DailyCyclesEdgesService.detectAt` | 2 | `DailyCyclesService.getDailyLunarCycleEvents`, `DailyCyclesEdgesService.getMoonHorizon` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles-edges.service.ts:69` |
| `DailyCyclesEdgesService.stateAt` | 2 | `DailyCyclesBuilderService.getHorizonClearanceWindow`, `DailyCyclesEdgesService.getMoonHorizon` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles-edges.service.ts:76` |
| `EclipsesEdgesService.detectOver` | 2 | `EphemerisService.computeAllEphemerides`, `EclipsesService.detect` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/eclipses-edges.service.ts:50` |
| `MonthlyLunarCycleEdgesService.detectApsisAt` | 2 | `MonthlyLunarCycleEdgesService.getMoonDistance`, `MonthlyLunarCycleService.detectApsides` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/monthly-lunar-cycle/monthly-lunar-cycle-edges.service.ts:49` |
| `MonthlyLunarCycleEdgesService.detectPhaseAt` | 2 | `EphemerisService.getCoordinateEphemerisByBody`, `MonthlyLunarCycleService.detect` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/monthly-lunar-cycle/monthly-lunar-cycle-edges.service.ts:59` |
| `MonthlyLunarCycleEdgesService.getElongation` | 2 | `EphemerisService.getCoordinateEphemerisByBody`, `MonthlyLunarCycleEdgesService.longitude` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/monthly-lunar-cycle/monthly-lunar-cycle-edges.service.ts:78` |
| `MonthlyLunarCycleEdgesService.stateAt` | 2 | `EphemerisService.getDistanceSpeedFromEphemeris`, `MonthlyLunarCycleEdgesService.getMoonDistance` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/monthly-lunar-cycle/monthly-lunar-cycle-edges.service.ts:129` |
| `PhasesEdgesService.flatMap(…)` | 2 | `BoundarySearchService.findEdgeEvents`, `PhasesEdgesService.flatMap(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/phases-edges.service.ts:249` |
| `TwilightsEdgesService.detectAt` | 2 | `TwilightsService.detect`, `TwilightsEdgesService.getSunHorizon` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/modules/edges/twilights-edges.service.ts:80` |
| `MetricExpressionsService.entriesOf` | 2 | `MetricExpressionsService.labelOf`, `MetricExpressionsService.forEach(…)` | `projects/caelundas/caelundas-cli/src/modules/refresh-metrics/modules/metric-expressions/metric-expressions.service.ts:64` |
| `MetricExpressionsService.entriesOfMetric` | 2 | `MetricExpressionsService.labelOf`, `MetricExpressionsService.entriesOf` | `projects/caelundas/caelundas-cli/src/modules/refresh-metrics/modules/metric-expressions/metric-expressions.service.ts:93` |
| `MetricExpressionsService.flatMap(…)` | 2 | `metricExpressionsMissingMessage`, `MetricExpressionsService.nodeOf` | `projects/caelundas/caelundas-cli/src/modules/refresh-metrics/modules/metric-expressions/metric-expressions.service.ts:296` |
| `MetricExpressionsService.map(…)` | 2 | `MetricExpressionsService.unitSlug`, `MetricExpressionsService.infixOf` | `projects/caelundas/caelundas-cli/src/modules/refresh-metrics/modules/metric-expressions/metric-expressions.service.ts:348` |
| `MetricExpressionsService.flatMap(…)` | 2 | `MetricExpressionsService.renderFlowchart`, `MetricExpressionsService.filter(…)` | `projects/caelundas/caelundas-cli/src/modules/refresh-metrics/modules/metric-expressions/metric-expressions.service.ts:355` |
| `MetricExpressionsService.spliceMetricExpressionsMarkdown` | 2 | `MetricExpressionsService.renderMetricExpressionsBlock`, `MetricExpressionsAnchorError.constructor` | `projects/caelundas/caelundas-cli/src/modules/refresh-metrics/modules/metric-expressions/metric-expressions.service.ts:372` |
| `MetricExpressionsCommand.run` | 2 | `MetricExpressionsOptionError.constructor`, `MetricExpressionsService.sync` | `projects/caelundas/caelundas-cli/src/modules/refresh-metrics/modules/metric-expressions/metric-expressions.command.ts:64` |
| `SkyfieldService.readCatalogStar` | 2 | `SkyfieldService.some(…)`, `SkyfieldService.roundStar` | `projects/caelundas/caelundas-cli/src/modules/skyfield/skyfield.service.ts:131` |
| `SkyfieldCommand.run` | 2 | `SkyfieldService.ingest`, `SkyfieldCommand.requireFiles` | `projects/caelundas/caelundas-cli/src/modules/skyfield/skyfield.command.ts:91` |
| `MinorAspectsComposerService.assembleMinorAspectEvent` | 2 | `bodyDisplayName`, `MinorAspectsComposerService.resolvePhaseDetails` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/minor-aspects/minor-aspects-composer.service.ts:60` |
| `MinorAspectsComposerService.buildGroupKey` | 2 | `MinorAspectsComposerService.filter(…)`, `MinorAspectsComposerService.find(…)` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/minor-aspects/minor-aspects-composer.service.ts:99` |
| `MinorAspectsComposerService.castAspectComponentsToTypes` | 2 | `isMinorAspect`, `isBody` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/minor-aspects/minor-aspects-composer.service.ts:119` |
| `SpecialtyAspectsComposerService.extractAspectBodiesFromTags` | 2 | `SpecialtyAspectsComposerService.filter(…)`, `SpecialtyAspectsComposerService.find(…)` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/specialty-aspects/specialty-aspects-composer.service.ts:86` |
| `SpecialtyAspectsComposerService.extractTypedAspectValues` | 2 | `isSpecialtyAspect`, `isBody` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/specialty-aspects/specialty-aspects-composer.service.ts:114` |
| `SpecialtyAspectsComposerService.getSpecialtyAspectProgressiveEvent` | 2 | `SpecialtyAspectsComposerService.extractAspectBodiesFromTags`, `SpecialtyAspectsComposerService.extractTypedAspectValues` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/specialty-aspects/specialty-aspects-composer.service.ts:158` |
| `SpecialtyAspectsComposerService.specialtyAspectGroupKey` | 2 | `SpecialtyAspectsComposerService.filter(…)`, `SpecialtyAspectsComposerService.find(…)` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/specialty-aspects/specialty-aspects-composer.service.ts:225` |
| `map(…)` | 1 | `bodyDisplayName` | `projects/caelundas/caelundas-cli/src/modules/caelundas/caelundas.types.ts:295` |
| `EphemerisConstantsService.assertSwissEphemerisResult` | 1 | `EphemerisUnavailableError.constructor` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/constants-lookup/ephemeris-constants.service.ts:46` |
| `MathService.getAngle` | 1 | `MathService.normalizeDegrees` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/math/math.service.ts:57` |
| `MathService.getCombinations` | 1 | `MathService.combine` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/math/math.service.ts:93` |
| `EphemerisCoordinateService.computeLunarPerigeeCoordinate` | 1 | `MathService.normalizeDegrees` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/coordinates/ephemeris-coordinate.service.ts:72` |
| `EphemerisCoordinateService.computeBodyCoordinate` | 1 | `EphemerisCoordinateService.getBodyCoordinatesWithDistance` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/coordinates/ephemeris-coordinate.service.ts:142` |
| `EphemerisCoordinateService.getBodyCoordinatesWithDistance` | 1 | `EphemerisCoordinateService.computeBodyCoordinates` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/coordinates/ephemeris-coordinate.service.ts:205` |
| `EphemerisCoordinateService.getTopocentricBodyCoordinates` | 1 | `EphemerisCoordinateService.computeBodyCoordinates` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/coordinates/ephemeris-coordinate.service.ts:221` |
| `EphemerisPhenomenaService.computePhenoForBodyMinute` | 1 | `EphemerisConstantsService.assertSwissEphemerisResult` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/phenomena/ephemeris-phenomena.service.ts:83` |
| `EphemerisPhenomenaService.computePhenoForMinute` | 1 | `EphemerisPhenomenaService.computePhenoForBodyMinute` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/phenomena/ephemeris-phenomena.service.ts:120` |
| `EphemerisAggregationService.entriesToEphemerides` | 1 | `typedFromEntries` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/aggregation/ephemeris-aggregation.service.ts:239` |
| `EphemerisDownloadService.findMissingEphemerisFiles` | 1 | `EphemerisDownloadService.filter(…)` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-download/ephemeris-download.service.ts:113` |
| `EphemerisDownloadService.filter(…)` | 1 | `EphemerisDownloadService.isEphemerisFilePresent` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-download/ephemeris-download.service.ts:115` |
| `EphemerisService.getTimestamp` | 1 | `EphemerisTimeService.toEphemerisTimestamp` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:99` |
| `EphemerisService.getEphemerides` | 1 | `EphemerisService.computeAllEphemerides` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:325` |
| `EphemerisService.verifyFiles` | 1 | `EphemerisDownloadService.assertEphemerisFilesPresent` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:453` |
| `AspectCalculationSupportService.determineCompoundPhaseFromSnapshots` | 1 | `AspectCalculationSupportService.filterByBodies` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/calculation/aspect-calculation-support.service.ts:40` |
| `AspectCalculationSupportService.filterByBodies` | 1 | `AspectCalculationSupportService.filter(…)` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/calculation/aspect-calculation-support.service.ts:55` |
| `AspectCalculationSupportService.getLongitudesWindowForBody` | 1 | `EphemerisService.getLongitudesWindow` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/calculation/aspect-calculation-support.service.ts:82` |
| `AspectsUtilitiesService.scanUniqueBodyPairsAtMinute` | 1 | `AspectsUtilitiesService.scanUniqueBodyPairs` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/utilities/aspects-utilities.service.ts:99` |
| `AspectsUtilitiesService.computeAngles` | 1 | `MathService.getAngle` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/utilities/aspects-utilities.service.ts:131` |
| `AspectsUtilitiesService.getAspectPhase` | 1 | `AspectsUtilitiesService.isPerfective` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/utilities/aspects-utilities.service.ts:160` |
| `AspectsUtilitiesService.getSignedOffset` | 1 | `MathService.normalizeDegrees` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/utilities/aspects-utilities.service.ts:186` |
| `AspectsUtilitiesService.isSignedOffsetSignChange` | 1 | `AspectsUtilitiesService.getSignedOffset` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/utilities/aspects-utilities.service.ts:232` |
| `AspectsUtilitiesService.getValue` | 1 | `AspectsUtilitiesService.find(…)` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/utilities/aspects-utilities.service.ts:281` |
| `AspectsUtilitiesService.find(…)` | 1 | `AspectsUtilitiesService.every(…)` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/utilities/aspects-utilities.service.ts:285` |
| `AspectsUtilitiesService.every(…)` | 1 | `AspectsUtilitiesService.isAspect` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/utilities/aspects-utilities.service.ts:286` |
| `AspectsUtilitiesService.isAspect` | 1 | `MathService.getAngle` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/utilities/aspects-utilities.service.ts:322` |
| `MajorAspectEventService.assembleMajorAspectEvent` | 1 | `MajorAspectEventService.buildAspectEventParts` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/major-aspects/major-aspect-event.service.ts:52` |
| `MajorAspectEventService.buildAspectEventParts` | 1 | `bodyDisplayName` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/major-aspects/major-aspect-event.service.ts:82` |
| `MajorAspectEventService.getMajorAspect` | 1 | `AspectsUtilitiesService.isAspect` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/major-aspects/major-aspect-event.service.ts:154` |
| `ProgressiveAspectService.map(…)` | 1 | `bodyDisplayName` | `projects/caelundas/caelundas-cli/src/modules/progressive/progressive-aspect.service.ts:43` |
| `ProgressiveAspectService.buildSimpleAspectFamilyProgressiveEvents` | 1 | `ProgressiveAspectService.buildProgressiveAspectEvents` | `projects/caelundas/caelundas-cli/src/modules/progressive/progressive-aspect.service.ts:134` |
| `ProgressiveAspectService.createSimpleAspectProgressiveEvent` | 1 | `ProgressiveAspectService.extractTypedAspectParts` | `projects/caelundas/caelundas-cli/src/modules/progressive/progressive-aspect.service.ts:174` |
| `ProgressiveAspectService.map(…)` | 1 | `bodyDisplayName` | `projects/caelundas/caelundas-cli/src/modules/progressive/progressive-aspect.service.ts:236` |
| `ProgressiveAspectService.extractTypedAspectPartsOrThrow` | 1 | `ProgressiveAspectService.extractTypedAspectParts` | `projects/caelundas/caelundas-cli/src/modules/progressive/progressive-aspect.service.ts:275` |
| `ProgressiveUtilitiesService.pairInStartOrder` | 1 | `ProgressiveUtilitiesService.byStart` | `projects/caelundas/caelundas-cli/src/modules/progressive/progressive-utilities.service.ts:33` |
| `ProgressiveUtilitiesService.pairProgressiveEvents` | 1 | `ProgressiveUtilitiesService.pairInStartOrder` | `projects/caelundas/caelundas-cli/src/modules/progressive/progressive-utilities.service.ts:96` |
| `MajorAspectProgressiveService.getAspectGroupKey` | 1 | `ProgressiveAspectService.buildAspectGroupKeyFromTags` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/major-aspects/major-aspect-progressive.service.ts:35` |
| `MajorAspectProgressiveService.getMajorAspectProgressiveEvent` | 1 | `ProgressiveAspectService.createSimpleAspectProgressiveEvent` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/major-aspects/major-aspect-progressive.service.ts:46` |
| `MajorAspectProgressiveService.castAspectPartsToTypes` | 1 | `ProgressiveAspectService.extractTypedAspectPartsOrThrow` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/major-aspects/major-aspect-progressive.service.ts:66` |
| `MajorAspectProgressiveService.detectProgressive` | 1 | `ProgressiveAspectService.buildSimpleAspectFamilyProgressiveEvents` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/major-aspects/major-aspect-progressive.service.ts:92` |
| `MajorAspectProgressiveService.getAspectGroupKey` | 1 | `MajorAspectProgressiveService.getAspectGroupKey` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/major-aspects/major-aspect-progressive.service.ts:97` |
| `MajorAspectProgressiveService.getProgressiveEvent` | 1 | `MajorAspectProgressiveService.getMajorAspectProgressiveEvent` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/major-aspects/major-aspect-progressive.service.ts:98` |
| `MajorAspectProgressiveService.pairProgressiveEvents` | 1 | `ProgressiveUtilitiesService.pairProgressiveEvents` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/major-aspects/major-aspect-progressive.service.ts:100` |
| `MajorAspectProgressiveService.processAspectGroup` | 1 | `ProgressiveAspectService.buildSimpleAspectFamilyProgressiveEvents` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/major-aspects/major-aspect-progressive.service.ts:114` |
| `MajorAspectProgressiveService.getProgressiveEvent` | 1 | `MajorAspectProgressiveService.getMajorAspectProgressiveEvent` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/major-aspects/major-aspect-progressive.service.ts:124` |
| `MajorAspectProgressiveService.pairProgressiveEvents` | 1 | `ProgressiveUtilitiesService.pairProgressiveEvents` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/major-aspects/major-aspect-progressive.service.ts:126` |
| `MajorAspectsService.constructor` | 1 | `AspectsUtilitiesService.getIsAspect` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/major-aspects/major-aspects.service.ts:37` |
| `MajorAspectsService.detectPhaseFromWindows` | 1 | `AspectsUtilitiesService.detectPhaseFromWindows` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/major-aspects/major-aspects.service.ts:98` |
| `MajorAspectsService.getLongitudesWindowForBody` | 1 | `AspectCalculationSupportService.getLongitudesWindowForBody` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/major-aspects/major-aspects.service.ts:112` |
| `MajorAspectsService.buildMajorAspectEvent` | 1 | `MajorAspectEventService.buildMajorAspectEvent` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/major-aspects/major-aspects.service.ts:128` |
| `MajorAspectsService.detect` | 1 | `AspectsUtilitiesService.scanUniqueBodyPairsAtMinute` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/major-aspects/major-aspects.service.ts:142` |
| `MajorAspectsService.detect` | 1 | `MajorAspectsService.detectAspectForBodyPair` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/major-aspects/major-aspects.service.ts:149` |
| `MajorAspectsService.detectActive` | 1 | `AspectsUtilitiesService.getActiveAspectBodies` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/major-aspects/major-aspects.service.ts:159` |
| `MajorAspectsService.getLongitudesWindow` | 1 | `MajorAspectsService.getLongitudesWindowForBody` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/major-aspects/major-aspects.service.ts:164` |
| `MajorAspectsService.detectProgressive` | 1 | `MajorAspectProgressiveService.detectProgressive` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/major-aspects/major-aspects.service.ts:176` |
| `MajorAspectsService.getMajorAspect` | 1 | `MajorAspectEventService.getMajorAspect` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/major-aspects/major-aspects.service.ts:183` |
| `FactsService.deleteUnwantedFilters` | 1 | `FactsService.wanted` | `projects/caelundas/caelundas-cli/src/modules/facts/facts.service.ts:130` |
| `FactsService.measureDays` | 1 | `FactsService.measured` | `projects/caelundas/caelundas-cli/src/modules/facts/facts.service.ts:187` |
| `FactsService.measureTags` | 1 | `FactsService.measured` | `projects/caelundas/caelundas-cli/src/modules/facts/facts.service.ts:205` |
| `flatMap(…)` | 1 | `map(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/ingresses/ingresses.constants.ts:52` |
| `flatMap(…)` | 1 | `map(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/ingresses/ingresses.constants.ts:57` |
| `bodyPaths` | 1 | `bodyDisplayName` | `projects/caelundas/caelundas-cli/src/modules/tags/tag-map.functions.ts:18` |
| `mapClasses` | 1 | `flatMap(…)` | `projects/caelundas/caelundas-cli/src/modules/tags/tag-map.functions.ts:25` |
| `mapEach` | 1 | `map(…)` | `projects/caelundas/caelundas-cli/src/modules/tags/tag-map.functions.ts:49` |
| `map(…)` | 1 | `one` | `projects/caelundas/caelundas-cli/src/modules/tags/tag-map.functions.ts:54` |
| `mapNone` | 1 | `map(…)` | `projects/caelundas/caelundas-cli/src/modules/tags/tag-map.functions.ts:62` |
| `mapPlanetaryPhases` | 1 | `map(…)` | `projects/caelundas/caelundas-cli/src/modules/tags/tag-map.functions.ts:71` |
| `map(…)` | 1 | `bodyDisplayName` | `projects/caelundas/caelundas-cli/src/modules/tags/tag-map.constants.ts:53` |
| `map(…)` | 1 | `natureAndHarmonicPaths` | `projects/caelundas/caelundas-cli/src/modules/tags/tag-map.constants.ts:135` |
| `map(…)` | 1 | `natureAndHarmonicPaths` | `projects/caelundas/caelundas-cli/src/modules/tags/tag-map.constants.ts:166` |
| `map(…)` | 1 | `signPaths` | `projects/caelundas/caelundas-cli/src/modules/tags/tag-map.constants.ts:237` |
| `map(…)` | 1 | `one` | `projects/caelundas/caelundas-cli/src/modules/tags/tag-map.constants.ts:250` |
| `map(…)` | 1 | `one` | `projects/caelundas/caelundas-cli/src/modules/tags/tag-map.constants.ts:320` |
| `flatMap(…)` | 1 | `natureAndHarmonicPaths` | `projects/caelundas/caelundas-cli/src/modules/tags/modules/tag-metadata/tag-metadata-parents.constants.ts:46` |
| `map(…)` | 1 | `signPaths` | `projects/caelundas/caelundas-cli/src/modules/tags/modules/tag-metadata/tag-metadata-parents.constants.ts:64` |
| `flatMap(…)` | 1 | `map(…)` | `projects/caelundas/caelundas-cli/src/modules/tags/modules/tag-metadata/tag-metadata-parents.constants.ts:69` |
| `map(…)` | 1 | `natureAndHarmonicPaths` | `projects/caelundas/caelundas-cli/src/modules/tags/modules/tag-metadata/tag-metadata-parents.constants.ts:70` |
| `TagPathsService.map(…)` | 1 | `bodyFromDisplayName` | `projects/caelundas/caelundas-cli/src/modules/tags/modules/tag-paths/tag-paths.service.ts:38` |
| `TagPathsService.find(…)` | 1 | `isSign` | `projects/caelundas/caelundas-cli/src/modules/tags/modules/tag-paths/tag-paths.service.ts:42` |
| `TagPathsService.eclipsePaths` | 1 | `TagPathsService.findRawTag` | `projects/caelundas/caelundas-cli/src/modules/tags/modules/tag-paths/tag-paths.service.ts:72` |
| `TagPathsService.findRawTag` | 1 | `TagPathsService.find(…)` | `projects/caelundas/caelundas-cli/src/modules/tags/modules/tag-paths/tag-paths.service.ts:89` |
| `TagPathsService.map(…)` | 1 | `TagPathsService.tagPathKey` | `projects/caelundas/caelundas-cli/src/modules/tags/modules/tag-paths/tag-paths.service.ts:139` |
| `TagPathsService.filter(…)` | 1 | `TagPathsService.some(…)` | `projects/caelundas/caelundas-cli/src/modules/tags/modules/tag-paths/tag-paths.service.ts:144` |
| `TagPathsService.flatMap(…)` | 1 | `TagPathsService.mapRawTag` | `projects/caelundas/caelundas-cli/src/modules/tags/modules/tag-paths/tag-paths.service.ts:171` |
| `TagPathsService.filter(…)` | 1 | `TagPathsService.tagPathKey` | `projects/caelundas/caelundas-cli/src/modules/tags/modules/tag-paths/tag-paths.service.ts:172` |
| `flatMap(…)` | 1 | `map(…)` | `projects/caelundas/caelundas-cli/src/modules/tags/modules/tag-metadata/tag-metadata-notes.constants.ts:268` |
| `flatMap(…)` | 1 | `map(…)` | `projects/caelundas/caelundas-cli/src/modules/tags/modules/tag-metadata/tag-metadata-notes.constants.ts:275` |
| `flatMap(…)` | 1 | `map(…)` | `projects/caelundas/caelundas-cli/src/modules/tags/modules/tag-metadata/tag-metadata-notes.constants.ts:321` |
| `flatMap(…)` | 1 | `map(…)` | `projects/caelundas/caelundas-cli/src/modules/tags/modules/tag-metadata/tag-metadata-notes.constants.ts:337` |
| `flatMap(…)` | 1 | `map(…)` | `projects/caelundas/caelundas-cli/src/modules/tags/modules/tag-metadata/tag-metadata-notes.constants.ts:345` |
| `TagMetadataService.tagMenuFlags` | 1 | `TagMetadataService.offers` | `projects/caelundas/caelundas-cli/src/modules/tags/modules/tag-metadata/tag-metadata.service.ts:53` |
| `TagMetadataService.tagMetadata` | 1 | `TagMetadataService.tagIcon` | `projects/caelundas/caelundas-cli/src/modules/tags/modules/tag-metadata/tag-metadata.service.ts:71` |
| `TagsService.syncFlags` | 1 | `TagMetadataService.tagMenuFlags` | `projects/caelundas/caelundas-cli/src/modules/tags/tags.service.ts:198` |
| `CalendarEventsService.toRow` | 1 | `CalendarEventsService.formatCoordinate` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/calendar-events.service.ts:92` |
| `CalendarEventsService.map(…)` | 1 | `CalendarEventsService.calendarEventKey` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/calendar-events.service.ts:133` |
| `CalendarEventsService.mapWrittenIds` | 1 | `CalendarEventsService.calendarEventKey` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/calendar-events.service.ts:166` |
| `CalendarEventsService.toTagLinks` | 1 | `TagPathsService.tagPathKey` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/calendar-events.service.ts:203` |
| `CalendarEventsService.map(…)` | 1 | `CalendarEventsService.toRow` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/calendar-events.service.ts:281` |
| `BoundarySearchService.detectBoundary` | 1 | `BoundarySearchService.find(…)` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/boundary-search/boundary-search.service.ts:41` |
| `BoundarySearchService.find` | 1 | `BoundarySearchService.narrow` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/boundary-search/boundary-search.service.ts:119` |
| `BoundarySearchService.findEdgeEvents` | 1 | `BoundarySearchService.flatMap(…)` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/boundary-search/boundary-search.service.ts:160` |
| `BoundarySearchService.map(…)` | 1 | `BoundarySearchService.eventKey` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/boundary-search/boundary-search.service.ts:203` |
| `BoundarySearchService.filter(…)` | 1 | `BoundarySearchService.eventKey` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/boundary-search/boundary-search.service.ts:207` |
| `AspectEdgesService.find(…)` | 1 | `AspectEdgesService.every(…)` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/calculation/aspect-edges.service.ts:121` |
| `AspectEdgesService.every(…)` | 1 | `AspectsUtilitiesService.isAspect` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/calculation/aspect-edges.service.ts:123` |
| `AspectEdgesService.isInside` | 1 | `AspectEdgesService.isInOrb` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/calculation/aspect-edges.service.ts:191` |
| `AspectEdgesService.getEphemerisAround` | 1 | `EphemerisService.getCoordinateEphemerisByBody` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/calculation/aspect-edges.service.ts:207` |
| `AspectEdgesService.longitude` | 1 | `EphemerisService.getCoordinateFromEphemeris` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/calculation/aspect-edges.service.ts:266` |
| `AspectEdgesService.map(…)` | 1 | `bodyFromDisplayName` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/calculation/aspect-edges.service.ts:294` |
| `AspectEdgesService.find(…)` | 1 | `isAspect` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/calculation/aspect-edges.service.ts:298` |
| `AspectEdgesService.flatMap(…)` | 1 | `AspectEdgesService.completeGroup` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/calculation/aspect-edges.service.ts:333` |
| `AspectsService.extractEventBodies` | 1 | `AspectsService.flatMap(…)` | `projects/caelundas/caelundas-cli/src/modules/aspects/aspects.service.ts:157` |
| `AspectsService.flatMap(…)` | 1 | `AspectsService.filter(…)` | `projects/caelundas/caelundas-cli/src/modules/aspects/aspects.service.ts:161` |
| `AspectsService.find(…)` | 1 | `isAspect` | `projects/caelundas/caelundas-cli/src/modules/aspects/aspects.service.ts:189` |
| `AspectsService.map(…)` | 1 | `AspectsService.makeKey` | `projects/caelundas/caelundas-cli/src/modules/aspects/aspects.service.ts:207` |
| `AspectsService.seed` | 1 | `AspectsService.flatMap(…)` | `projects/caelundas/caelundas-cli/src/modules/aspects/aspects.service.ts:290` |
| `AnnualSolarCycleEventsService.buildAphelionEvent` | 1 | `AnnualSolarCycleEventsService.buildSolarCycleEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/annual-solar-cycle/annual-solar-cycle-events.service.ts:155` |
| `AnnualSolarCycleEventsService.buildAutumnalEquinoxEvent` | 1 | `AnnualSolarCycleEventsService.buildSolarCycleEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/annual-solar-cycle/annual-solar-cycle-events.service.ts:165` |
| `AnnualSolarCycleEventsService.buildBeltaneEvent` | 1 | `AnnualSolarCycleEventsService.buildSolarCycleEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/annual-solar-cycle/annual-solar-cycle-events.service.ts:175` |
| `AnnualSolarCycleEventsService.buildEleventhHexadecanEvent` | 1 | `AnnualSolarCycleEventsService.buildSolarCycleEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/annual-solar-cycle/annual-solar-cycle-events.service.ts:185` |
| `AnnualSolarCycleEventsService.buildFifteenthHexadecanEvent` | 1 | `AnnualSolarCycleEventsService.buildSolarCycleEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/annual-solar-cycle/annual-solar-cycle-events.service.ts:195` |
| `AnnualSolarCycleEventsService.buildFifthHexadecanEvent` | 1 | `AnnualSolarCycleEventsService.buildSolarCycleEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/annual-solar-cycle/annual-solar-cycle-events.service.ts:205` |
| `AnnualSolarCycleEventsService.buildFirstHexadecanEvent` | 1 | `AnnualSolarCycleEventsService.buildSolarCycleEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/annual-solar-cycle/annual-solar-cycle-events.service.ts:215` |
| `AnnualSolarCycleEventsService.buildImbolcEvent` | 1 | `AnnualSolarCycleEventsService.buildSolarCycleEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/annual-solar-cycle/annual-solar-cycle-events.service.ts:225` |
| `AnnualSolarCycleEventsService.buildLammasEvent` | 1 | `AnnualSolarCycleEventsService.buildSolarCycleEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/annual-solar-cycle/annual-solar-cycle-events.service.ts:235` |
| `AnnualSolarCycleEventsService.buildNinthHexadecanEvent` | 1 | `AnnualSolarCycleEventsService.buildSolarCycleEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/annual-solar-cycle/annual-solar-cycle-events.service.ts:245` |
| `AnnualSolarCycleEventsService.buildPerihelionEvent` | 1 | `AnnualSolarCycleEventsService.buildSolarCycleEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/annual-solar-cycle/annual-solar-cycle-events.service.ts:255` |
| `AnnualSolarCycleEventsService.buildSamhainEvent` | 1 | `AnnualSolarCycleEventsService.buildSolarCycleEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/annual-solar-cycle/annual-solar-cycle-events.service.ts:265` |
| `AnnualSolarCycleEventsService.buildSeventhHexadecanEvent` | 1 | `AnnualSolarCycleEventsService.buildSolarCycleEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/annual-solar-cycle/annual-solar-cycle-events.service.ts:275` |
| `AnnualSolarCycleEventsService.buildSummerSolsticeEvent` | 1 | `AnnualSolarCycleEventsService.buildSolarCycleEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/annual-solar-cycle/annual-solar-cycle-events.service.ts:285` |
| `AnnualSolarCycleEventsService.buildThirdHexadecanEvent` | 1 | `AnnualSolarCycleEventsService.buildSolarCycleEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/annual-solar-cycle/annual-solar-cycle-events.service.ts:295` |
| `AnnualSolarCycleEventsService.buildThirteenthHexadecanEvent` | 1 | `AnnualSolarCycleEventsService.buildSolarCycleEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/annual-solar-cycle/annual-solar-cycle-events.service.ts:305` |
| `AnnualSolarCycleEventsService.buildVernalEquinoxEvent` | 1 | `AnnualSolarCycleEventsService.buildSolarCycleEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/annual-solar-cycle/annual-solar-cycle-events.service.ts:315` |
| `AnnualSolarCycleEventsService.buildWinterSolsticeEvent` | 1 | `AnnualSolarCycleEventsService.buildSolarCycleEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/annual-solar-cycle/annual-solar-cycle-events.service.ts:325` |
| `AnnualSolarCycleEventsService.isAutumnalEquinox` | 1 | `AnnualSolarCycleEventsService.hasCrossedSolarLongitude` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/annual-solar-cycle/annual-solar-cycle-events.service.ts:357` |
| `AnnualSolarCycleEventsService.isBeltane` | 1 | `AnnualSolarCycleEventsService.hasCrossedSolarLongitude` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/annual-solar-cycle/annual-solar-cycle-events.service.ts:365` |
| `AnnualSolarCycleEventsService.isEleventhHexadecan` | 1 | `AnnualSolarCycleEventsService.hasCrossedSolarLongitude` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/annual-solar-cycle/annual-solar-cycle-events.service.ts:373` |
| `AnnualSolarCycleEventsService.isFifteenthHexadecan` | 1 | `AnnualSolarCycleEventsService.hasCrossedSolarLongitude` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/annual-solar-cycle/annual-solar-cycle-events.service.ts:381` |
| `AnnualSolarCycleEventsService.isFifthHexadecan` | 1 | `AnnualSolarCycleEventsService.hasCrossedSolarLongitude` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/annual-solar-cycle/annual-solar-cycle-events.service.ts:389` |
| `AnnualSolarCycleEventsService.isFirstHexadecan` | 1 | `AnnualSolarCycleEventsService.hasCrossedSolarLongitude` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/annual-solar-cycle/annual-solar-cycle-events.service.ts:397` |
| `AnnualSolarCycleEventsService.isImbolc` | 1 | `AnnualSolarCycleEventsService.hasCrossedSolarLongitude` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/annual-solar-cycle/annual-solar-cycle-events.service.ts:405` |
| `AnnualSolarCycleEventsService.isLammas` | 1 | `AnnualSolarCycleEventsService.hasCrossedSolarLongitude` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/annual-solar-cycle/annual-solar-cycle-events.service.ts:413` |
| `AnnualSolarCycleEventsService.isNinthHexadecan` | 1 | `AnnualSolarCycleEventsService.hasCrossedSolarLongitude` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/annual-solar-cycle/annual-solar-cycle-events.service.ts:421` |
| `AnnualSolarCycleEventsService.isSamhain` | 1 | `AnnualSolarCycleEventsService.hasCrossedSolarLongitude` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/annual-solar-cycle/annual-solar-cycle-events.service.ts:429` |
| `AnnualSolarCycleEventsService.isSeventhHexadecan` | 1 | `AnnualSolarCycleEventsService.hasCrossedSolarLongitude` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/annual-solar-cycle/annual-solar-cycle-events.service.ts:437` |
| `AnnualSolarCycleEventsService.isSummerSolstice` | 1 | `AnnualSolarCycleEventsService.hasCrossedSolarLongitude` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/annual-solar-cycle/annual-solar-cycle-events.service.ts:445` |
| `AnnualSolarCycleEventsService.isThirdHexadecan` | 1 | `AnnualSolarCycleEventsService.hasCrossedSolarLongitude` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/annual-solar-cycle/annual-solar-cycle-events.service.ts:453` |
| `AnnualSolarCycleEventsService.isThirteenthHexadecan` | 1 | `AnnualSolarCycleEventsService.hasCrossedSolarLongitude` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/annual-solar-cycle/annual-solar-cycle-events.service.ts:461` |
| `AnnualSolarCycleEventsService.isWinterSolstice` | 1 | `AnnualSolarCycleEventsService.hasCrossedSolarLongitude` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/annual-solar-cycle/annual-solar-cycle-events.service.ts:475` |
| `AnnualSolarCycleService.map(…)` | 1 | `AnnualSolarCycleService.getSolarAdvancingDurationEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/annual-solar-cycle/annual-solar-cycle.service.ts:73` |
| `AnnualSolarCycleService.indexOf` | 1 | `AnnualSolarCycleService.findIndex(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/annual-solar-cycle/annual-solar-cycle.service.ts:109` |
| `AnnualSolarCycleService.filter(…)` | 1 | `AnnualSolarCycleService.indexOf` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/annual-solar-cycle/annual-solar-cycle.service.ts:112` |
| `AnnualSolarCycleService.map(…)` | 1 | `AnnualSolarCycleService.getSolarRetreatingDurationEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/annual-solar-cycle/annual-solar-cycle.service.ts:151` |
| `AnnualSolarCycleService.filter(…)` | 1 | `AnnualSolarCycleService.some(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/annual-solar-cycle/annual-solar-cycle.service.ts:164` |
| `AnnualSolarCycleService.flatMap(…)` | 1 | `AnnualSolarCycleService.find(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/annual-solar-cycle/annual-solar-cycle.service.ts:172` |
| `AnnualSolarCycleService.getSolarDistanceSpeeds` | 1 | `EphemerisService.getDistanceSpeedFromEphemeris` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/annual-solar-cycle/annual-solar-cycle.service.ts:207` |
| `DailyCyclesBuilderService.buildLunarNadirEvent` | 1 | `CalendarService.buildInstantEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles-builder.service.ts:79` |
| `DailyCyclesBuilderService.buildLunarZenithEvent` | 1 | `CalendarService.buildInstantEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles-builder.service.ts:97` |
| `DailyCyclesBuilderService.buildMoonriseEvent` | 1 | `CalendarService.buildInstantEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles-builder.service.ts:115` |
| `DailyCyclesBuilderService.buildMoonsetEvent` | 1 | `CalendarService.buildInstantEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles-builder.service.ts:133` |
| `DailyCyclesBuilderService.buildSolarNadirEvent` | 1 | `CalendarService.buildInstantEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles-builder.service.ts:151` |
| `DailyCyclesBuilderService.buildSolarZenithEvent` | 1 | `CalendarService.buildInstantEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles-builder.service.ts:169` |
| `DailyCyclesBuilderService.buildSunriseEvent` | 1 | `CalendarService.buildInstantEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles-builder.service.ts:187` |
| `DailyCyclesBuilderService.buildSunsetEvent` | 1 | `CalendarService.buildInstantEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles-builder.service.ts:205` |
| `DailyCyclesBuilderService.getElevationAt` | 1 | `EphemerisService.getAzimuthElevationFromEphemeris` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles-builder.service.ts:222` |
| `DailyCyclesBuilderService.getElevationWindow` | 1 | `DailyCyclesBuilderService.getElevationAt` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles-builder.service.ts:236` |
| `DailyCyclesBuilderService.getHorizonClearanceWindow` | 1 | `DailyCyclesBuilderService.clearanceAt` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles-builder.service.ts:261` |
| `DailyCyclesBuilderService.clearanceAt` | 1 | `EphemerisService.getAzimuthElevationFromEphemeris` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles-builder.service.ts:267` |
| `DailyCyclesBuilderService.isRise` | 1 | `DailyCyclesBuilderService.crossesUpwardNearCurrent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles-builder.service.ts:328` |
| `DailyCyclesBuilderService.isSet` | 1 | `DailyCyclesBuilderService.crossesUpwardNearCurrent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles-builder.service.ts:336` |
| `DailyCyclesService.buildLunarNadirEvent` | 1 | `DailyCyclesBuilderService.buildLunarNadirEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles.service.ts:81` |
| `DailyCyclesService.buildLunarZenithEvent` | 1 | `DailyCyclesBuilderService.buildLunarZenithEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles.service.ts:88` |
| `DailyCyclesService.buildMoonriseEvent` | 1 | `DailyCyclesBuilderService.buildMoonriseEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles.service.ts:95` |
| `DailyCyclesService.buildMoonsetEvent` | 1 | `DailyCyclesBuilderService.buildMoonsetEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles.service.ts:102` |
| `DailyCyclesService.buildSolarNadirEvent` | 1 | `DailyCyclesBuilderService.buildSolarNadirEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles.service.ts:109` |
| `DailyCyclesService.buildSolarZenithEvent` | 1 | `DailyCyclesBuilderService.buildSolarZenithEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles.service.ts:116` |
| `DailyCyclesService.buildSunriseEvent` | 1 | `DailyCyclesBuilderService.buildSunriseEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles.service.ts:123` |
| `DailyCyclesService.buildSunsetEvent` | 1 | `DailyCyclesBuilderService.buildSunsetEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles.service.ts:130` |
| `EclipseEventService.getEclipseDurationEvent` | 1 | `EclipseEventService.find(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/eclipse-event.service.ts:92` |
| `EclipseEventService.map(…)` | 1 | `EclipseEventService.getEclipseDurationEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/eclipse-event.service.ts:139` |
| `EclipseEventService.buildLunarEclipseEvent` | 1 | `EclipseEventService.buildEclipseEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/eclipse-event.service.ts:149` |
| `EclipseEventService.buildSolarEclipseEvent` | 1 | `EclipseEventService.buildEclipseEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/eclipse-event.service.ts:161` |
| `EclipseGeometryService.coordinate` | 1 | `EphemerisService.getCoordinateFromEphemeris` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/geometry/eclipse-geometry.service.ts:97` |
| `EclipseGeometryService.getTopocentricDisc` | 1 | `EclipseGeometryService.field` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/geometry/eclipse-geometry.service.ts:128` |
| `EclipseGeometryService.field` | 1 | `EphemerisService.getAzimuthElevationFromEphemeris` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/geometry/eclipse-geometry.service.ts:132` |
| `EclipseGeometryService.getAllEclipseCoordinates` | 1 | `EclipseGeometryService.getEclipseCoordinates` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/geometry/eclipse-geometry.service.ts:160` |
| `EclipseGeometryService.getAllTopocentricSamples` | 1 | `EclipseGeometryService.sample` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/geometry/eclipse-geometry.service.ts:198` |
| `EclipseGeometryService.sample` | 1 | `EclipseGeometryService.getTopocentricDisc` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/geometry/eclipse-geometry.service.ts:203` |
| `EclipseGeometryService.getDiscAngles` | 1 | `EclipseGeometryService.getSubtendedAngle` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/geometry/eclipse-geometry.service.ts:239` |
| `EclipseGeometryService.getTopocentricSample` | 1 | `EclipseGeometryService.getTopocentricDisc` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/geometry/eclipse-geometry.service.ts:330` |
| `EclipseGeometryService.getTopocentricSolarContactGeometry` | 1 | `EclipseGeometryService.getAngularSeparation` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/geometry/eclipse-geometry.service.ts:358` |
| `EclipseTopocentricService.getClosestApproach` | 1 | `EclipseTopocentricService.reduce(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/geometry/eclipse-topocentric.service.ts:65` |
| `EclipseTopocentricService.getVisibilityMargin` | 1 | `EclipseTopocentricService.getContactMargin` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/geometry/eclipse-topocentric.service.ts:121` |
| `EclipseTopocentricService.some(…)` | 1 | `EclipseTopocentricService.getSolarVisibilityMargin` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/geometry/eclipse-topocentric.service.ts:143` |
| `EclipseTopocentricService.getVisiblePhases` | 1 | `MathService.crossesUpwardNearCurrent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/geometry/eclipse-topocentric.service.ts:231` |
| `EclipseTopocentricService.isInProgressGeocentrically` | 1 | `EclipseTopocentricService.some(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/geometry/eclipse-topocentric.service.ts:258` |
| `EclipseTopocentricService.some(…)` | 1 | `EclipseTopocentricService.getContactMargin` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/geometry/eclipse-topocentric.service.ts:263` |
| `EclipseTopocentricService.isInProgressGeocentrically(…)` | 1 | `EclipseGeometryService.getSolarContactGeometry` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/geometry/eclipse-topocentric.service.ts:359` |
| `EclipseTopocentricService.isInProgressGeocentrically(…)` | 1 | `EclipseGeometryService.getLunarContactGeometry` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/geometry/eclipse-topocentric.service.ts:363` |
| `EclipseTopocentricService.map(…)` | 1 | `EclipseEventService.buildSolarEclipseEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/geometry/eclipse-topocentric.service.ts:394` |
| `EclipseTopocentricService.map(…)` | 1 | `EclipseEventService.buildLunarEclipseEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/geometry/eclipse-topocentric.service.ts:402` |
| `EclipseClassificationService.getClosestApproach` | 1 | `EclipseClassificationService.offset` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/calculation/eclipse-classification.service.ts:48` |
| `EclipseClassificationService.isInProgress` | 1 | `EclipseClassificationService.some(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/calculation/eclipse-classification.service.ts:129` |
| `EclipseClassificationService.isInProgress(…)` | 1 | `EclipseGeometryService.getLunarContactGeometry` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/calculation/eclipse-classification.service.ts:160` |
| `EclipseClassificationService.getClosestApproach(…)` | 1 | `EclipseGeometryService.getAntisolarPoint` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/calculation/eclipse-classification.service.ts:168` |
| `EclipseClassificationService.isInProgress(…)` | 1 | `EclipseGeometryService.getSolarContactGeometry` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/calculation/eclipse-classification.service.ts:199` |
| `EclipseClassificationService.getClosestApproach(…)` | 1 | `EclipseGeometryService.getSunPosition` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/calculation/eclipse-classification.service.ts:207` |
| `EclipseCalculationService.map(…)` | 1 | `EclipseEventService.buildSolarEclipseEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/calculation/eclipse-calculation.service.ts:93` |
| `EclipseCalculationService.map(…)` | 1 | `EclipseEventService.buildLunarEclipseEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/calculation/eclipse-calculation.service.ts:101` |
| `EclipseCalculationService.getAllEclipseCoordinates` | 1 | `EclipseGeometryService.getAllEclipseCoordinates` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/calculation/eclipse-calculation.service.ts:153` |
| `EclipseCalculationService.getTopocentricEventsForDetect` | 1 | `EclipseTopocentricService.getTopocentricEvents` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/calculation/eclipse-calculation.service.ts:273` |
| `EclipsesService.buildLunarEclipseEvent` | 1 | `EclipseEventService.buildLunarEclipseEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/eclipses.service.ts:48` |
| `EclipsesService.buildSolarEclipseEvent` | 1 | `EclipseEventService.buildSolarEclipseEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/eclipses.service.ts:60` |
| `EclipsesService.detectProgressive` | 1 | `EclipseEventService.detectProgressive` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/eclipses.service.ts:128` |
| `SignTransitsService.isInside` | 1 | `SignTransitsService.getZoneAt` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/ingresses/sign-transits.service.ts:60` |
| `SignTransitsService.getExit` | 1 | `SignTransitsService.getZoneExit` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/ingresses/sign-transits.service.ts:97` |
| `SignTransitsService.getZoneAt` | 1 | `SignTransitsService.getLongitudeAt` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/ingresses/sign-transits.service.ts:131` |
| `IngressStaysService.map(…)` | 1 | `SignTransitsService.getZoneAt` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/ingresses/ingress-stays.service.ts:142` |
| `IngressStaysService.detect` | 1 | `IngressStaysService.flatMap(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/ingresses/ingress-stays.service.ts:174` |
| `IngressStaysService.flatMap(…)` | 1 | `IngressStaysService.flatMap(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/ingresses/ingress-stays.service.ts:178` |
| `IngressesComposerService.buildDecanIngressEvent` | 1 | `IngressesComposerService.buildDecanIngressEventObject` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/ingresses/ingresses-composer.service.ts:94` |
| `IngressesComposerService.buildSignEntryEvent` | 1 | `bodyDisplayName` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/ingresses/ingresses-composer.service.ts:204` |
| `IngressesComposerService.find(…)` | 1 | `IngressesComposerService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/ingresses/ingresses-composer.service.ts:264` |
| `IngressesComposerService.filterSignIngressEvents` | 1 | `IngressesComposerService.filter(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/ingresses/ingresses-composer.service.ts:288` |
| `IngressesComposerService.getDecan` | 1 | `IngressesComposerService.getSign` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/ingresses/ingresses-composer.service.ts:302` |
| `IngressesComposerService.getLongitudes` | 1 | `EphemerisService.getCoordinateFromEphemeris` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/ingresses/ingresses-composer.service.ts:312` |
| `IngressesComposerService.getSignIngressDurationEvent` | 1 | `IngressesComposerService.extractSignAndBodyFromTags` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/ingresses/ingresses-composer.service.ts:334` |
| `IngressesComposerService.groupSignIngressEventsByBody` | 1 | `IngressesComposerService.groupBy(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/ingresses/ingresses-composer.service.ts:363` |
| `IngressesComposerService.groupBy(…)` | 1 | `IngressesComposerService.find(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/ingresses/ingresses-composer.service.ts:366` |
| `IngressesComposerService.find(…)` | 1 | `IngressesComposerService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/ingresses/ingresses-composer.service.ts:367` |
| `IngressesComposerService.map(…)` | 1 | `bodyDisplayName` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/ingresses/ingresses-composer.service.ts:369` |
| `IngressesComposerService.isDecanIngress` | 1 | `IngressesComposerService.getDecan` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/ingresses/ingresses-composer.service.ts:379` |
| `IngressesComposerService.isPeakIngress` | 1 | `IngressesComposerService.getSign` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/ingresses/ingresses-composer.service.ts:391` |
| `IngressesComposerService.isSignIngress` | 1 | `IngressesComposerService.getSign` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/ingresses/ingresses-composer.service.ts:412` |
| `IngressesService.buildDecanIngressEvent` | 1 | `IngressesComposerService.buildDecanIngressEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/ingresses/ingresses.service.ts:119` |
| `IngressesService.buildPeakIngressEvent` | 1 | `IngressesComposerService.buildPeakIngressEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/ingresses/ingresses.service.ts:131` |
| `IngressesService.buildSignIngressEvent` | 1 | `IngressesComposerService.buildSignIngressEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/ingresses/ingresses.service.ts:144` |
| `IngressesService.flatMap(…)` | 1 | `IngressesComposerService.buildProgressiveSpansForBody` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/ingresses/ingresses.service.ts:187` |
| `LunarApsidesService.buildApsisEvent` | 1 | `CalendarService.buildInstantEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/monthly-lunar-cycle/lunar-apsides.service.ts:41` |
| `LunarApsidesService.isApsis` | 1 | `LunarApsidesService.isCrossingAt` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/monthly-lunar-cycle/lunar-apsides.service.ts:76` |
| `MonthlyLunarCycleService.getElongation` | 1 | `EphemerisService.getCoordinateFromEphemeris` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/monthly-lunar-cycle/monthly-lunar-cycle.service.ts:136` |
| `MonthlyLunarCycleService.getElongationWindow` | 1 | `MonthlyLunarCycleService.getElongation` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/monthly-lunar-cycle/monthly-lunar-cycle.service.ts:153` |
| `MonthlyLunarCycleService.filter(…)` | 1 | `MonthlyLunarCycleService.isElongationReached` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/monthly-lunar-cycle/monthly-lunar-cycle.service.ts:173` |
| `MonthlyLunarCycleService.getMonthlyLunarCycleProgressiveEvent` | 1 | `MonthlyLunarCycleService.extractLunarPhaseFromTags` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/monthly-lunar-cycle/monthly-lunar-cycle.service.ts:184` |
| `MonthlyLunarCycleService.isElongationReached` | 1 | `MonthlyLunarCycleService.offset` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/monthly-lunar-cycle/monthly-lunar-cycle.service.ts:214` |
| `MonthlyLunarCycleService.buildMonthlyLunarCycleEvent` | 1 | `CalendarService.buildInstantEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/monthly-lunar-cycle/monthly-lunar-cycle.service.ts:236` |
| `MonthlyLunarCycleService.map(…)` | 1 | `MonthlyLunarCycleService.buildMonthlyLunarCycleEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/monthly-lunar-cycle/monthly-lunar-cycle.service.ts:268` |
| `MonthlyLunarCycleService.detectApsides` | 1 | `LunarApsidesService.detect` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/monthly-lunar-cycle/monthly-lunar-cycle.service.ts:278` |
| `ElongationSpansService.flatMap(…)` | 1 | `ElongationSpansService.flatMap(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/modules/elongation/elongation-spans.service.ts:67` |
| `ElongationSpansService.withTag` | 1 | `ElongationSpansService.filter(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/modules/elongation/elongation-spans.service.ts:92` |
| `ElongationSpansService.map(…)` | 1 | `ElongationSpansService.buildSpan` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/modules/elongation/elongation-spans.service.ts:101` |
| `PhaseCalculationService.gatherPositions` | 1 | `PhaseCalculationService.read` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/modules/calculation/phase-calculation.service.ts:58` |
| `PhaseCalculationService.read` | 1 | `EphemerisService.getCoordinateFromEphemeris` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/modules/calculation/phase-calculation.service.ts:61` |
| `PhaseCalculationService.getSignedElongation` | 1 | `MathService.normalizeDegrees` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/modules/calculation/phase-calculation.service.ts:82` |
| `PhaseCalculationService.filterByTag` | 1 | `PhaseCalculationService.filter(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/modules/calculation/phase-calculation.service.ts:95` |
| `PhaseCalculationService.gatherMarginEphemeris` | 1 | `PhaseCalculationService.from(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/modules/calculation/phase-calculation.service.ts:156` |
| `PhaseCalculationService.from(…)` | 1 | `EphemerisService.getMagnitudeFromEphemeris` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/modules/calculation/phase-calculation.service.ts:163` |
| `PhaseCalculationService.getElongationAngle` | 1 | `MathService.getAngularSeparation` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/modules/calculation/phase-calculation.service.ts:236` |
| `PhaseCalculationService.isBrightest` | 1 | `PhaseCalculationService.getElongationAngle` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/modules/calculation/phase-calculation.service.ts:244` |
| `PhaseCalculationService.isEastern` | 1 | `PhaseCalculationService.getSignedElongation` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/modules/calculation/phase-calculation.service.ts:261` |
| `PhaseCalculationService.isEvening` | 1 | `PhaseCalculationService.isEastern` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/modules/calculation/phase-calculation.service.ts:302` |
| `PhaseCalculationService.isMorning` | 1 | `PhaseCalculationService.isWestern` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/modules/calculation/phase-calculation.service.ts:323` |
| `PhaseCalculationService.isOpposition` | 1 | `PhaseCalculationService.gap` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/modules/calculation/phase-calculation.service.ts:345` |
| `PhaseCalculationService.gap` | 1 | `MathService.normalizeDegrees` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/modules/calculation/phase-calculation.service.ts:346` |
| `PhaseCalculationService.isRise` | 1 | `MathService.getAngle` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/modules/calculation/phase-calculation.service.ts:360` |
| `PhaseCalculationService.isSet` | 1 | `MathService.getAngle` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/modules/calculation/phase-calculation.service.ts:386` |
| `PhaseCalculationService.isWestern` | 1 | `PhaseCalculationService.getSignedElongation` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/modules/calculation/phase-calculation.service.ts:412` |
| `MartianPhaseService.buildMartianPhaseEvent` | 1 | `PhaseCalculationService.formatTimeZoneIso` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/modules/martian/martian-phase.service.ts:74` |
| `MercurianPhaseService.buildMercurianPhaseEvent` | 1 | `PhaseCalculationService.formatTimeZoneIso` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/modules/mercurian/mercurian-phase.service.ts:123` |
| `MercurianPhaseService.map(…)` | 1 | `MercurianPhaseService.getMercuryEveningVisibilityDurationEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/modules/mercurian/mercurian-phase.service.ts:164` |
| `MercurianPhaseService.map(…)` | 1 | `MercurianPhaseService.getMercuryMorningVisibilityDurationEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/modules/mercurian/mercurian-phase.service.ts:180` |
| `VenusianPhaseService.buildVenusianPhaseEvent` | 1 | `PhaseCalculationService.formatTimeZoneIso` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/modules/venusian/venusian-phase.service.ts:118` |
| `VenusianPhaseService.map(…)` | 1 | `VenusianPhaseService.getVenusEveningVisibilityDurationEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/modules/venusian/venusian-phase.service.ts:175` |
| `VenusianPhaseService.map(…)` | 1 | `VenusianPhaseService.getVenusMorningVisibilityDurationEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/modules/venusian/venusian-phase.service.ts:191` |
| `PhasesService.byPlanet` | 1 | `PhasesService.filter(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/phases.service.ts:92` |
| `PhasesService.getMartianPhaseEvents` | 1 | `MartianPhaseService.getMartianPhaseEvents` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/phases.service.ts:116` |
| `PhasesService.getMercurianPhaseEvents` | 1 | `MercurianPhaseService.getMercurianPhaseEvents` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/phases.service.ts:125` |
| `PhasesService.getVenusianPhaseEvents` | 1 | `VenusianPhaseService.getVenusianPhaseEvents` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/phases.service.ts:134` |
| `RetrogradesService.map(…)` | 1 | `RetrogradesService.buildRetrogradeEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/retrogrades/retrogrades.service.ts:74` |
| `RetrogradesService.isInside` | 1 | `RetrogradesService.isRetrogradeAt` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/retrogrades/retrogrades.service.ts:98` |
| `RetrogradesService.getDirectProgressiveEvent` | 1 | `bodyDisplayName` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/retrogrades/retrogrades.service.ts:123` |
| `RetrogradesService.flatMap(…)` | 1 | `RetrogradesService.getStationEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/retrogrades/retrogrades.service.ts:162` |
| `RetrogradesService.getNextLongitudes` | 1 | `RetrogradesService.from(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/retrogrades/retrogrades.service.ts:178` |
| `RetrogradesService.from(…)` | 1 | `EphemerisService.getCoordinateFromEphemeris` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/retrogrades/retrogrades.service.ts:182` |
| `RetrogradesService.getPreviousLongitudes` | 1 | `RetrogradesService.from(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/retrogrades/retrogrades.service.ts:195` |
| `RetrogradesService.from(…)` | 1 | `EphemerisService.getCoordinateFromEphemeris` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/retrogrades/retrogrades.service.ts:199` |
| `RetrogradesService.getRetrogradeProgressiveEvent` | 1 | `bodyDisplayName` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/retrogrades/retrogrades.service.ts:212` |
| `RetrogradesService.every(…)` | 1 | `MathService.normalizeForComparison` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/retrogrades/retrogrades.service.ts:292` |
| `RetrogradesService.every(…)` | 1 | `MathService.normalizeForComparison` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/retrogrades/retrogrades.service.ts:301` |
| `RetrogradesService.every(…)` | 1 | `MathService.normalizeForComparison` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/retrogrades/retrogrades.service.ts:322` |
| `RetrogradesService.every(…)` | 1 | `MathService.normalizeForComparison` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/retrogrades/retrogrades.service.ts:331` |
| `RetrogradesService.buildRetrogradeEvent` | 1 | `RetrogradesService.getStationEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/retrogrades/retrogrades.service.ts:408` |
| `RetrogradesService.detect` | 1 | `RetrogradesService.detectBodyStations` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/retrogrades/retrogrades.service.ts:427` |
| `RetrogradesService.map(…)` | 1 | `RetrogradesService.getRetrogradeProgressiveEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/retrogrades/retrogrades.service.ts:470` |
| `RetrogradesService.map(…)` | 1 | `RetrogradesService.getDirectProgressiveEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/retrogrades/retrogrades.service.ts:475` |
| `TwilightsBuilderService.buildAstronomicalDawnEvent` | 1 | `TwilightsBuilderService.buildTransitionEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/twilights-builder.service.ts:58` |
| `TwilightsBuilderService.buildAstronomicalDuskEvent` | 1 | `TwilightsBuilderService.buildTransitionEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/twilights-builder.service.ts:65` |
| `TwilightsBuilderService.buildCivilDawnEvent` | 1 | `TwilightsBuilderService.buildTransitionEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/twilights-builder.service.ts:72` |
| `TwilightsBuilderService.buildCivilDuskEvent` | 1 | `TwilightsBuilderService.buildTransitionEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/twilights-builder.service.ts:79` |
| `TwilightsBuilderService.buildNauticalDawnEvent` | 1 | `TwilightsBuilderService.buildTransitionEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/twilights-builder.service.ts:86` |
| `TwilightsBuilderService.buildNauticalDuskEvent` | 1 | `TwilightsBuilderService.buildTransitionEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/twilights-builder.service.ts:93` |
| `TwilightsComposerService.buildDawnProgressiveEvents` | 1 | `TwilightsComposerService.pairAndBuild` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/twilights-composer.service.ts:32` |
| `TwilightsComposerService.builder` | 1 | `TwilightsBuilderService.getAstronomicalTwilightMorningDurationEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/twilights-composer.service.ts:40` |
| `TwilightsComposerService.builder` | 1 | `TwilightsBuilderService.getNauticalTwilightMorningDurationEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/twilights-composer.service.ts:50` |
| `TwilightsComposerService.buildDuskProgressiveEvents` | 1 | `TwilightsComposerService.pairAndBuild` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/twilights-composer.service.ts:64` |
| `TwilightsComposerService.builder` | 1 | `TwilightsBuilderService.getDaylightDurationEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/twilights-composer.service.ts:80` |
| `TwilightsComposerService.builder` | 1 | `TwilightsBuilderService.getNauticalTwilightEveningDurationEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/twilights-composer.service.ts:90` |
| `TwilightsComposerService.builder` | 1 | `TwilightsBuilderService.getAstronomicalTwilightEveningDurationEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/twilights-composer.service.ts:100` |
| `TwilightsDetectorService.getSunElevations` | 1 | `EphemerisService.getAzimuthElevationFromEphemeris` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/twilights-detector.service.ts:84` |
| `TwilightsDetectorService.isAstronomicalDawn` | 1 | `TwilightsDetectorService.isDawn` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/twilights-detector.service.ts:107` |
| `TwilightsDetectorService.isAstronomicalDusk` | 1 | `TwilightsDetectorService.isDusk` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/twilights-detector.service.ts:117` |
| `TwilightsDetectorService.isCivilDawn` | 1 | `TwilightsDetectorService.isDawn` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/twilights-detector.service.ts:127` |
| `TwilightsDetectorService.isCivilDusk` | 1 | `TwilightsDetectorService.isDusk` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/twilights-detector.service.ts:137` |
| `TwilightsDetectorService.isNauticalDawn` | 1 | `TwilightsDetectorService.isDawn` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/twilights-detector.service.ts:173` |
| `TwilightsDetectorService.isNauticalDusk` | 1 | `TwilightsDetectorService.isDusk` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/twilights-detector.service.ts:183` |
| `TwilightsService.buildAstronomicalDawnEvent` | 1 | `TwilightsBuilderService.buildAstronomicalDawnEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/twilights.service.ts:61` |
| `TwilightsService.buildAstronomicalDuskEvent` | 1 | `TwilightsBuilderService.buildAstronomicalDuskEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/twilights.service.ts:71` |
| `TwilightsService.buildCivilDawnEvent` | 1 | `TwilightsBuilderService.buildCivilDawnEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/twilights.service.ts:81` |
| `TwilightsService.buildCivilDuskEvent` | 1 | `TwilightsBuilderService.buildCivilDuskEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/twilights.service.ts:91` |
| `TwilightsService.buildNauticalDawnEvent` | 1 | `TwilightsBuilderService.buildNauticalDawnEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/twilights.service.ts:101` |
| `TwilightsService.buildNauticalDuskEvent` | 1 | `TwilightsBuilderService.buildNauticalDuskEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/twilights.service.ts:111` |
| `TwilightsService.getEventsByTag` | 1 | `TwilightsService.filter(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/twilights.service.ts:147` |
| `TwilightsService.builder` | 1 | `TwilightsBuilderService.getNightDurationEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/twilights.service.ts:171` |
| `PerfectiveService.detect` | 1 | `PerfectiveService.detectByDay` | `projects/caelundas/caelundas-cli/src/modules/perfective/perfective.service.ts:251` |
| `PerfectiveService.filter(…)` | 1 | `PerfectiveService.some(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/perfective.service.ts:300` |
| `PerfectiveService.filter(…)` | 1 | `PerfectiveService.some(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/perfective.service.ts:303` |
| `PerfectiveService.filter(…)` | 1 | `PerfectiveService.some(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/perfective.service.ts:306` |
| `PerfectiveService.filter(…)` | 1 | `PerfectiveService.some(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/perfective.service.ts:319` |
| `ProgressiveService.anonymous` | 1 | `AspectsService.detectProgressive` | `projects/caelundas/caelundas-cli/src/modules/progressive/progressive.service.ts:123` |
| `ProgressiveService.anonymous` | 1 | `RetrogradesService.detectProgressive` | `projects/caelundas/caelundas-cli/src/modules/progressive/progressive.service.ts:127` |
| `ProgressiveService.anonymous` | 1 | `DailyCyclesService.detectProgressive` | `projects/caelundas/caelundas-cli/src/modules/progressive/progressive.service.ts:130` |
| `ProgressiveService.anonymous` | 1 | `EclipsesService.detectProgressive` | `projects/caelundas/caelundas-cli/src/modules/progressive/progressive.service.ts:131` |
| `ProgressiveService.anonymous` | 1 | `IngressesService.detectProgressive` | `projects/caelundas/caelundas-cli/src/modules/progressive/progressive.service.ts:134` |
| `ProgressiveService.anonymous` | 1 | `MonthlyLunarCycleService.detectProgressive` | `projects/caelundas/caelundas-cli/src/modules/progressive/progressive.service.ts:138` |
| `ProgressiveService.anonymous` | 1 | `TwilightsService.detectProgressive` | `projects/caelundas/caelundas-cli/src/modules/progressive/progressive.service.ts:140` |
| `ProgressiveService.anonymous` | 1 | `PhasesService.detectProgressive` | `projects/caelundas/caelundas-cli/src/modules/progressive/progressive.service.ts:141` |
| `ProgressiveService.anonymous` | 1 | `AnnualSolarCycleService.detectProgressive` | `projects/caelundas/caelundas-cli/src/modules/progressive/progressive.service.ts:144` |
| `CaelundasCommand.store` | 1 | `CalendarEventsService.upsert` | `projects/caelundas/caelundas-cli/src/modules/caelundas/caelundas.command.ts:70` |
| `EphemerisDownloadCommand.run` | 1 | `EphemerisDownloadService.download` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-download/ephemeris-download.command.ts:42` |
| `AspectGraphService.canonicalBodyOrder` | 1 | `AspectGraphService.toSorted(…)` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/calculation/aspect-graph.service.ts:39` |
| `AspectGraphService.haveAspect` | 1 | `AspectGraphService.some(…)` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/calculation/aspect-graph.service.ts:74` |
| `AspectGraphService.unionAspectBodies` | 1 | `AspectGraphService.edgeKey` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/calculation/aspect-graph.service.ts:93` |
| `MinorAspectsEventService.assembleMinorAspectEvent` | 1 | `AspectEventFormattingService.assembleSimpleAspectEvent` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/minor-aspects/minor-aspects-event.service.ts:47` |
| `MinorAspectsEventService.getLongitudesWindowForBody` | 1 | `AspectCalculationSupportService.getLongitudesWindowForBody` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/minor-aspects/minor-aspects-event.service.ts:72` |
| `MinorAspectsEventService.getMinorAspect` | 1 | `AspectEventFormattingService.findFirstMatchingAspect` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/minor-aspects/minor-aspects-event.service.ts:85` |
| `MinorAspectsEventService.isMatchingAspect` | 1 | `AspectsUtilitiesService.isAspect` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/minor-aspects/minor-aspects-event.service.ts:93` |
| `MinorAspectsProgressiveService.buildGroupKey` | 1 | `ProgressiveAspectService.buildAspectGroupKeyFromTags` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/minor-aspects/minor-aspects-progressive.service.ts:37` |
| `MinorAspectsProgressiveService.castAspectComponentsToTypes` | 1 | `ProgressiveAspectService.extractTypedAspectPartsOrThrow` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/minor-aspects/minor-aspects-progressive.service.ts:48` |
| `MinorAspectsProgressiveService.detectProgressive` | 1 | `ProgressiveAspectService.buildSimpleAspectFamilyProgressiveEvents` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/minor-aspects/minor-aspects-progressive.service.ts:74` |
| `MinorAspectsProgressiveService.getAspectGroupKey` | 1 | `MinorAspectsProgressiveService.buildGroupKey` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/minor-aspects/minor-aspects-progressive.service.ts:79` |
| `MinorAspectsProgressiveService.getProgressiveEvent` | 1 | `MinorAspectsProgressiveService.getMinorAspectProgressiveEvent` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/minor-aspects/minor-aspects-progressive.service.ts:80` |
| `MinorAspectsProgressiveService.pairProgressiveEvents` | 1 | `ProgressiveUtilitiesService.pairProgressiveEvents` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/minor-aspects/minor-aspects-progressive.service.ts:82` |
| `MinorAspectsProgressiveService.getMinorAspectProgressiveEvent` | 1 | `ProgressiveAspectService.createSimpleAspectProgressiveEvent` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/minor-aspects/minor-aspects-progressive.service.ts:96` |
| `MinorAspectsProgressiveService.processAspectGroup` | 1 | `ProgressiveAspectService.buildSimpleAspectFamilyProgressiveEvents` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/minor-aspects/minor-aspects-progressive.service.ts:114` |
| `MinorAspectsProgressiveService.getProgressiveEvent` | 1 | `MinorAspectsProgressiveService.getMinorAspectProgressiveEvent` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/minor-aspects/minor-aspects-progressive.service.ts:124` |
| `MinorAspectsProgressiveService.pairProgressiveEvents` | 1 | `ProgressiveUtilitiesService.pairProgressiveEvents` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/minor-aspects/minor-aspects-progressive.service.ts:126` |
| `MinorAspectsService.constructor` | 1 | `AspectsUtilitiesService.getIsAspect` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/minor-aspects/minor-aspects.service.ts:41` |
| `MinorAspectsService.detectPhaseFromWindows` | 1 | `AspectsUtilitiesService.detectPhaseFromWindows` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/minor-aspects/minor-aspects.service.ts:109` |
| `MinorAspectsService.detect` | 1 | `AspectsUtilitiesService.scanUniqueBodyPairsAtMinute` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/minor-aspects/minor-aspects.service.ts:160` |
| `MinorAspectsService.detect` | 1 | `MinorAspectsService.detectBodyPairAspect` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/minor-aspects/minor-aspects.service.ts:167` |
| `MinorAspectsService.detectActive` | 1 | `AspectsUtilitiesService.getActiveAspectBodies` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/minor-aspects/minor-aspects.service.ts:176` |
| `MinorAspectsService.getLongitudesWindow` | 1 | `MinorAspectsEventService.getLongitudesWindowForBody` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/minor-aspects/minor-aspects.service.ts:181` |
| `MinorAspectsService.detectProgressive` | 1 | `MinorAspectsProgressiveService.detectProgressive` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/minor-aspects/minor-aspects.service.ts:194` |
| `MinorAspectsService.getMinorAspect` | 1 | `MinorAspectsEventService.getMinorAspect` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/minor-aspects/minor-aspects.service.ts:202` |
| `QuadrupleAspectsBaseService.buildQuadrupleAspectDescription` | 1 | `bodyDisplayName` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/quadruple-aspects/quadruple-aspects-base.service.ts:82` |
| `QuadrupleAspectsBaseService.checkKitePattern` | 1 | `QuadrupleAspectsBaseService.haveAspect` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/quadruple-aspects/quadruple-aspects-base.service.ts:134` |
| `QuadrupleAspectsBaseService.checkTrineTriple` | 1 | `QuadrupleAspectsBaseService.haveAspect` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/quadruple-aspects/quadruple-aspects-base.service.ts:185` |
| `QuadrupleAspectsBaseService.groupAspectsByType` | 1 | `AspectGraphService.groupAspectsByType` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/quadruple-aspects/quadruple-aspects-base.service.ts:330` |
| `QuadrupleAspectsBaseService.haveAspect` | 1 | `AspectGraphService.haveAspect` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/quadruple-aspects/quadruple-aspects-base.service.ts:337` |
| `QuadrupleAspectsBaseService.filter(…)` | 1 | `QuadrupleAspectsBaseService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/quadruple-aspects/quadruple-aspects-base.service.ts:351` |
| `QuadrupleAspectsBaseService.map(…)` | 1 | `bodyDisplayName` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/quadruple-aspects/quadruple-aspects-base.service.ts:353` |
| `QuadrupleAspectsBaseService.makeQuadrupleAspectTags` | 1 | `bodyDisplayName` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/quadruple-aspects/quadruple-aspects-base.service.ts:366` |
| `QuadrupleAspectsComposerService.collectGrandCrossesForOpp1` | 1 | `QuadrupleAspectsComposerService.tryBuildGrandCross` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/quadruple-aspects/quadruple-aspects-composer.service.ts:39` |
| `QuadrupleAspectsComposerService.checkPatternExists` | 1 | `QuadrupleAspectsBaseService.checkGrandCrossPattern` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/quadruple-aspects/quadruple-aspects-composer.service.ts:243` |
| `QuadrupleAspectsComposerService.checkPatternExists` | 1 | `QuadrupleAspectsBaseService.checkKitePattern` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/quadruple-aspects/quadruple-aspects-composer.service.ts:296` |
| `QuadrupleAspectsService.groupBy(…)` | 1 | `QuadrupleAspectsBaseService.makeProgressiveGroupKey` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/quadruple-aspects/quadruple-aspects.service.ts:66` |
| `QuadrupleAspectsService.getOtherBody` | 1 | `QuadrupleAspectsBaseService.getOtherBody` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/quadruple-aspects/quadruple-aspects.service.ts:84` |
| `QuintupleAspectsComposerService.buildPentagramEvent` | 1 | `QuintupleAspectsComposerService.getQuintupleAspectEvent` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/quintuple-aspects/quintuple-aspects-composer.service.ts:55` |
| `QuintupleAspectsComposerService.buildProgressiveQuintupleEvent` | 1 | `AspectEventFormattingService.buildProgressiveCompoundEvent` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/quintuple-aspects/quintuple-aspects-composer.service.ts:85` |
| `QuintupleAspectsComposerService.map(…)` | 1 | `bodyDisplayName` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/quintuple-aspects/quintuple-aspects-composer.service.ts:289` |
| `QuintupleAspectsComposerService.filter(…)` | 1 | `QuintupleAspectsComposerService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/quintuple-aspects/quintuple-aspects-composer.service.ts:322` |
| `QuintupleAspectsComposerService.map(…)` | 1 | `bodyDisplayName` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/quintuple-aspects/quintuple-aspects-composer.service.ts:323` |
| `QuintupleAspectsComposerService.checkPatternExists` | 1 | `QuintupleAspectsComposerService.findPentagramPattern` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/quintuple-aspects/quintuple-aspects-composer.service.ts:358` |
| `QuintupleAspectsComposerService.traversePentagramPath` | 1 | `QuintupleAspectsComposerService.find(…)` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/quintuple-aspects/quintuple-aspects-composer.service.ts:379` |
| `QuintupleAspectsService.detect` | 1 | `QuintupleAspectsComposerService.composePentagrams` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/quintuple-aspects/quintuple-aspects.service.ts:34` |
| `SextupleAspectsComposerService.buildHexagramEvent` | 1 | `SextupleAspectsComposerService.getSextupleAspectEvent` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/sextuple-aspects/sextuple-aspects-composer.service.ts:95` |
| `SextupleAspectsComposerService.buildProgressiveSextupleEvent` | 1 | `AspectEventFormattingService.buildProgressiveCompoundEvent` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/sextuple-aspects/sextuple-aspects-composer.service.ts:127` |
| `SextupleAspectsComposerService.findValidHexagonArrangement` | 1 | `SextupleAspectsComposerService.tryHexagonArrangement` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/sextuple-aspects/sextuple-aspects-composer.service.ts:291` |
| `SextupleAspectsComposerService.getGrandTrineNeighbors` | 1 | `SextupleAspectsComposerService.isValidGrandTrine` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/sextuple-aspects/sextuple-aspects-composer.service.ts:318` |
| `SextupleAspectsComposerService.map(…)` | 1 | `bodyDisplayName` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/sextuple-aspects/sextuple-aspects-composer.service.ts:351` |
| `SextupleAspectsComposerService.filter(…)` | 1 | `SextupleAspectsComposerService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/sextuple-aspects/sextuple-aspects-composer.service.ts:384` |
| `SextupleAspectsComposerService.map(…)` | 1 | `bodyDisplayName` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/sextuple-aspects/sextuple-aspects-composer.service.ts:385` |
| `SextupleAspectsComposerService.tryHexagonArrangement` | 1 | `SextupleAspectsComposerService.tryArrangementForPair` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/sextuple-aspects/sextuple-aspects-composer.service.ts:448` |
| `SextupleAspectsService.checkPatternExists` | 1 | `SextupleAspectsComposerService.findHexagramPattern` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/sextuple-aspects/sextuple-aspects.service.ts:86` |
| `SextupleAspectsService.detect` | 1 | `SextupleAspectsService.composeHexagrams` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/sextuple-aspects/sextuple-aspects.service.ts:112` |
| `SpecialtyAspectsEventService.assembleSpecialtyAspectEvent` | 1 | `AspectEventFormattingService.assembleSimpleAspectEvent` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/specialty-aspects/specialty-aspects-event.service.ts:47` |
| `SpecialtyAspectsEventService.getBodyLongitudesWindow` | 1 | `EphemerisService.getLongitudesWindow` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/specialty-aspects/specialty-aspects-event.service.ts:72` |
| `SpecialtyAspectsEventService.getSpecialtyAspect` | 1 | `AspectEventFormattingService.findFirstMatchingAspect` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/specialty-aspects/specialty-aspects-event.service.ts:90` |
| `SpecialtyAspectsEventService.isMatchingAspect` | 1 | `AspectsUtilitiesService.isAspect` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/specialty-aspects/specialty-aspects-event.service.ts:98` |
| `SpecialtyAspectsProgressiveService.detectProgressive` | 1 | `ProgressiveAspectService.buildSimpleAspectFamilyProgressiveEvents` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/specialty-aspects/specialty-aspects-progressive.service.ts:37` |
| `SpecialtyAspectsProgressiveService.getAspectGroupKey` | 1 | `SpecialtyAspectsProgressiveService.specialtyAspectGroupKey` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/specialty-aspects/specialty-aspects-progressive.service.ts:42` |
| `SpecialtyAspectsProgressiveService.getProgressiveEvent` | 1 | `SpecialtyAspectsProgressiveService.getSpecialtyAspectProgressiveEvent` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/specialty-aspects/specialty-aspects-progressive.service.ts:43` |
| `SpecialtyAspectsProgressiveService.pairProgressiveEvents` | 1 | `ProgressiveUtilitiesService.pairProgressiveEvents` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/specialty-aspects/specialty-aspects-progressive.service.ts:45` |
| `SpecialtyAspectsProgressiveService.extractTypedAspectValues` | 1 | `ProgressiveAspectService.extractTypedAspectPartsOrThrow` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/specialty-aspects/specialty-aspects-progressive.service.ts:59` |
| `SpecialtyAspectsProgressiveService.getSpecialtyAspectProgressiveEvent` | 1 | `ProgressiveAspectService.createSimpleAspectProgressiveEvent` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/specialty-aspects/specialty-aspects-progressive.service.ts:85` |
| `SpecialtyAspectsProgressiveService.processAspectGroup` | 1 | `ProgressiveAspectService.buildSimpleAspectFamilyProgressiveEvents` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/specialty-aspects/specialty-aspects-progressive.service.ts:103` |
| `SpecialtyAspectsProgressiveService.getProgressiveEvent` | 1 | `SpecialtyAspectsProgressiveService.getSpecialtyAspectProgressiveEvent` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/specialty-aspects/specialty-aspects-progressive.service.ts:113` |
| `SpecialtyAspectsProgressiveService.pairProgressiveEvents` | 1 | `ProgressiveUtilitiesService.pairProgressiveEvents` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/specialty-aspects/specialty-aspects-progressive.service.ts:115` |
| `SpecialtyAspectsProgressiveService.specialtyAspectGroupKey` | 1 | `ProgressiveAspectService.buildAspectGroupKeyFromTags` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/specialty-aspects/specialty-aspects-progressive.service.ts:129` |
| `SpecialtyAspectsService.constructor` | 1 | `AspectsUtilitiesService.getIsAspect` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/specialty-aspects/specialty-aspects.service.ts:41` |
| `SpecialtyAspectsService.detectBodyPairLongitudes` | 1 | `SpecialtyAspectsEventService.getBodyLongitudesWindow` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/specialty-aspects/specialty-aspects.service.ts:101` |
| `SpecialtyAspectsService.detect` | 1 | `AspectsUtilitiesService.scanUniqueBodyPairsAtMinute` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/specialty-aspects/specialty-aspects.service.ts:183` |
| `SpecialtyAspectsService.detect` | 1 | `SpecialtyAspectsService.detectBodyPairEvent` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/specialty-aspects/specialty-aspects.service.ts:190` |
| `SpecialtyAspectsService.detectActive` | 1 | `AspectsUtilitiesService.getActiveAspectBodies` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/specialty-aspects/specialty-aspects.service.ts:198` |
| `SpecialtyAspectsService.getLongitudesWindow` | 1 | `SpecialtyAspectsEventService.getBodyLongitudesWindow` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/specialty-aspects/specialty-aspects.service.ts:203` |
| `SpecialtyAspectsService.detectProgressive` | 1 | `SpecialtyAspectsProgressiveService.detectProgressive` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/specialty-aspects/specialty-aspects.service.ts:216` |
| `SpecialtyAspectsService.getSpecialtyAspect` | 1 | `SpecialtyAspectsEventService.getSpecialtyAspect` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/specialty-aspects/specialty-aspects.service.ts:224` |
| `StelliumService.buildProgressiveStelliumEvent` | 1 | `AspectEventFormattingService.buildProgressiveCompoundEvent` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/stellium/stellium.service.ts:67` |
| `StelliumService.map(…)` | 1 | `StelliumService.createStelliumEvent` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/stellium/stellium.service.ts:97` |
| `StelliumService.map(…)` | 1 | `bodyDisplayName` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/stellium/stellium.service.ts:111` |
| `StelliumService.maxBy(…)` | 1 | `StelliumService.filter(…)` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/stellium/stellium.service.ts:160` |
| `StelliumService.filter(…)` | 1 | `StelliumService.neighborsOf` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/stellium/stellium.service.ts:160` |
| `StelliumService.map(…)` | 1 | `AspectGraphService.canonicalBodyOrder` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/stellium/stellium.service.ts:194` |
| `StelliumService.groupAspectsByType` | 1 | `AspectGraphService.groupAspectsByType` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/stellium/stellium.service.ts:219` |
| `StelliumService.filter(…)` | 1 | `StelliumService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/stellium/stellium.service.ts:242` |
| `StelliumService.map(…)` | 1 | `bodyDisplayName` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/stellium/stellium.service.ts:243` |
| `StelliumService.detect` | 1 | `StelliumService.composeStelliums` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/stellium/stellium.service.ts:258` |
| `StelliumService.groupBy(…)` | 1 | `StelliumService.stelliumGroupKey` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/stellium/stellium.service.ts:281` |
| `TripleAspectsComposerService.map(…)` | 1 | `bodyDisplayName` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/triple-aspects/triple-aspects-composer.service.ts:59` |
| `TripleAspectsComposerService.buildTripleAspectDescription` | 1 | `bodyDisplayName` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/triple-aspects/triple-aspects-composer.service.ts:83` |
| `TripleAspectsComposerService.buildTripleAspectTags` | 1 | `bodyDisplayName` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/triple-aspects/triple-aspects-composer.service.ts:99` |
| `TripleAspectsComposerService.resolveProgressiveMeta` | 1 | `TripleAspectsComposerService.resolveTripleBody` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/triple-aspects/triple-aspects-composer.service.ts:154` |
| `TripleAspectsComposerService.resolveTripleBody` | 1 | `bodyFromDisplayName` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/triple-aspects/triple-aspects-composer.service.ts:193` |
| `TripleAspectsComposerService.buildProgressiveEvent` | 1 | `TripleAspectsComposerService.buildProgressiveBodiesMeta` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/triple-aspects/triple-aspects-composer.service.ts:204` |
| `TripleAspectsComposerService.findBodiesWithAspectTo` | 1 | `AspectGraphService.findBodiesWithAspectTo` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/triple-aspects/triple-aspects-composer.service.ts:300` |
| `TripleAspectsComposerService.map(…)` | 1 | `bodyDisplayName` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/triple-aspects/triple-aspects-composer.service.ts:317` |
| `TripleAspectsComposerService.haveAspect` | 1 | `AspectGraphService.haveAspect` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/triple-aspects/triple-aspects-composer.service.ts:335` |
| `TripleAspectsDetectorService.canonicalPair` | 1 | `AspectGraphService.canonicalBodyOrder` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/triple-aspects/triple-aspects-detector.service.ts:34` |
| `TripleAspectsDetectorService.checkPatternExists` | 1 | `TripleAspectsDetectorService.isGrandTrine` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/triple-aspects/triple-aspects-detector.service.ts:69` |
| `TripleAspectsDetectorService.checkPatternExists` | 1 | `TripleAspectsDetectorService.isTSquare` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/triple-aspects/triple-aspects-detector.service.ts:119` |
| `TripleAspectsDetectorService.checkPatternExists` | 1 | `TripleAspectsDetectorService.isYod` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/triple-aspects/triple-aspects-detector.service.ts:170` |
| `TripleAspectsDetectorService.groupAspectsByType` | 1 | `AspectGraphService.groupAspectsByType` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/triple-aspects/triple-aspects-detector.service.ts:224` |
| `TripleAspectsDetectorService.isGrandTrine` | 1 | `TripleAspectsComposerService.haveAspect` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/triple-aspects/triple-aspects-detector.service.ts:233` |
| `TripleAspectsDetectorService.isTSquare` | 1 | `TripleAspectsComposerService.haveAspect` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/triple-aspects/triple-aspects-detector.service.ts:265` |
| `TripleAspectsDetectorService.isYod` | 1 | `TripleAspectsComposerService.haveAspect` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/triple-aspects/triple-aspects-detector.service.ts:297` |
| `TripleAspectsService.haveAspect` | 1 | `TripleAspectsService.some(…)` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/triple-aspects/triple-aspects.service.ts:64` |
| `TripleAspectsService.groupBy(…)` | 1 | `TripleAspectsComposerService.getProgressiveGroupKey` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/triple-aspects/triple-aspects.service.ts:115` |
| `AnnualSolarCycleEdgesService.getSunDistance` | 1 | `EphemerisService.getDistanceEphemerisByBody` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/annual-solar-cycle/annual-solar-cycle-edges.service.ts:71` |
| `AnnualSolarCycleEdgesService.anonymous` | 1 | `AnnualSolarCycleEdgesService.getSunLongitude` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/annual-solar-cycle/annual-solar-cycle-edges.service.ts:106` |
| `AnnualSolarCycleEdgesService.detectAt` | 1 | `AnnualSolarCycleEdgesService.detectPointAt` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/annual-solar-cycle/annual-solar-cycle-edges.service.ts:111` |
| `AnnualSolarCycleEdgesService.detectAt` | 1 | `AnnualSolarCycleEdgesService.detectPointAt` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/annual-solar-cycle/annual-solar-cycle-edges.service.ts:117` |
| `AnnualSolarCycleEdgesService.detectAt` | 1 | `AnnualSolarCycleEdgesService.detectApsisAt` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/annual-solar-cycle/annual-solar-cycle-edges.service.ts:123` |
| `DailyCyclesEdgesService.getMoonHorizon` | 1 | `EphemerisService.getAzimuthElevationEphemerisByBody` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles-edges.service.ts:48` |
| `DailyCyclesEdgesService.findEdgeEvents` | 1 | `BoundarySearchService.findEdgeEvents` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles-edges.service.ts:67` |
| `EclipsesEdgesService.filter(…)` | 1 | `EclipsesEdgesService.isUnderway` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/eclipses-edges.service.ts:123` |
| `EclipsesEdgesService.flatMap(…)` | 1 | `EclipsesEdgesService.detectOver` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/eclipses-edges.service.ts:124` |
| `EclipsesEdgesService.map(…)` | 1 | `BoundarySearchService.clip` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/eclipses-edges.service.ts:135` |
| `MonthlyLunarCycleEdgesService.longitude` | 1 | `EphemerisService.getCoordinateFromEphemeris` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/monthly-lunar-cycle/monthly-lunar-cycle-edges.service.ts:86` |
| `MonthlyLunarCycleEdgesService.getMoonDistance` | 1 | `EphemerisService.getDistanceEphemerisByBody` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/monthly-lunar-cycle/monthly-lunar-cycle-edges.service.ts:100` |
| `MonthlyLunarCycleEdgesService.findEdgeEvents` | 1 | `BoundarySearchService.findEdgeEvents` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/monthly-lunar-cycle/monthly-lunar-cycle-edges.service.ts:118` |
| `MonthlyLunarCycleEdgesService.detectAt` | 1 | `MonthlyLunarCycleEdgesService.detectPhaseAt` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/monthly-lunar-cycle/monthly-lunar-cycle-edges.service.ts:121` |
| `MonthlyLunarCycleEdgesService.stateAt` | 1 | `MonthlyLunarCycleEdgesService.getElongation` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/monthly-lunar-cycle/monthly-lunar-cycle-edges.service.ts:122` |
| `MonthlyLunarCycleEdgesService.detectAt` | 1 | `MonthlyLunarCycleEdgesService.detectApsisAt` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/monthly-lunar-cycle/monthly-lunar-cycle-edges.service.ts:128` |
| `PhasesEdgesService.search` | 1 | `BoundarySearchService.findBeyondLimit` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/phases-edges.service.ts:128` |
| `PhasesEdgesService.isInside` | 1 | `PhasesEdgesService.getVisibility` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/phases-edges.service.ts:132` |
| `PhasesEdgesService.find(…)` | 1 | `PhasesEdgesService.some(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/phases-edges.service.ts:149` |
| `PhasesEdgesService.findPeak` | 1 | `PhasesEdgesService.getSeparation` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/phases-edges.service.ts:164` |
| `PhasesEdgesService.position` | 1 | `EphemerisService.getCoordinateFromEphemeris` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/phases-edges.service.ts:194` |
| `PhasesEdgesService.longitude` | 1 | `EphemerisService.getCoordinateFromEphemeris` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/phases-edges.service.ts:224` |
| `PhasesEdgesService.findEdgeEvents` | 1 | `PhasesEdgesService.flatMap(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/phases-edges.service.ts:248` |
| `PhasesEdgesService.detectAt` | 1 | `PhasesEdgesService.detectAt` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/phases-edges.service.ts:251` |
| `PhasesEdgesService.isBoundary` | 1 | `PhasesEdgesService.some(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/phases-edges.service.ts:252` |
| `PhasesEdgesService.stateAt` | 1 | `PhasesEdgesService.getVisibility` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/phases-edges.service.ts:256` |
| `PhasesEdgesService.flatMap(…)` | 1 | `PhasesEdgesService.findElongation` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/phases/phases-edges.service.ts:261` |
| `TwilightsEdgesService.getSunHorizon` | 1 | `EphemerisService.getAzimuthElevationEphemerisByBody` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/modules/edges/twilights-edges.service.ts:44` |
| `TwilightsEdgesService.findEdgeEvents` | 1 | `BoundarySearchService.findEdgeEvents` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/modules/edges/twilights-edges.service.ts:78` |
| `TwilightsEdgesService.stateAt` | 1 | `TwilightsEdgesService.getTwilightBand` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/modules/edges/twilights-edges.service.ts:85` |
| `MetricExpressionsService.forEach(…)` | 1 | `MetricExpressionsService.entriesOf` | `projects/caelundas/caelundas-cli/src/modules/refresh-metrics/modules/metric-expressions/metric-expressions.service.ts:79` |
| `MetricExpressionsService.labelOf` | 1 | `MetricExpressionsService.plainText` | `projects/caelundas/caelundas-cli/src/modules/refresh-metrics/modules/metric-expressions/metric-expressions.service.ts:119` |
| `MetricExpressionsService.reference` | 1 | `MetricExpressionsService.declarationOf` | `projects/caelundas/caelundas-cli/src/modules/refresh-metrics/modules/metric-expressions/metric-expressions.service.ts:152` |
| `MetricExpressionsService.map(…)` | 1 | `MetricExpressionsService.reference` | `projects/caelundas/caelundas-cli/src/modules/refresh-metrics/modules/metric-expressions/metric-expressions.service.ts:167` |
| `MetricExpressionsService.map(…)` | 1 | `MetricExpressionsService.nodeOf` | `projects/caelundas/caelundas-cli/src/modules/refresh-metrics/modules/metric-expressions/metric-expressions.service.ts:193` |
| `MetricExpressionsService.map(…)` | 1 | `MetricExpressionsService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/refresh-metrics/modules/metric-expressions/metric-expressions.service.ts:251` |
| `MetricExpressionsService.line` | 1 | `MetricExpressionsService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/refresh-metrics/modules/metric-expressions/metric-expressions.service.ts:254` |
| `MetricExpressionsService.map(…)` | 1 | `MetricExpressionsService.line` | `projects/caelundas/caelundas-cli/src/modules/refresh-metrics/modules/metric-expressions/metric-expressions.service.ts:260` |
| `MetricExpressionsService.infixOf` | 1 | `MetricExpressionsService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/refresh-metrics/modules/metric-expressions/metric-expressions.service.ts:309` |
| `MetricExpressionsService.map(…)` | 1 | `MetricExpressionsService.infixOf` | `projects/caelundas/caelundas-cli/src/modules/refresh-metrics/modules/metric-expressions/metric-expressions.service.ts:316` |
| `MetricExpressionsService.read` | 1 | `MetricExpressionsService.buildMetricExpressionTrees` | `projects/caelundas/caelundas-cli/src/modules/refresh-metrics/modules/metric-expressions/metric-expressions.service.ts:323` |
| `RefreshMetricsCommand.run` | 1 | `CalendarEventsService.refreshMetrics` | `projects/caelundas/caelundas-cli/src/modules/refresh-metrics/refresh-metrics.command.ts:38` |
| `SkyfieldService.replace` | 1 | `SkyfieldService.insertInBatches` | `projects/caelundas/caelundas-cli/src/modules/skyfield/skyfield.service.ts:157` |
| `SkyfieldService.map(…)` | 1 | `SkyfieldService.measureSeparation` | `projects/caelundas/caelundas-cli/src/modules/skyfield/skyfield.service.ts:261` |
| `SkyfieldService.indexStars` | 1 | `SkyfieldService.toBand` | `projects/caelundas/caelundas-cli/src/modules/skyfield/skyfield.service.ts:277` |
| `SkyfieldService.transaction(…)` | 1 | `SkyfieldService.replace` | `projects/caelundas/caelundas-cli/src/modules/skyfield/skyfield.service.ts:304` |
| `SkyfieldService.map(…)` | 1 | `SkyfieldService.findStar` | `projects/caelundas/caelundas-cli/src/modules/skyfield/skyfield.service.ts:380` |
| `MinorAspectsComposerService.filter(…)` | 1 | `MinorAspectsComposerService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/minor-aspects/minor-aspects-composer.service.ts:101` |
| `MinorAspectsComposerService.map(…)` | 1 | `bodyDisplayName` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/minor-aspects/minor-aspects-composer.service.ts:103` |
| `MinorAspectsComposerService.find(…)` | 1 | `MinorAspectsComposerService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/minor-aspects/minor-aspects-composer.service.ts:107` |
| `MinorAspectsComposerService.filter(…)` | 1 | `MinorAspectsComposerService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/minor-aspects/minor-aspects-composer.service.ts:147` |
| `MinorAspectsComposerService.map(…)` | 1 | `bodyDisplayName` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/minor-aspects/minor-aspects-composer.service.ts:148` |
| `MinorAspectsComposerService.find(…)` | 1 | `MinorAspectsComposerService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/minor-aspects/minor-aspects-composer.service.ts:151` |
| `MinorAspectsComposerService.getLongitudesWindowForBody` | 1 | `AspectCalculationSupportService.getLongitudesWindowForBody` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/minor-aspects/minor-aspects-composer.service.ts:177` |
| `MinorAspectsComposerService.getMinorAspectProgressiveEvent` | 1 | `MinorAspectsComposerService.extractAspectComponents` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/minor-aspects/minor-aspects-composer.service.ts:190` |
| `MinorAspectsComposerService.map(…)` | 1 | `MinorAspectsComposerService.getMinorAspectProgressiveEvent` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/minor-aspects/minor-aspects-composer.service.ts:235` |
| `SpecialtyAspectsComposerService.filter(…)` | 1 | `SpecialtyAspectsComposerService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/specialty-aspects/specialty-aspects-composer.service.ts:92` |
| `SpecialtyAspectsComposerService.map(…)` | 1 | `bodyDisplayName` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/specialty-aspects/specialty-aspects-composer.service.ts:93` |
| `SpecialtyAspectsComposerService.find(…)` | 1 | `SpecialtyAspectsComposerService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/specialty-aspects/specialty-aspects-composer.service.ts:96` |
| `SpecialtyAspectsComposerService.getBodyLongitudesWindow` | 1 | `EphemerisService.getLongitudesWindow` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/specialty-aspects/specialty-aspects-composer.service.ts:140` |
| `SpecialtyAspectsComposerService.filter(…)` | 1 | `SpecialtyAspectsComposerService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/specialty-aspects/specialty-aspects-composer.service.ts:227` |
| `SpecialtyAspectsComposerService.map(…)` | 1 | `bodyDisplayName` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/specialty-aspects/specialty-aspects-composer.service.ts:228` |
| `SpecialtyAspectsComposerService.find(…)` | 1 | `SpecialtyAspectsComposerService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/aspects/modules/specialty-aspects/specialty-aspects-composer.service.ts:231` |

</details>
<!-- callidescope:end -->
