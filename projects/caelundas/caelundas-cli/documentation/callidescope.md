<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/caelundas/caelundas-cli`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 1548 |
| Files | 283 |
| Calls traced | 2007 |
| Call stacks | 166 |
| Deepest stack | 16 |
| Stacks through recursion | 1 |
| Unfollowable calls | 57 |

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
    └─> PerfectiveService.detectByDay(input: Input, options?: PerfectiveOptions): Generator<DetectedCalendarEvent[]> [projects/caelundas/caelundas-cli/src/modules/perfective/perfective.service.ts:229]
       ↳ Detects the perfective events one local day at a time, so a caller can store each day's events before the next day is…
      └─> PerfectiveService.detectDayEvents(…): { events: DetectedCalendarEvent[]; previousAspectBodies: AspectBodies[]; } [projects/caelundas/caelundas-cli/src/modules/perfective/perfective.service.ts:70]
         ↳ Sweeps one day minute-by-minute, aggregating perfective events and rolling aspect state forward.
        └─> PerfectiveService.detectMinuteEvents(…): { aspectBodies: AspectBodies[]; events: DetectedCalendarEvent[]; } [projects/caelundas/caelundas-cli/src/modules/perfective/perfective.service.ts:116]
           ↳ Detects all minute-level event families and returns both events and updated aspect-body state.
          └─> PerfectiveService.detectObservationalEvents(…): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/perfective.service.ts:145]
             ↳ Detects local observational phenomena such as eclipses, crossings, twilights, and rises/sets.
            └─> EclipsesService.detect(…): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/eclipses.service.ts:72]
               ↳ Detects solar and lunar eclipse events at a specific minute.
              └─> EclipseCalculationService.getTopocentricEventsForDetect(…): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/eclipse-calculation/eclipse-calculation.service.ts:272]
                 ↳ Computes the observer's eclipse events: the geocentric lunar type and maximum, with the observer's own solar type from…
                └─> EclipseTopocentricService.getTopocentricEvents(…): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/eclipse-topocentric/eclipse-topocentric.service.ts:370]
                   ↳ The observer's eclipse events at a minute, read from the sky only during a global eclipse; solar types are local, lunar…
                  └─> EclipseTopocentricService.continueSolarOccurrence(…): SolarEclipseType | null [projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/eclipse-topocentric/eclipse-topocentric.service.ts:163]
                     ↳ Carries the observer's solar eclipse into `minute`, keeping its type while visible; null when no minute is visible.
                    └─> EclipseTopocentricService.getFirstLocalSolarEclipseType(…): SolarEclipseType [projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/eclipse-topocentric/eclipse-topocentric.service.ts:229]
                       ↳ The local type of a solar eclipse first seen at `minute`, from its closest visible approach; partial when none can be…
                      └─> EclipseTopocentricService.getClosestVisibleApproach(…): ClosestApproach | null [projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/eclipse-topocentric/eclipse-topocentric.service.ts:191]
                         ↳ The Moon's closest approach to the Sun over the visible run of minutes starting near `minute`; null when none is…
                        └─> EclipseGeometryService.getTopocentricSample(…): TopocentricSample | null [projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/eclipse-geometry/eclipse-geometry.service.ts:330]
                           ↳ The observer's Sun and Moon at one minute, or null when the minute lies past the end of either body's horizon ephemeris.
                          └─> EclipseGeometryService.getTopocentricDisc(ephemeris: AzimuthElevationEphemeris, minuteIso: string): TopocentricDisc [projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/eclipse-geometry/eclipse-geometry.service.ts:128]
                             ↳ Reads one body's topocentric disc at one minute from its horizon ephemeris.
                            └─> EclipseGeometryService.field(…): number [projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/eclipse-geometry/eclipse-geometry.service.ts:132]
                              └─> EphemerisService.getAzimuthElevationFromEphemeris(…): number [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:242]
                                 ↳ Extracts one field of a horizon position: azimuth, elevation, ecliptic latitude or longitude, or semidiameter; throws…
```

**2. `ProgressiveService.anonymous`** — depth ≥ 16 · orphan-root

```text
🚀 ProgressiveService.anonymous(): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/progressive.service.ts:180]
  └─> AspectsService.detectProgressive(events: DetectedCalendarEvent[], window?: SweepWindow): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/aspects.service.ts:258]
     ↳ Pairs forming and dissolving events into spans; given the sweep window, first completes the aspects it cuts off.
    └─> AspectsService.completeCompounds(…): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/aspects.service.ts:82]
       ↳ The compound boundaries the window cut off.
      └─> AspectEdgesService.findJoins(…): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspect-edges/aspect-edges.service.ts:437]
         ↳ The conjunctions by which another body joins a stellium between the window and a boundary replayed outside it, which…
        └─> AspectEdgesService.flatMap(…)(…): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspect-edges/aspect-edges.service.ts:464]
          └─> AspectEdgesService.completeGroup(group: AspectGroup, window: SweepWindow): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspect-edges/aspect-edges.service.ts:159]
             ↳ The boundary events one pair's aspect lacks, at the window start and end.
            └─> AspectEdgesService.flatMap(…)(…): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspect-edges/aspect-edges.service.ts:174]
              └─> AspectEdgesService.findEdge(…): AspectEdge | undefined [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspect-edges/aspect-edges.service.ts:189]
                 ↳ The edge of a pair's orb, searching from a window edge; the range's first or last minute when clipped.
                └─> AspectEdgesService.getOrbMarginAt(group: AspectBodies, minute: Moment): number [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspect-edges/aspect-edges.service.ts:293]
                   ↳ Degrees a pair can still close on its orb's edge at one minute.
                  └─> EphemerisService.getCoordinateEphemerisByBody(…): Partial<Record<"mercury" | "venus" | "mars" | "jupiter" | "saturn" | "uranus" | "neptune" | "pluto" | "mercury aphelion" | "mercury empty focus" | "mercury north node" | "mercury perihelion" | ... 78 more ... | "vesta", CoordinateEphemeris>> [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:257]
                     ↳ Computes minute-by-minute ecliptic coordinates for all requested bodies.
                    └─> EphemerisService.getBodyCoordinateEphemeris(args: { body: Body; end: Moment; start: Moment; }): CoordinateEphemeris [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:83]
                       ↳ Minute-by-minute ecliptic coordinates for one body.
                      └─> EphemerisCoordinateService.computeCalculatedPointBodyMinutes(…): CoordinateEphemeris [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:249]
                         ↳ Computes minute-by-minute coordinates for a calculated point. Returns latitude and longitude in ecliptic coordinates.
                        └─> EphemerisCoordinateService.computeCalculatedPointCoordinate(…): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:91]
                           ↳ Computes a calculated point coordinate (a node, apsis, focus, or fixed point).
                          └─> EphemerisCoordinateService.computeDeepSkyCoordinate(…): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:120]
                             ↳ A deep-sky point's ecliptic position of date: its J2000 equatorial position turned into ecliptic coordinates, then…
                            └─> MathService.getPrecessedEclipticPosition(…): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/math/math.service.ts:148]
                               ↳ The ecliptic longitude and latitude of date, in degrees, of a J2000.0 equatorial position: turned to the J2000.0…
                              └─> MathService.normalizeDegrees(degrees: number): number [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/math/math.service.ts:216]
                                 ↳ Normalizes an angle in degrees to [0, 360).
```

**3. `ProgressiveService.anonymous`** — depth ≥ 16 · orphan-root

```text
🚀 ProgressiveService.anonymous(): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/progressive.service.ts:195]
  └─> IngressesService.detectProgressive(events: DetectedCalendarEvent[], window?: SweepWindow): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/ingresses.service.ts:178]
     ↳ Pairs consecutive ingresses per body into sign stays; given the sweep window, also its edge stays and its decan and…
    └─> IngressStaysService.detect(events: DetectedCalendarEvent[], window: SweepWindow): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/modules/ingress-stays/ingress-stays.service.ts:177]
       ↳ Every ingress body's stays in each decan and half of a sign across a window, edges at their true minute.
      └─> IngressStaysService.flatMap(…)(…): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/modules/ingress-stays/ingress-stays.service.ts:181]
        └─> IngressStaysService.flatMap(…)(…): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/modules/ingress-stays/ingress-stays.service.ts:182]
          └─> IngressStaysService.getStays(…): ZoneStay[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/modules/ingress-stays/ingress-stays.service.ts:134]
             ↳ A body's stays in each slice, from the one underway at the window start to the one outlasting its end.
            └─> SignTransitsService.getZoneEntry(…): { index: number; start: Moment; } [projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/modules/sign-transits/sign-transits.service.ts:153]
               ↳ The zone a sweep's first stay was in, and the minute it began; the range's first minute when it ends first.
              └─> SignTransitsService.getZoneAt(body: Body, minute: Moment, size: number): number [projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/modules/sign-transits/sign-transits.service.ts:145]
                 ↳ The zone, a slice of `size` degrees counted from 0° Aries, a body is in at one minute.
                └─> SignTransitsService.getLongitudeAt(body: Body, minute: Moment): number [projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/modules/sign-transits/sign-transits.service.ts:116]
                   ↳ The ecliptic longitude of a body at one minute, sampled directly from the ephemeris.
                  └─> EphemerisService.getCoordinateEphemerisByBody(…): Partial<Record<"mercury" | "venus" | "mars" | "jupiter" | "saturn" | "uranus" | "neptune" | "pluto" | "mercury aphelion" | "mercury empty focus" | "mercury north node" | "mercury perihelion" | ... 78 more ... | "vesta", CoordinateEphemeris>> [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:257]
                     ↳ Computes minute-by-minute ecliptic coordinates for all requested bodies.
                    └─> EphemerisService.getBodyCoordinateEphemeris(args: { body: Body; end: Moment; start: Moment; }): CoordinateEphemeris [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:83]
                       ↳ Minute-by-minute ecliptic coordinates for one body.
                      └─> EphemerisCoordinateService.computeCalculatedPointBodyMinutes(…): CoordinateEphemeris [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:249]
                         ↳ Computes minute-by-minute coordinates for a calculated point. Returns latitude and longitude in ecliptic coordinates.
                        └─> EphemerisCoordinateService.computeCalculatedPointCoordinate(…): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:91]
                           ↳ Computes a calculated point coordinate (a node, apsis, focus, or fixed point).
                          └─> EphemerisCoordinateService.computeDeepSkyCoordinate(…): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:120]
                             ↳ A deep-sky point's ecliptic position of date: its J2000 equatorial position turned into ecliptic coordinates, then…
                            └─> MathService.getPrecessedEclipticPosition(…): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/math/math.service.ts:148]
                               ↳ The ecliptic longitude and latitude of date, in degrees, of a J2000.0 equatorial position: turned to the J2000.0…
                              └─> MathService.normalizeDegrees(degrees: number): number [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/math/math.service.ts:216]
                                 ↳ Normalizes an angle in degrees to [0, 360).
```

<details>
<summary>163 more call stacks</summary>

**4. `PerfectiveService.detect`** — depth ≥ 15 · orphan-root

```text
🚀 PerfectiveService.detect(input: Input, options?: PerfectiveOptions): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/perfective.service.ts:218]
   ↳ Detects all perfective (instantaneous) astronomical events within the given date range.
  └─> PerfectiveService.detectByDay(input: Input, options?: PerfectiveOptions): Generator<DetectedCalendarEvent[]> [projects/caelundas/caelundas-cli/src/modules/perfective/perfective.service.ts:229]
     ↳ Detects the perfective events one local day at a time, so a caller can store each day's events before the next day is…
    └─> PerfectiveService.detectDayEvents(…): { events: DetectedCalendarEvent[]; previousAspectBodies: AspectBodies[]; } [projects/caelundas/caelundas-cli/src/modules/perfective/perfective.service.ts:70]
       ↳ Sweeps one day minute-by-minute, aggregating perfective events and rolling aspect state forward.
      └─> PerfectiveService.detectMinuteEvents(…): { aspectBodies: AspectBodies[]; events: DetectedCalendarEvent[]; } [projects/caelundas/caelundas-cli/src/modules/perfective/perfective.service.ts:116]
         ↳ Detects all minute-level event families and returns both events and updated aspect-body state.
        └─> PerfectiveService.detectObservationalEvents(…): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/perfective.service.ts:145]
           ↳ Detects local observational phenomena such as eclipses, crossings, twilights, and rises/sets.
          └─> EclipsesService.detect(…): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/eclipses.service.ts:72]
             ↳ Detects solar and lunar eclipse events at a specific minute.
            └─> EclipseCalculationService.getTopocentricEventsForDetect(…): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/eclipse-calculation/eclipse-calculation.service.ts:272]
               ↳ Computes the observer's eclipse events: the geocentric lunar type and maximum, with the observer's own solar type from…
              └─> EclipseTopocentricService.getTopocentricEvents(…): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/eclipse-topocentric/eclipse-topocentric.service.ts:370]
                 ↳ The observer's eclipse events at a minute, read from the sky only during a global eclipse; solar types are local, lunar…
                └─> EclipseTopocentricService.continueSolarOccurrence(…): SolarEclipseType | null [projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/eclipse-topocentric/eclipse-topocentric.service.ts:163]
                   ↳ Carries the observer's solar eclipse into `minute`, keeping its type while visible; null when no minute is visible.
                  └─> EclipseTopocentricService.getFirstLocalSolarEclipseType(…): SolarEclipseType [projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/eclipse-topocentric/eclipse-topocentric.service.ts:229]
                     ↳ The local type of a solar eclipse first seen at `minute`, from its closest visible approach; partial when none can be…
                    └─> EclipseTopocentricService.getClosestVisibleApproach(…): ClosestApproach | null [projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/eclipse-topocentric/eclipse-topocentric.service.ts:191]
                       ↳ The Moon's closest approach to the Sun over the visible run of minutes starting near `minute`; null when none is…
                      └─> EclipseGeometryService.getTopocentricSample(…): TopocentricSample | null [projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/eclipse-geometry/eclipse-geometry.service.ts:330]
                         ↳ The observer's Sun and Moon at one minute, or null when the minute lies past the end of either body's horizon ephemeris.
                        └─> EclipseGeometryService.getTopocentricDisc(ephemeris: AzimuthElevationEphemeris, minuteIso: string): TopocentricDisc [projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/eclipse-geometry/eclipse-geometry.service.ts:128]
                           ↳ Reads one body's topocentric disc at one minute from its horizon ephemeris.
                          └─> EclipseGeometryService.field(…): number [projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/eclipse-geometry/eclipse-geometry.service.ts:132]
                            └─> EphemerisService.getAzimuthElevationFromEphemeris(…): number [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:242]
                               ↳ Extracts one field of a horizon position: azimuth, elevation, ecliptic latitude or longitude, or semidiameter; throws…
```

**5. `ProgressiveService.anonymous`** — depth ≥ 13 · orphan-root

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
            └─> EphemerisService.getCoordinateEphemerisByBody(…): Partial<Record<"mercury" | "venus" | "mars" | "jupiter" | "saturn" | "uranus" | "neptune" | "pluto" | "mercury aphelion" | "mercury empty focus" | "mercury north node" | "mercury perihelion" | ... 78 more ... | "vesta", CoordinateEphemeris>> [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:257]
               ↳ Computes minute-by-minute ecliptic coordinates for all requested bodies.
              └─> EphemerisService.getBodyCoordinateEphemeris(args: { body: Body; end: Moment; start: Moment; }): CoordinateEphemeris [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:83]
                 ↳ Minute-by-minute ecliptic coordinates for one body.
                └─> EphemerisCoordinateService.computeCalculatedPointBodyMinutes(…): CoordinateEphemeris [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:249]
                   ↳ Computes minute-by-minute coordinates for a calculated point. Returns latitude and longitude in ecliptic coordinates.
                  └─> EphemerisCoordinateService.computeCalculatedPointCoordinate(…): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:91]
                     ↳ Computes a calculated point coordinate (a node, apsis, focus, or fixed point).
                    └─> EphemerisCoordinateService.computeDeepSkyCoordinate(…): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:120]
                       ↳ A deep-sky point's ecliptic position of date: its J2000 equatorial position turned into ecliptic coordinates, then…
                      └─> MathService.getPrecessedEclipticPosition(…): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/math/math.service.ts:148]
                         ↳ The ecliptic longitude and latitude of date, in degrees, of a J2000.0 equatorial position: turned to the J2000.0…
                        └─> MathService.normalizeDegrees(degrees: number): number [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/math/math.service.ts:216]
                           ↳ Normalizes an angle in degrees to [0, 360).
```

**6. `MetricExpressionsCommand.run`** — depth ≥ 11 · decorated-method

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

**7. `AspectEdgesService.measure`** — depth ≥ 10 · orphan-root

```text
🚀 AspectEdgesService.measure(minute: Moment): number [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspect-edges/aspect-edges.service.ts:249]
  └─> AspectEdgesService.map(…)(…): number [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspect-edges/aspect-edges.service.ts:251]
    └─> AspectEdgesService.getOrbMarginAt(group: AspectBodies, minute: Moment): number [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspect-edges/aspect-edges.service.ts:293]
       ↳ Degrees a pair can still close on its orb's edge at one minute.
      └─> EphemerisService.getCoordinateEphemerisByBody(…): Partial<Record<"mercury" | "venus" | "mars" | "jupiter" | "saturn" | "uranus" | "neptune" | "pluto" | "mercury aphelion" | "mercury empty focus" | "mercury north node" | "mercury perihelion" | ... 78 more ... | "vesta", CoordinateEphemeris>> [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:257]
         ↳ Computes minute-by-minute ecliptic coordinates for all requested bodies.
        └─> EphemerisService.getBodyCoordinateEphemeris(args: { body: Body; end: Moment; start: Moment; }): CoordinateEphemeris [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:83]
           ↳ Minute-by-minute ecliptic coordinates for one body.
          └─> EphemerisCoordinateService.computeCalculatedPointBodyMinutes(…): CoordinateEphemeris [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:249]
             ↳ Computes minute-by-minute coordinates for a calculated point. Returns latitude and longitude in ecliptic coordinates.
            └─> EphemerisCoordinateService.computeCalculatedPointCoordinate(…): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:91]
               ↳ Computes a calculated point coordinate (a node, apsis, focus, or fixed point).
              └─> EphemerisCoordinateService.computeDeepSkyCoordinate(…): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:120]
                 ↳ A deep-sky point's ecliptic position of date: its J2000 equatorial position turned into ecliptic coordinates, then…
                └─> MathService.getPrecessedEclipticPosition(…): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/math/math.service.ts:148]
                   ↳ The ecliptic longitude and latitude of date, in degrees, of a J2000.0 equatorial position: turned to the J2000.0…
                  └─> MathService.normalizeDegrees(degrees: number): number [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/math/math.service.ts:216]
                     ↳ Normalizes an angle in degrees to [0, 360).
```

**8. `SignTransitsService.getSignAt`** — depth ≥ 10 · orphan-root

```text
🚀 SignTransitsService.getSignAt(body: Body, minute: Moment): Sign [projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/modules/sign-transits/sign-transits.service.ts:137]
   ↳ The sign a body is in at one minute, sampled directly from the ephemeris.
  └─> SignTransitsService.getZoneAt(body: Body, minute: Moment, size: number): number [projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/modules/sign-transits/sign-transits.service.ts:145]
     ↳ The zone, a slice of `size` degrees counted from 0° Aries, a body is in at one minute.
    └─> SignTransitsService.getLongitudeAt(body: Body, minute: Moment): number [projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/modules/sign-transits/sign-transits.service.ts:116]
       ↳ The ecliptic longitude of a body at one minute, sampled directly from the ephemeris.
      └─> EphemerisService.getCoordinateEphemerisByBody(…): Partial<Record<"mercury" | "venus" | "mars" | "jupiter" | "saturn" | "uranus" | "neptune" | "pluto" | "mercury aphelion" | "mercury empty focus" | "mercury north node" | "mercury perihelion" | ... 78 more ... | "vesta", CoordinateEphemeris>> [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:257]
         ↳ Computes minute-by-minute ecliptic coordinates for all requested bodies.
        └─> EphemerisService.getBodyCoordinateEphemeris(args: { body: Body; end: Moment; start: Moment; }): CoordinateEphemeris [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:83]
           ↳ Minute-by-minute ecliptic coordinates for one body.
          └─> EphemerisCoordinateService.computeCalculatedPointBodyMinutes(…): CoordinateEphemeris [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:249]
             ↳ Computes minute-by-minute coordinates for a calculated point. Returns latitude and longitude in ecliptic coordinates.
            └─> EphemerisCoordinateService.computeCalculatedPointCoordinate(…): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:91]
               ↳ Computes a calculated point coordinate (a node, apsis, focus, or fixed point).
              └─> EphemerisCoordinateService.computeDeepSkyCoordinate(…): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:120]
                 ↳ A deep-sky point's ecliptic position of date: its J2000 equatorial position turned into ecliptic coordinates, then…
                └─> MathService.getPrecessedEclipticPosition(…): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/math/math.service.ts:148]
                   ↳ The ecliptic longitude and latitude of date, in degrees, of a J2000.0 equatorial position: turned to the J2000.0…
                  └─> MathService.normalizeDegrees(degrees: number): number [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/math/math.service.ts:216]
                     ↳ Normalizes an angle in degrees to [0, 360).
```

**9. `PhasesEdgesService.detectAt`** — depth ≥ 10 · orphan-root

```text
🚀 PhasesEdgesService.detectAt(minute: moment.Moment): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/phases-edges/phases-edges.service.ts:256]
  └─> PhasesEdgesService.detectAt(…): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/phases-edges/phases-edges.service.ts:62]
     ↳ Detects the phase events a planet has at a minute, from the ephemeris a sweep would have read around it.
    └─> PhasesService.getMartianPhaseEvents(args: MartianPhaseEventArguments): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/phases/phases.service.ts:145]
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
                  └─> MathService.normalizeDegrees(degrees: number): number [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/math/math.service.ts:216]
                     ↳ Normalizes an angle in degrees to [0, 360).
```

**10. `TwilightsEdgesService.stateAt`** — depth ≥ 10 · orphan-root

```text
🚀 TwilightsEdgesService.stateAt(minute: Moment): number [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/twilights-edges/twilights-edges.service.ts:89]
  └─> TwilightsEdgesService.getTwilightBand(input: Input, minute: Moment): number [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/twilights-edges/twilights-edges.service.ts:66]
     ↳ Which band of the twilights the Sun is in at a minute: below astronomical twilight, in it, in nautical twilight, or…
    └─> TwilightsEdgesService.getSunHorizon(input: Input, minute: Moment, margin: number): AzimuthElevationEphemeris [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/twilights-edges/twilights-edges.service.ts:45]
       ↳ The Sun's horizon positions at the observer, a minute either side.
      └─> EphemerisService.getAzimuthElevationEphemerisByBody(…): Partial<Record<"jupiter" | "mars" | "mercury" | "moon" | "neptune" | "pluto" | "saturn" | "sun" | "uranus" | "venus" | "astraea" | "ceres" | "chiron" | "eris" | "gonggong" | "haumea" | "hebe" | ... 73 more ... | "supergalactic center", AzimuthElevationEphemeris>> [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:213]
         ↳ Computes minute-by-minute horizontal coordinates (azimuth, apparent elevation) for the requested bodies at the…
        └─> EphemerisHorizonService.computeAzimuthElevationForBody(…): AzimuthElevationEphemeris [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-horizon/ephemeris-horizon.service.ts:43]
           ↳ Minute-by-minute azimuth and apparent elevation for a body at the observer's location; azimuth runs clockwise from…
          └─> EphemerisHorizonService.computeAzimuthElevationForMinute(…): HorizonPosition [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-horizon/ephemeris-horizon.service.ts:70]
             ↳ Horizontal coordinates for a body at one moment, with parallax applied; Swiss Ephemeris measures azimuth from South, so…
            └─> EphemerisCoordinateService.getTopocentricBodyCoordinates(…): { distance: number; latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:314]
               ↳ Apparent ecliptic position from sea level rather than Earth's center; `set_topo` is global state, so it is set on every…
              └─> EphemerisCoordinateService.computeBodyCoordinates(…): { distance: number; distanceSpeed: number; latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:62]
                 ↳ Computes body ecliptic coordinates (longitude, latitude, distance) with the given flags.
                └─> EphemerisConstantsService.assertSwissEphemerisResult(result: { error: string; flag: number; }, subject: SwissEphemerisSubject): void [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-constants/ephemeris-constants.service.ts:63]
                   ↳ Throws unless a `calc` or `pheno_ut` result came from the Swiss Ephemeris files; a built-in fallback throws…
                  └─> EphemerisUnavailableError.constructor(…): EphemerisUnavailableError [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.constants.ts:216]
```

**11. `AspectEdgesService.measure`** — depth ≥ 9 · orphan-root

```text
🚀 AspectEdgesService.measure(minute: Moment): number [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspect-edges/aspect-edges.service.ts:210]
  └─> AspectEdgesService.getOrbMarginAt(group: AspectBodies, minute: Moment): number [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspect-edges/aspect-edges.service.ts:293]
     ↳ Degrees a pair can still close on its orb's edge at one minute.
    └─> EphemerisService.getCoordinateEphemerisByBody(…): Partial<Record<"mercury" | "venus" | "mars" | "jupiter" | "saturn" | "uranus" | "neptune" | "pluto" | "mercury aphelion" | "mercury empty focus" | "mercury north node" | "mercury perihelion" | ... 78 more ... | "vesta", CoordinateEphemeris>> [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:257]
       ↳ Computes minute-by-minute ecliptic coordinates for all requested bodies.
      └─> EphemerisService.getBodyCoordinateEphemeris(args: { body: Body; end: Moment; start: Moment; }): CoordinateEphemeris [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:83]
         ↳ Minute-by-minute ecliptic coordinates for one body.
        └─> EphemerisCoordinateService.computeCalculatedPointBodyMinutes(…): CoordinateEphemeris [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:249]
           ↳ Computes minute-by-minute coordinates for a calculated point. Returns latitude and longitude in ecliptic coordinates.
          └─> EphemerisCoordinateService.computeCalculatedPointCoordinate(…): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:91]
             ↳ Computes a calculated point coordinate (a node, apsis, focus, or fixed point).
            └─> EphemerisCoordinateService.computeDeepSkyCoordinate(…): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:120]
               ↳ A deep-sky point's ecliptic position of date: its J2000 equatorial position turned into ecliptic coordinates, then…
              └─> MathService.getPrecessedEclipticPosition(…): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/math/math.service.ts:148]
                 ↳ The ecliptic longitude and latitude of date, in degrees, of a J2000.0 equatorial position: turned to the J2000.0…
                └─> MathService.normalizeDegrees(degrees: number): number [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/math/math.service.ts:216]
                   ↳ Normalizes an angle in degrees to [0, 360).
```

**12. `SignTransitsService.measure`** — depth ≥ 9 · orphan-root

```text
🚀 SignTransitsService.measure(minute: Moment): number [projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/modules/sign-transits/sign-transits.service.ts:72]
  └─> SignTransitsService.getLongitudeAt(body: Body, minute: Moment): number [projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/modules/sign-transits/sign-transits.service.ts:116]
     ↳ The ecliptic longitude of a body at one minute, sampled directly from the ephemeris.
    └─> EphemerisService.getCoordinateEphemerisByBody(…): Partial<Record<"mercury" | "venus" | "mars" | "jupiter" | "saturn" | "uranus" | "neptune" | "pluto" | "mercury aphelion" | "mercury empty focus" | "mercury north node" | "mercury perihelion" | ... 78 more ... | "vesta", CoordinateEphemeris>> [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:257]
       ↳ Computes minute-by-minute ecliptic coordinates for all requested bodies.
      └─> EphemerisService.getBodyCoordinateEphemeris(args: { body: Body; end: Moment; start: Moment; }): CoordinateEphemeris [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:83]
         ↳ Minute-by-minute ecliptic coordinates for one body.
        └─> EphemerisCoordinateService.computeCalculatedPointBodyMinutes(…): CoordinateEphemeris [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:249]
           ↳ Computes minute-by-minute coordinates for a calculated point. Returns latitude and longitude in ecliptic coordinates.
          └─> EphemerisCoordinateService.computeCalculatedPointCoordinate(…): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:91]
             ↳ Computes a calculated point coordinate (a node, apsis, focus, or fixed point).
            └─> EphemerisCoordinateService.computeDeepSkyCoordinate(…): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:120]
               ↳ A deep-sky point's ecliptic position of date: its J2000 equatorial position turned into ecliptic coordinates, then…
              └─> MathService.getPrecessedEclipticPosition(…): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/math/math.service.ts:148]
                 ↳ The ecliptic longitude and latitude of date, in degrees, of a J2000.0 equatorial position: turned to the J2000.0…
                └─> MathService.normalizeDegrees(degrees: number): number [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/math/math.service.ts:216]
                   ↳ Normalizes an angle in degrees to [0, 360).
```

**13. `PhasesService.detect`** — depth 9 · orphan-root

```text
🚀 PhasesService.detect(args: DetectPlanetaryEventsArguments): DetectedCalendarEvent[] ⚠ deprecated [projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/phases/phases.service.ts:54]
   ↳ Detects planetary phase events at a minute for Venus, Mercury, and Mars.
  └─> PhasesService.getMartianPhaseEvents(args: MartianPhaseEventArguments): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/phases/phases.service.ts:145]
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
                └─> MathService.normalizeDegrees(degrees: number): number [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/math/math.service.ts:216]
                   ↳ Normalizes an angle in degrees to [0, 360).
```

**14. `RetrogradesService.isInside`** — depth ≥ 9 · orphan-root

```text
🚀 RetrogradesService.isInside(minute: moment.Moment): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/retrogrades/retrogrades.service.ts:96]
  └─> RetrogradesService.isRetrogradeAt(body: RetrogradeBody, minute: Moment): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/retrogrades/retrogrades.service.ts:364]
     ↳ Whether a planet moves backward at a minute: its longitude falls over the next minute.
    └─> EphemerisService.getCoordinateEphemerisByBody(…): Partial<Record<"mercury" | "venus" | "mars" | "jupiter" | "saturn" | "uranus" | "neptune" | "pluto" | "mercury aphelion" | "mercury empty focus" | "mercury north node" | "mercury perihelion" | ... 78 more ... | "vesta", CoordinateEphemeris>> [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:257]
       ↳ Computes minute-by-minute ecliptic coordinates for all requested bodies.
      └─> EphemerisService.getBodyCoordinateEphemeris(args: { body: Body; end: Moment; start: Moment; }): CoordinateEphemeris [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:83]
         ↳ Minute-by-minute ecliptic coordinates for one body.
        └─> EphemerisCoordinateService.computeCalculatedPointBodyMinutes(…): CoordinateEphemeris [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:249]
           ↳ Computes minute-by-minute coordinates for a calculated point. Returns latitude and longitude in ecliptic coordinates.
          └─> EphemerisCoordinateService.computeCalculatedPointCoordinate(…): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:91]
             ↳ Computes a calculated point coordinate (a node, apsis, focus, or fixed point).
            └─> EphemerisCoordinateService.computeDeepSkyCoordinate(…): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:120]
               ↳ A deep-sky point's ecliptic position of date: its J2000 equatorial position turned into ecliptic coordinates, then…
              └─> MathService.getPrecessedEclipticPosition(…): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/math/math.service.ts:148]
                 ↳ The ecliptic longitude and latitude of date, in degrees, of a J2000.0 equatorial position: turned to the J2000.0…
                └─> MathService.normalizeDegrees(degrees: number): number [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/math/math.service.ts:216]
                   ↳ Normalizes an angle in degrees to [0, 360).
```

**15. `DetectEventsCommand.store`** — depth ≥ 9 · orphan-root

```text
🚀 DetectEventsCommand.store(events: DetectedCalendarEvent[]): Promise<void> [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/detect-events.command.ts:119]
  └─> CalendarEventsService.upsert(…): Promise<void> [projects/caelundas/caelundas-cli/src/modules/calendar-events/calendar-events.service.ts:276]
     ↳ Writes one observer's events in a single transaction, then rebuilds the read tag trees, once it commits, unless…
    └─> CalendarEventsService.transaction(…)(manager: EntityManager): Promise<void> [projects/caelundas/caelundas-cli/src/modules/calendar-events/calendar-events.service.ts:303]
      └─> TagsService.resolve(…): Promise<Map<string, string>> [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/tags/tags.service.ts:187]
         ↳ Maps each path to its last node's id, saving missing nodes in the caller's transaction.
        └─> TagsService.ensurePath(manager: EntityManager, path: TagPath, known: KnownTags): Promise<string> [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/tags/tags.service.ts:65]
           ↳ The id of a path's last node, saving missing nodes on the way down and recording them in `known`.
          └─> TagsService.saveNode(…): Promise<string> [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/tags/tags.service.ts:136]
             ↳ Saves the node a path ends in, under its parent, and returns its id.
            └─> tagSlugPath(path: readonly string[]): string [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/tags/tags.utilities.ts:25]
               ↳ A path of tag names as one string: the slug of each, joined by `_`.
              └─> map(…)(name: string): string [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/tags/tags.utilities.ts:26]
                └─> tagSlug(name: string): string [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/tags/tags.utilities.ts:7]
                   ↳ A tag name as its `tags.slug` column holds it: lowercase, runs of other characters as one `-`, trimmed.
```

**16. `AnnualSolarCycleEdgesService.detectAt`** — depth ≥ 9 · orphan-root

```text
🚀 AnnualSolarCycleEdgesService.detectAt(minute: Moment): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/annual-solar-cycle-edges/annual-solar-cycle-edges.service.ts:123]
  └─> AnnualSolarCycleEdgesService.detectPointAt(minute: Moment): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/annual-solar-cycle-edges/annual-solar-cycle-edges.service.ts:59]
     ↳ Detects the point of the year reached at a minute.
    └─> EphemerisService.getCoordinateEphemerisByBody(…): Partial<Record<"mercury" | "venus" | "mars" | "jupiter" | "saturn" | "uranus" | "neptune" | "pluto" | "mercury aphelion" | "mercury empty focus" | "mercury north node" | "mercury perihelion" | ... 78 more ... | "vesta", CoordinateEphemeris>> [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:257]
       ↳ Computes minute-by-minute ecliptic coordinates for all requested bodies.
      └─> EphemerisService.getBodyCoordinateEphemeris(args: { body: Body; end: Moment; start: Moment; }): CoordinateEphemeris [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:83]
         ↳ Minute-by-minute ecliptic coordinates for one body.
        └─> EphemerisCoordinateService.computeCalculatedPointBodyMinutes(…): CoordinateEphemeris [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:249]
           ↳ Computes minute-by-minute coordinates for a calculated point. Returns latitude and longitude in ecliptic coordinates.
          └─> EphemerisCoordinateService.computeCalculatedPointCoordinate(…): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:91]
             ↳ Computes a calculated point coordinate (a node, apsis, focus, or fixed point).
            └─> EphemerisCoordinateService.computeDeepSkyCoordinate(…): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:120]
               ↳ A deep-sky point's ecliptic position of date: its J2000 equatorial position turned into ecliptic coordinates, then…
              └─> MathService.getPrecessedEclipticPosition(…): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/math/math.service.ts:148]
                 ↳ The ecliptic longitude and latitude of date, in degrees, of a J2000.0 equatorial position: turned to the J2000.0…
                └─> MathService.normalizeDegrees(degrees: number): number [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/math/math.service.ts:216]
                   ↳ Normalizes an angle in degrees to [0, 360).
```

**17. `AnnualSolarCycleEdgesService.stateAt`** — depth ≥ 9 · orphan-root

```text
🚀 AnnualSolarCycleEdgesService.stateAt(minute: Moment): number [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/annual-solar-cycle-edges/annual-solar-cycle-edges.service.ts:124]
  └─> AnnualSolarCycleEdgesService.getSunLongitude(minute: Moment): number [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/annual-solar-cycle-edges/annual-solar-cycle-edges.service.ts:88]
     ↳ The Sun's ecliptic longitude at a minute.
    └─> EphemerisService.getCoordinateEphemerisByBody(…): Partial<Record<"mercury" | "venus" | "mars" | "jupiter" | "saturn" | "uranus" | "neptune" | "pluto" | "mercury aphelion" | "mercury empty focus" | "mercury north node" | "mercury perihelion" | ... 78 more ... | "vesta", CoordinateEphemeris>> [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:257]
       ↳ Computes minute-by-minute ecliptic coordinates for all requested bodies.
      └─> EphemerisService.getBodyCoordinateEphemeris(args: { body: Body; end: Moment; start: Moment; }): CoordinateEphemeris [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:83]
         ↳ Minute-by-minute ecliptic coordinates for one body.
        └─> EphemerisCoordinateService.computeCalculatedPointBodyMinutes(…): CoordinateEphemeris [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:249]
           ↳ Computes minute-by-minute coordinates for a calculated point. Returns latitude and longitude in ecliptic coordinates.
          └─> EphemerisCoordinateService.computeCalculatedPointCoordinate(…): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:91]
             ↳ Computes a calculated point coordinate (a node, apsis, focus, or fixed point).
            └─> EphemerisCoordinateService.computeDeepSkyCoordinate(…): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:120]
               ↳ A deep-sky point's ecliptic position of date: its J2000 equatorial position turned into ecliptic coordinates, then…
              └─> MathService.getPrecessedEclipticPosition(…): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/math/math.service.ts:148]
                 ↳ The ecliptic longitude and latitude of date, in degrees, of a J2000.0 equatorial position: turned to the J2000.0…
                └─> MathService.normalizeDegrees(degrees: number): number [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/math/math.service.ts:216]
                   ↳ Normalizes an angle in degrees to [0, 360).
```

**18. `DailyCyclesEdgesService.detectAt`** — depth ≥ 9 · orphan-root

```text
🚀 DailyCyclesEdgesService.detectAt(minute: Moment): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/daily-cycles-edges/daily-cycles-edges.service.ts:71]
  └─> DailyCyclesEdgesService.getMoonHorizon(input: Input, minute: Moment): AzimuthElevationEphemeris [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/daily-cycles-edges/daily-cycles-edges.service.ts:47]
     ↳ The Moon's horizon positions at the observer, a minute either side.
    └─> EphemerisService.getAzimuthElevationEphemerisByBody(…): Partial<Record<"jupiter" | "mars" | "mercury" | "moon" | "neptune" | "pluto" | "saturn" | "sun" | "uranus" | "venus" | "astraea" | "ceres" | "chiron" | "eris" | "gonggong" | "haumea" | "hebe" | ... 73 more ... | "supergalactic center", AzimuthElevationEphemeris>> [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:213]
       ↳ Computes minute-by-minute horizontal coordinates (azimuth, apparent elevation) for the requested bodies at the…
      └─> EphemerisHorizonService.computeAzimuthElevationForBody(…): AzimuthElevationEphemeris [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-horizon/ephemeris-horizon.service.ts:43]
         ↳ Minute-by-minute azimuth and apparent elevation for a body at the observer's location; azimuth runs clockwise from…
        └─> EphemerisHorizonService.computeAzimuthElevationForMinute(…): HorizonPosition [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-horizon/ephemeris-horizon.service.ts:70]
           ↳ Horizontal coordinates for a body at one moment, with parallax applied; Swiss Ephemeris measures azimuth from South, so…
          └─> EphemerisCoordinateService.getTopocentricBodyCoordinates(…): { distance: number; latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:314]
             ↳ Apparent ecliptic position from sea level rather than Earth's center; `set_topo` is global state, so it is set on every…
            └─> EphemerisCoordinateService.computeBodyCoordinates(…): { distance: number; distanceSpeed: number; latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:62]
               ↳ Computes body ecliptic coordinates (longitude, latitude, distance) with the given flags.
              └─> EphemerisConstantsService.assertSwissEphemerisResult(result: { error: string; flag: number; }, subject: SwissEphemerisSubject): void [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-constants/ephemeris-constants.service.ts:63]
                 ↳ Throws unless a `calc` or `pheno_ut` result came from the Swiss Ephemeris files; a built-in fallback throws…
                └─> EphemerisUnavailableError.constructor(…): EphemerisUnavailableError [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.constants.ts:216]
```

**19. `DailyCyclesEdgesService.stateAt`** — depth ≥ 9 · orphan-root

```text
🚀 DailyCyclesEdgesService.stateAt(minute: Moment): boolean [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/daily-cycles-edges/daily-cycles-edges.service.ts:78]
  └─> DailyCyclesEdgesService.getMoonHorizon(input: Input, minute: Moment): AzimuthElevationEphemeris [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/daily-cycles-edges/daily-cycles-edges.service.ts:47]
     ↳ The Moon's horizon positions at the observer, a minute either side.
    └─> EphemerisService.getAzimuthElevationEphemerisByBody(…): Partial<Record<"jupiter" | "mars" | "mercury" | "moon" | "neptune" | "pluto" | "saturn" | "sun" | "uranus" | "venus" | "astraea" | "ceres" | "chiron" | "eris" | "gonggong" | "haumea" | "hebe" | ... 73 more ... | "supergalactic center", AzimuthElevationEphemeris>> [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:213]
       ↳ Computes minute-by-minute horizontal coordinates (azimuth, apparent elevation) for the requested bodies at the…
      └─> EphemerisHorizonService.computeAzimuthElevationForBody(…): AzimuthElevationEphemeris [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-horizon/ephemeris-horizon.service.ts:43]
         ↳ Minute-by-minute azimuth and apparent elevation for a body at the observer's location; azimuth runs clockwise from…
        └─> EphemerisHorizonService.computeAzimuthElevationForMinute(…): HorizonPosition [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-horizon/ephemeris-horizon.service.ts:70]
           ↳ Horizontal coordinates for a body at one moment, with parallax applied; Swiss Ephemeris measures azimuth from South, so…
          └─> EphemerisCoordinateService.getTopocentricBodyCoordinates(…): { distance: number; latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:314]
             ↳ Apparent ecliptic position from sea level rather than Earth's center; `set_topo` is global state, so it is set on every…
            └─> EphemerisCoordinateService.computeBodyCoordinates(…): { distance: number; distanceSpeed: number; latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:62]
               ↳ Computes body ecliptic coordinates (longitude, latitude, distance) with the given flags.
              └─> EphemerisConstantsService.assertSwissEphemerisResult(result: { error: string; flag: number; }, subject: SwissEphemerisSubject): void [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-constants/ephemeris-constants.service.ts:63]
                 ↳ Throws unless a `calc` or `pheno_ut` result came from the Swiss Ephemeris files; a built-in fallback throws…
                └─> EphemerisUnavailableError.constructor(…): EphemerisUnavailableError [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.constants.ts:216]
```

**20. `DeclinationAspectsEdgesService.measure`** — depth ≥ 9 · orphan-root

```text
🚀 DeclinationAspectsEdgesService.measure(minute: Moment): number [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/declination-aspects-edges/declination-aspects-edges.service.ts:94]
  └─> DeclinationAspectsEdgesService.getDeclinationsAt(minute: Moment, bodies: readonly Body[]): Map<Body, number> [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/declination-aspects-edges/declination-aspects-edges.service.ts:112]
     ↳ The bodies' declinations at one minute, from a fresh ephemeris.
    └─> EphemerisService.getCoordinateEphemerisByBody(…): Partial<Record<"mercury" | "venus" | "mars" | "jupiter" | "saturn" | "uranus" | "neptune" | "pluto" | "mercury aphelion" | "mercury empty focus" | "mercury north node" | "mercury perihelion" | ... 78 more ... | "vesta", CoordinateEphemeris>> [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:257]
       ↳ Computes minute-by-minute ecliptic coordinates for all requested bodies.
      └─> EphemerisService.getBodyCoordinateEphemeris(args: { body: Body; end: Moment; start: Moment; }): CoordinateEphemeris [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:83]
         ↳ Minute-by-minute ecliptic coordinates for one body.
        └─> EphemerisCoordinateService.computeCalculatedPointBodyMinutes(…): CoordinateEphemeris [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:249]
           ↳ Computes minute-by-minute coordinates for a calculated point. Returns latitude and longitude in ecliptic coordinates.
          └─> EphemerisCoordinateService.computeCalculatedPointCoordinate(…): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:91]
             ↳ Computes a calculated point coordinate (a node, apsis, focus, or fixed point).
            └─> EphemerisCoordinateService.computeDeepSkyCoordinate(…): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:120]
               ↳ A deep-sky point's ecliptic position of date: its J2000 equatorial position turned into ecliptic coordinates, then…
              └─> MathService.getPrecessedEclipticPosition(…): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/math/math.service.ts:148]
                 ↳ The ecliptic longitude and latitude of date, in degrees, of a J2000.0 equatorial position: turned to the J2000.0…
                └─> MathService.normalizeDegrees(degrees: number): number [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/math/math.service.ts:216]
                   ↳ Normalizes an angle in degrees to [0, 360).
```

**21. `MonthlyLunarCycleEdgesService.detectAt`** — depth ≥ 9 · orphan-root

```text
🚀 MonthlyLunarCycleEdgesService.detectAt(minute: Moment): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/monthly-lunar-cycle-edges/monthly-lunar-cycle-edges.service.ts:127]
  └─> MonthlyLunarCycleEdgesService.detectPhaseAt(minute: Moment): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/monthly-lunar-cycle-edges/monthly-lunar-cycle-edges.service.ts:59]
     ↳ Detects the phase beginning at a minute, from the elongation around it.
    └─> EphemerisService.getCoordinateEphemerisByBody(…): Partial<Record<"mercury" | "venus" | "mars" | "jupiter" | "saturn" | "uranus" | "neptune" | "pluto" | "mercury aphelion" | "mercury empty focus" | "mercury north node" | "mercury perihelion" | ... 78 more ... | "vesta", CoordinateEphemeris>> [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:257]
       ↳ Computes minute-by-minute ecliptic coordinates for all requested bodies.
      └─> EphemerisService.getBodyCoordinateEphemeris(args: { body: Body; end: Moment; start: Moment; }): CoordinateEphemeris [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:83]
         ↳ Minute-by-minute ecliptic coordinates for one body.
        └─> EphemerisCoordinateService.computeCalculatedPointBodyMinutes(…): CoordinateEphemeris [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:249]
           ↳ Computes minute-by-minute coordinates for a calculated point. Returns latitude and longitude in ecliptic coordinates.
          └─> EphemerisCoordinateService.computeCalculatedPointCoordinate(…): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:91]
             ↳ Computes a calculated point coordinate (a node, apsis, focus, or fixed point).
            └─> EphemerisCoordinateService.computeDeepSkyCoordinate(…): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:120]
               ↳ A deep-sky point's ecliptic position of date: its J2000 equatorial position turned into ecliptic coordinates, then…
              └─> MathService.getPrecessedEclipticPosition(…): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/math/math.service.ts:148]
                 ↳ The ecliptic longitude and latitude of date, in degrees, of a J2000.0 equatorial position: turned to the J2000.0…
                └─> MathService.normalizeDegrees(degrees: number): number [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/math/math.service.ts:216]
                   ↳ Normalizes an angle in degrees to [0, 360).
```

**22. `MonthlyLunarCycleEdgesService.stateAt`** — depth ≥ 9 · orphan-root

```text
🚀 MonthlyLunarCycleEdgesService.stateAt(minute: Moment): number [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/monthly-lunar-cycle-edges/monthly-lunar-cycle-edges.service.ts:128]
  └─> MonthlyLunarCycleEdgesService.getElongation(minute: Moment): number [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/monthly-lunar-cycle-edges/monthly-lunar-cycle-edges.service.ts:84]
     ↳ The Moon's elongation from the Sun at a minute, in [0, 360): its apparent ecliptic longitude minus the Sun's.
    └─> EphemerisService.getCoordinateEphemerisByBody(…): Partial<Record<"mercury" | "venus" | "mars" | "jupiter" | "saturn" | "uranus" | "neptune" | "pluto" | "mercury aphelion" | "mercury empty focus" | "mercury north node" | "mercury perihelion" | ... 78 more ... | "vesta", CoordinateEphemeris>> [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:257]
       ↳ Computes minute-by-minute ecliptic coordinates for all requested bodies.
      └─> EphemerisService.getBodyCoordinateEphemeris(args: { body: Body; end: Moment; start: Moment; }): CoordinateEphemeris [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:83]
         ↳ Minute-by-minute ecliptic coordinates for one body.
        └─> EphemerisCoordinateService.computeCalculatedPointBodyMinutes(…): CoordinateEphemeris [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:249]
           ↳ Computes minute-by-minute coordinates for a calculated point. Returns latitude and longitude in ecliptic coordinates.
          └─> EphemerisCoordinateService.computeCalculatedPointCoordinate(…): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:91]
             ↳ Computes a calculated point coordinate (a node, apsis, focus, or fixed point).
            └─> EphemerisCoordinateService.computeDeepSkyCoordinate(…): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:120]
               ↳ A deep-sky point's ecliptic position of date: its J2000 equatorial position turned into ecliptic coordinates, then…
              └─> MathService.getPrecessedEclipticPosition(…): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/math/math.service.ts:148]
                 ↳ The ecliptic longitude and latitude of date, in degrees, of a J2000.0 equatorial position: turned to the J2000.0…
                └─> MathService.normalizeDegrees(degrees: number): number [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/math/math.service.ts:216]
                   ↳ Normalizes an angle in degrees to [0, 360).
```

**23. `PhasesEdgesService.isInside`** — depth ≥ 9 · orphan-root

```text
🚀 PhasesEdgesService.isInside(minute: moment.Moment): boolean [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/phases-edges/phases-edges.service.ts:137]
  └─> PhasesEdgesService.getVisibility(planet: Body, minute: Moment): number [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/phases-edges/phases-edges.service.ts:222]
     ↳ Whether a planet is out of the Sun's glare at a minute: 0 within 6° of it, 1 east (evening), 2 west (morning).
    └─> EphemerisService.getCoordinateEphemerisByBody(…): Partial<Record<"mercury" | "venus" | "mars" | "jupiter" | "saturn" | "uranus" | "neptune" | "pluto" | "mercury aphelion" | "mercury empty focus" | "mercury north node" | "mercury perihelion" | ... 78 more ... | "vesta", CoordinateEphemeris>> [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:257]
       ↳ Computes minute-by-minute ecliptic coordinates for all requested bodies.
      └─> EphemerisService.getBodyCoordinateEphemeris(args: { body: Body; end: Moment; start: Moment; }): CoordinateEphemeris [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:83]
         ↳ Minute-by-minute ecliptic coordinates for one body.
        └─> EphemerisCoordinateService.computeCalculatedPointBodyMinutes(…): CoordinateEphemeris [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:249]
           ↳ Computes minute-by-minute coordinates for a calculated point. Returns latitude and longitude in ecliptic coordinates.
          └─> EphemerisCoordinateService.computeCalculatedPointCoordinate(…): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:91]
             ↳ Computes a calculated point coordinate (a node, apsis, focus, or fixed point).
            └─> EphemerisCoordinateService.computeDeepSkyCoordinate(…): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:120]
               ↳ A deep-sky point's ecliptic position of date: its J2000 equatorial position turned into ecliptic coordinates, then…
              └─> MathService.getPrecessedEclipticPosition(…): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/math/math.service.ts:148]
                 ↳ The ecliptic longitude and latitude of date, in degrees, of a J2000.0 equatorial position: turned to the J2000.0…
                └─> MathService.normalizeDegrees(degrees: number): number [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/math/math.service.ts:216]
                   ↳ Normalizes an angle in degrees to [0, 360).
```

**24. `PhasesEdgesService.stateAt`** — depth ≥ 9 · orphan-root

```text
🚀 PhasesEdgesService.stateAt(minute: moment.Moment): number [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/phases-edges/phases-edges.service.ts:261]
  └─> PhasesEdgesService.getVisibility(planet: Body, minute: Moment): number [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/phases-edges/phases-edges.service.ts:222]
     ↳ Whether a planet is out of the Sun's glare at a minute: 0 within 6° of it, 1 east (evening), 2 west (morning).
    └─> EphemerisService.getCoordinateEphemerisByBody(…): Partial<Record<"mercury" | "venus" | "mars" | "jupiter" | "saturn" | "uranus" | "neptune" | "pluto" | "mercury aphelion" | "mercury empty focus" | "mercury north node" | "mercury perihelion" | ... 78 more ... | "vesta", CoordinateEphemeris>> [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:257]
       ↳ Computes minute-by-minute ecliptic coordinates for all requested bodies.
      └─> EphemerisService.getBodyCoordinateEphemeris(args: { body: Body; end: Moment; start: Moment; }): CoordinateEphemeris [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:83]
         ↳ Minute-by-minute ecliptic coordinates for one body.
        └─> EphemerisCoordinateService.computeCalculatedPointBodyMinutes(…): CoordinateEphemeris [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:249]
           ↳ Computes minute-by-minute coordinates for a calculated point. Returns latitude and longitude in ecliptic coordinates.
          └─> EphemerisCoordinateService.computeCalculatedPointCoordinate(…): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:91]
             ↳ Computes a calculated point coordinate (a node, apsis, focus, or fixed point).
            └─> EphemerisCoordinateService.computeDeepSkyCoordinate(…): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:120]
               ↳ A deep-sky point's ecliptic position of date: its J2000 equatorial position turned into ecliptic coordinates, then…
              └─> MathService.getPrecessedEclipticPosition(…): { latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/math/math.service.ts:148]
                 ↳ The ecliptic longitude and latitude of date, in degrees, of a J2000.0 equatorial position: turned to the J2000.0…
                └─> MathService.normalizeDegrees(degrees: number): number [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/math/math.service.ts:216]
                   ↳ Normalizes an angle in degrees to [0, 360).
```

**25. `TwilightsEdgesService.detectAt`** — depth ≥ 9 · orphan-root

```text
🚀 TwilightsEdgesService.detectAt(minute: Moment): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/twilights-edges/twilights-edges.service.ts:84]
  └─> TwilightsEdgesService.getSunHorizon(input: Input, minute: Moment, margin: number): AzimuthElevationEphemeris [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/twilights-edges/twilights-edges.service.ts:45]
     ↳ The Sun's horizon positions at the observer, a minute either side.
    └─> EphemerisService.getAzimuthElevationEphemerisByBody(…): Partial<Record<"jupiter" | "mars" | "mercury" | "moon" | "neptune" | "pluto" | "saturn" | "sun" | "uranus" | "venus" | "astraea" | "ceres" | "chiron" | "eris" | "gonggong" | "haumea" | "hebe" | ... 73 more ... | "supergalactic center", AzimuthElevationEphemeris>> [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:213]
       ↳ Computes minute-by-minute horizontal coordinates (azimuth, apparent elevation) for the requested bodies at the…
      └─> EphemerisHorizonService.computeAzimuthElevationForBody(…): AzimuthElevationEphemeris [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-horizon/ephemeris-horizon.service.ts:43]
         ↳ Minute-by-minute azimuth and apparent elevation for a body at the observer's location; azimuth runs clockwise from…
        └─> EphemerisHorizonService.computeAzimuthElevationForMinute(…): HorizonPosition [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-horizon/ephemeris-horizon.service.ts:70]
           ↳ Horizontal coordinates for a body at one moment, with parallax applied; Swiss Ephemeris measures azimuth from South, so…
          └─> EphemerisCoordinateService.getTopocentricBodyCoordinates(…): { distance: number; latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:314]
             ↳ Apparent ecliptic position from sea level rather than Earth's center; `set_topo` is global state, so it is set on every…
            └─> EphemerisCoordinateService.computeBodyCoordinates(…): { distance: number; distanceSpeed: number; latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:62]
               ↳ Computes body ecliptic coordinates (longitude, latitude, distance) with the given flags.
              └─> EphemerisConstantsService.assertSwissEphemerisResult(result: { error: string; flag: number; }, subject: SwissEphemerisSubject): void [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-constants/ephemeris-constants.service.ts:63]
                 ↳ Throws unless a `calc` or `pheno_ut` result came from the Swiss Ephemeris files; a built-in fallback throws…
                └─> EphemerisUnavailableError.constructor(…): EphemerisUnavailableError [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.constants.ts:216]
```

**26. `SkyfieldCommand.run`** — depth 8 · decorated-method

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

**27. `MajorAspectsService.detect`** — depth ≥ 8 · orphan-root

```text
🚀 MajorAspectsService.detect(…): DetectedCalendarEvent | null [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/major-aspects/major-aspects.service.ts:153]
  └─> MajorAspectsService.detectAspectForBodyPair(args: DetectAspectForBodyPairArguments): DetectedCalendarEvent | null [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/major-aspects/major-aspects.service.ts:66]
     ↳ Detects aspect for body pair.
    └─> MajorAspectsService.buildMajorAspectEvent(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/major-aspects/major-aspects.service.ts:131]
       ↳ Builds the major aspect event for two bodies; throws when none is within orb.
      └─> MajorAspectEventService.buildMajorAspectEvent(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/major-aspects/modules/major-aspect-event/major-aspect-event.service.ts:119]
         ↳ Resolves and builds a typed major-aspect event for two body longitudes.
        └─> MajorAspectEventService.getMajorAspect(args: { longitudeBody1: number; longitudeBody2: number; }): MajorAspect | null [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/major-aspects/modules/major-aspect-event/major-aspect-event.service.ts:154]
           ↳ Returns the first in-orb major aspect for two longitudes.
          └─> AspectsUtilitiesService.isAspect(…): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/aspects-utilities.service.ts:371]
             ↳ Returns `true` when the angular separation between two bodies falls within the configured orb for the given aspect.
            └─> MathService.getAngle(longitude1: Longitude, longitude2: Longitude): number [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/math/math.service.ts:63]
               ↳ Shortest angular distance between two longitudes, in [0, 180]; wraps around 0°/360°.
              └─> MathService.normalizeDegrees(degrees: number): number [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/math/math.service.ts:216]
                 ↳ Normalizes an angle in degrees to [0, 360).
```

**28. `TripleAspectsService.detectProgressive`** — depth 8 · orphan-root

```text
🚀 TripleAspectsService.detectProgressive(events: DetectedCalendarEvent[]): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/triple-aspects/triple-aspects.service.ts:114]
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
              └─> EphemerisConstantsService.bodyFromDisplayName(displayName: string): Body | undefined [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-constants/ephemeris-constants.service.ts:93]
                 ↳ Inverts `bodyDisplayName`: returns the body a display name belongs to, or `undefined` when the name is not a body's…
```

**29. `AnnualSolarCycleEdgesService.detectAt`** — depth ≥ 8 · orphan-root

```text
🚀 AnnualSolarCycleEdgesService.detectAt(minute: Moment): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/annual-solar-cycle-edges/annual-solar-cycle-edges.service.ts:133]
  └─> AnnualSolarCycleEdgesService.detectApsisAt(minute: Moment): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/annual-solar-cycle-edges/annual-solar-cycle-edges.service.ts:51]
     ↳ Detects the apsis at a minute, from the Sun's radial speed around it.
    └─> AnnualSolarCycleEdgesService.getSunDistance(minute: Moment, margin: number): DistanceEphemeris [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/annual-solar-cycle-edges/annual-solar-cycle-edges.service.ts:75]
       ↳ The Sun's distance and radial speed at a minute and as many either side.
      └─> EphemerisService.getDistanceEphemerisByBody(…): Partial<Record<"jupiter" | "mars" | "mercury" | "moon" | "neptune" | "pluto" | "saturn" | "sun" | "uranus" | "venus" | "astraea" | "ceres" | "chiron" | "eris" | "gonggong" | "haumea" | "hebe" | ... 73 more ... | "supergalactic center", DistanceEphemeris>> [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:296]
         ↳ Computes minute-by-minute geocentric distance for the requested bodies.
        └─> EphemerisCoordinateService.computeDistanceForBody(…): DistanceEphemeris [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:273]
           ↳ Geocentric distance for a body per minute, in AU from calc() data[2]; throws when calc fails.
          └─> EphemerisCoordinateService.computeBodyCoordinates(…): { distance: number; distanceSpeed: number; latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:62]
             ↳ Computes body ecliptic coordinates (longitude, latitude, distance) with the given flags.
            └─> EphemerisConstantsService.assertSwissEphemerisResult(result: { error: string; flag: number; }, subject: SwissEphemerisSubject): void [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-constants/ephemeris-constants.service.ts:63]
               ↳ Throws unless a `calc` or `pheno_ut` result came from the Swiss Ephemeris files; a built-in fallback throws…
              └─> EphemerisUnavailableError.constructor(…): EphemerisUnavailableError [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.constants.ts:216]
```

**30. `MonthlyLunarCycleEdgesService.detectAt`** — depth ≥ 8 · orphan-root

```text
🚀 MonthlyLunarCycleEdgesService.detectAt(minute: Moment): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/monthly-lunar-cycle-edges/monthly-lunar-cycle-edges.service.ts:134]
  └─> MonthlyLunarCycleEdgesService.detectApsisAt(minute: Moment): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/monthly-lunar-cycle-edges/monthly-lunar-cycle-edges.service.ts:49]
     ↳ Detects the apsis at a minute, from the Moon's radial speed around it.
    └─> MonthlyLunarCycleEdgesService.getMoonDistance(minute: Moment, margin: number): DistanceEphemeris [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/monthly-lunar-cycle-edges/monthly-lunar-cycle-edges.service.ts:106]
       ↳ The Moon's distance and radial speed at a minute and as many minutes either side.
      └─> EphemerisService.getDistanceEphemerisByBody(…): Partial<Record<"jupiter" | "mars" | "mercury" | "moon" | "neptune" | "pluto" | "saturn" | "sun" | "uranus" | "venus" | "astraea" | "ceres" | "chiron" | "eris" | "gonggong" | "haumea" | "hebe" | ... 73 more ... | "supergalactic center", DistanceEphemeris>> [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:296]
         ↳ Computes minute-by-minute geocentric distance for the requested bodies.
        └─> EphemerisCoordinateService.computeDistanceForBody(…): DistanceEphemeris [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:273]
           ↳ Geocentric distance for a body per minute, in AU from calc() data[2]; throws when calc fails.
          └─> EphemerisCoordinateService.computeBodyCoordinates(…): { distance: number; distanceSpeed: number; latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:62]
             ↳ Computes body ecliptic coordinates (longitude, latitude, distance) with the given flags.
            └─> EphemerisConstantsService.assertSwissEphemerisResult(result: { error: string; flag: number; }, subject: SwissEphemerisSubject): void [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-constants/ephemeris-constants.service.ts:63]
               ↳ Throws unless a `calc` or `pheno_ut` result came from the Swiss Ephemeris files; a built-in fallback throws…
              └─> EphemerisUnavailableError.constructor(…): EphemerisUnavailableError [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.constants.ts:216]
```

**31. `IngressesService.buildDecanIngressEvent`** — depth 7 · orphan-root

```text
🚀 IngressesService.buildDecanIngressEvent(args: { body: Body; date: Moment; longitude: number; }): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/ingresses.service.ts:122]
   ↳ Delegates decan-ingress event construction to the composer service.
  └─> IngressesComposerService.buildDecanIngressEvent(args: { body: Body; date: Moment; longitude: number; }): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/modules/ingresses-composer/ingresses-composer.service.ts:89]
     ↳ Creates a decan ingress event: a body crossing into one of the three 10° decans, each with a sub-ruler and symbol.
    └─> IngressesComposerService.buildDecanIngressEventObject(args: { body: Body; date: Moment; longitude: number; }): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/modules/ingresses-composer/ingresses-composer.service.ts:105]
       ↳ Builds the decan ingress payload without logging side effects.
      └─> IngressesComposerService.resolveDecan(longitude: number): Decan [projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/modules/ingresses-composer/ingresses-composer.service.ts:430]
         ↳ Converts numeric decan to the validated `Decan` union and throws on invalid values.
        └─> IngressesComposerService.getDecan(longitude: number): number [projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/modules/ingresses-composer/ingresses-composer.service.ts:304]
           ↳ Maps longitude to decan number (1-3) relative to the current sign start degree.
          └─> IngressesComposerService.getSign(longitude: number): Sign [projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/modules/ingresses-composer/ingresses-composer.service.ts:71]
             ↳ Maps an ecliptic longitude to its containing zodiac sign range.
            └─> IngressesComposerService.find(…)(…): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/modules/ingresses-composer/ingresses-composer.service.ts:72]
```

**32. `ProgressiveService.anonymous`** — depth 7 · orphan-root

```text
🚀 ProgressiveService.anonymous(): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/progressive.service.ts:192]
  └─> EclipsesService.detectProgressive(events: DetectedCalendarEvent[]): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/eclipses.service.ts:128]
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

**33. `ProgressiveService.anonymous`** — depth ≥ 7 · orphan-root

```text
🚀 ProgressiveService.anonymous(): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/progressive.service.ts:201]
  └─> TwilightsService.detectProgressive(detectedEvents: DetectedCalendarEvent[]): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/twilights.service.ts:141]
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

**34. `ProgressiveService.anonymous`** — depth 7 · orphan-root

```text
🚀 ProgressiveService.anonymous(): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/progressive.service.ts:202]
  └─> PhasesService.detectProgressive(events: DetectedCalendarEvent[]): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/phases/phases.service.ts:117]
     ↳ Pairs planetary rise and set events into visibility spans, and the widening and closing halves of each apparition,…
    └─> VenusianPhaseService.getVenusianPhaseProgressiveEvents(events: DetectedCalendarEvent[]): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/phases/modules/venusian-phase/venusian-phase.service.ts:233]
       ↳ Derives venusian phase progressive events.
      └─> VenusianPhaseService.getVenusianMorningProgressiveEvents(events: DetectedCalendarEvent[]): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/phases/modules/venusian-phase/venusian-phase.service.ts:191]
         ↳ Derives venusian morning progressive events.
        └─> ProgressiveUtilitiesService.pairProgressiveEvents(…): [DetectedCalendarEvent, DetectedCalendarEvent][] [projects/caelundas/caelundas-cli/src/modules/progressive-utilities/progressive-utilities.service.ts:96]
           ↳ Pairs each beginning with the earliest unused ending no later than the next beginning; unpaired events are dropped and…
          └─> ProgressiveUtilitiesService.pairInStartOrder(…): [DetectedCalendarEvent, DetectedCalendarEvent][] [projects/caelundas/caelundas-cli/src/modules/progressive-utilities/progressive-utilities.service.ts:33]
             ↳ Walks both lists in start order, pairing each beginning with the first ending at or after it unless the next beginning…
            └─> ProgressiveUtilitiesService.byStart(first: DetectedCalendarEvent, second: DetectedCalendarEvent): number [projects/caelundas/caelundas-cli/src/modules/progressive-utilities/progressive-utilities.service.ts:37]
```

**35. `MinorAspectsService.detect`** — depth ≥ 7 · orphan-root

```text
🚀 MinorAspectsService.detect(…): DetectedCalendarEvent | null [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/minor-aspects/minor-aspects.service.ts:168]
  └─> MinorAspectsService.detectBodyPairAspect(args: DetectBodyPairAspectArguments): DetectedCalendarEvent | null [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/minor-aspects/minor-aspects.service.ts:64]
     ↳ Detects a minor-aspect event for one body pair at a specific minute window.
    └─> MinorAspectsEventService.getLongitudesWindowForBody(…): { current: number; next: number; previous: number; } [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/minor-aspects/modules/minor-aspects-event/minor-aspects-event.service.ts:71]
       ↳ Returns previous/current/next longitudes for one body at minute resolution.
      └─> AspectCalculationSupportService.getLongitudesWindowForBody(…): { current: number; next: number; previous: number; } [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/aspect-calculation-support/aspect-calculation-support.service.ts:89]
         ↳ Returns previous/current/next longitudes for one body from a body-keyed ephemeris map.
        └─> EphemerisService.getLongitudesWindow(…): { current: number; next: number; previous: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:417]
           ↳ Ecliptic longitudes at the previous, current and next minute, in one call; throws when any timestamp is missing.
          └─> EphemerisService.getTimestamp(minute: Moment): string [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:144]
             ↳ The ephemeris key of a minute, remembered while a few hundred are in use.
            └─> EphemerisTimeService.toEphemerisTimestamp(minute: Moment): string [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-time/ephemeris-time.service.ts:69]
               ↳ The ISO 8601 UTC string an ephemeris is keyed by, the same as the moment's `toISOString()` but without the clone and…
```

**36. `MinorAspectsComposerService.processAspectGroup`** — depth 7 · orphan-root

```text
🚀 MinorAspectsComposerService.processAspectGroup(…): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/minor-aspects/modules/minor-aspects-composer/minor-aspects-composer.service.ts:219]
   ↳ Processes aspect group.
  └─> MinorAspectsComposerService.map(…)(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/minor-aspects/modules/minor-aspects-composer/minor-aspects-composer.service.ts:237]
    └─> MinorAspectsComposerService.getMinorAspectProgressiveEvent(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/minor-aspects/modules/minor-aspects-composer/minor-aspects-composer.service.ts:192]
       ↳ Creates one minor-aspect duration event from a matched forming/dissolving pair.
      └─> MinorAspectsComposerService.extractAspectComponents(tags: string[]): ExtractAspectComponentsResult [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/minor-aspects/modules/minor-aspects-composer/minor-aspects-composer.service.ts:145]
         ↳ Extracts aspect components.
        └─> MinorAspectsComposerService.filter(…)(c: string): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/minor-aspects/modules/minor-aspects-composer/minor-aspects-composer.service.ts:147]
          └─> MinorAspectsComposerService.map(…)(b: string): string [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/minor-aspects/modules/minor-aspects-composer/minor-aspects-composer.service.ts:149]
            └─> EphemerisConstantsService.bodyDisplayName(body: string): string [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-constants/ephemeris-constants.service.ts:85]
               ↳ Names a body as every summary, description and tag does, via lodash start case.
```

**37. `SpecialtyAspectsService.detect`** — depth ≥ 7 · orphan-root

```text
🚀 SpecialtyAspectsService.detect(…): DetectedCalendarEvent | null [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/specialty-aspects/specialty-aspects.service.ts:198]
  └─> SpecialtyAspectsService.detectBodyPairEvent(…): DetectedCalendarEvent | null [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/specialty-aspects/specialty-aspects.service.ts:65]
     ↳ Detects a specialty-aspect event for one body pair using three-point longitude sampling.
    └─> SpecialtyAspectsService.detectBodyPairLongitudes(…): LongitudesWindow [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/specialty-aspects/specialty-aspects.service.ts:102]
       ↳ Reads previous/current/next longitudes for a body pair from coordinate ephemerides.
      └─> SpecialtyAspectsEventService.getBodyLongitudesWindow(…): { current: number; next: number; previous: number; } [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/specialty-aspects/modules/specialty-aspects-event/specialty-aspects-event.service.ts:71]
         ↳ Returns previous/current/next longitudes for one body at minute resolution.
        └─> EphemerisService.getLongitudesWindow(…): { current: number; next: number; previous: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:417]
           ↳ Ecliptic longitudes at the previous, current and next minute, in one call; throws when any timestamp is missing.
          └─> EphemerisService.getTimestamp(minute: Moment): string [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:144]
             ↳ The ephemeris key of a minute, remembered while a few hundred are in use.
            └─> EphemerisTimeService.toEphemerisTimestamp(minute: Moment): string [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-time/ephemeris-time.service.ts:69]
               ↳ The ISO 8601 UTC string an ephemeris is keyed by, the same as the moment's `toISOString()` but without the clone and…
```

**38. `AnnualSolarCycleEdgesService.stateAt`** — depth ≥ 7 · orphan-root

```text
🚀 AnnualSolarCycleEdgesService.stateAt(minute: Moment): boolean [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/annual-solar-cycle-edges/annual-solar-cycle-edges.service.ts:134]
  └─> AnnualSolarCycleEdgesService.getSunDistance(minute: Moment, margin: number): DistanceEphemeris [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/annual-solar-cycle-edges/annual-solar-cycle-edges.service.ts:75]
     ↳ The Sun's distance and radial speed at a minute and as many either side.
    └─> EphemerisService.getDistanceEphemerisByBody(…): Partial<Record<"jupiter" | "mars" | "mercury" | "moon" | "neptune" | "pluto" | "saturn" | "sun" | "uranus" | "venus" | "astraea" | "ceres" | "chiron" | "eris" | "gonggong" | "haumea" | "hebe" | ... 73 more ... | "supergalactic center", DistanceEphemeris>> [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:296]
       ↳ Computes minute-by-minute geocentric distance for the requested bodies.
      └─> EphemerisCoordinateService.computeDistanceForBody(…): DistanceEphemeris [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:273]
         ↳ Geocentric distance for a body per minute, in AU from calc() data[2]; throws when calc fails.
        └─> EphemerisCoordinateService.computeBodyCoordinates(…): { distance: number; distanceSpeed: number; latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:62]
           ↳ Computes body ecliptic coordinates (longitude, latitude, distance) with the given flags.
          └─> EphemerisConstantsService.assertSwissEphemerisResult(result: { error: string; flag: number; }, subject: SwissEphemerisSubject): void [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-constants/ephemeris-constants.service.ts:63]
             ↳ Throws unless a `calc` or `pheno_ut` result came from the Swiss Ephemeris files; a built-in fallback throws…
            └─> EphemerisUnavailableError.constructor(…): EphemerisUnavailableError [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.constants.ts:216]
```

**39. `MonthlyLunarCycleEdgesService.stateAt`** — depth ≥ 7 · orphan-root

```text
🚀 MonthlyLunarCycleEdgesService.stateAt(minute: Moment): boolean [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/monthly-lunar-cycle-edges/monthly-lunar-cycle-edges.service.ts:135]
  └─> MonthlyLunarCycleEdgesService.getMoonDistance(minute: Moment, margin: number): DistanceEphemeris [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/monthly-lunar-cycle-edges/monthly-lunar-cycle-edges.service.ts:106]
     ↳ The Moon's distance and radial speed at a minute and as many minutes either side.
    └─> EphemerisService.getDistanceEphemerisByBody(…): Partial<Record<"jupiter" | "mars" | "mercury" | "moon" | "neptune" | "pluto" | "saturn" | "sun" | "uranus" | "venus" | "astraea" | "ceres" | "chiron" | "eris" | "gonggong" | "haumea" | "hebe" | ... 73 more ... | "supergalactic center", DistanceEphemeris>> [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:296]
       ↳ Computes minute-by-minute geocentric distance for the requested bodies.
      └─> EphemerisCoordinateService.computeDistanceForBody(…): DistanceEphemeris [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:273]
         ↳ Geocentric distance for a body per minute, in AU from calc() data[2]; throws when calc fails.
        └─> EphemerisCoordinateService.computeBodyCoordinates(…): { distance: number; distanceSpeed: number; latitude: number; longitude: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:62]
           ↳ Computes body ecliptic coordinates (longitude, latitude, distance) with the given flags.
          └─> EphemerisConstantsService.assertSwissEphemerisResult(result: { error: string; flag: number; }, subject: SwissEphemerisSubject): void [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-constants/ephemeris-constants.service.ts:63]
             ↳ Throws unless a `calc` or `pheno_ut` result came from the Swiss Ephemeris files; a built-in fallback throws…
            └─> EphemerisUnavailableError.constructor(…): EphemerisUnavailableError [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.constants.ts:216]
```

**40. `AspectsUtilitiesService.getValue`** — depth 6 · orphan-root

```text
🚀 AspectsUtilitiesService.getValue({ body1, body2 }: { body1: Body; body2: Body; }): AspectBodies | null [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/aspects-utilities.service.ts:316]
  └─> AspectsUtilitiesService.find(…)(…): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/aspects-utilities.service.ts:320]
    └─> AspectsUtilitiesService.every(…)(instant: "previous" | "current"): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/aspects-utilities.service.ts:321]
      └─> AspectsUtilitiesService.isAspect(…): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/aspects-utilities.service.ts:371]
         ↳ Returns `true` when the angular separation between two bodies falls within the configured orb for the given aspect.
        └─> MathService.getAngle(longitude1: Longitude, longitude2: Longitude): number [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/math/math.service.ts:63]
           ↳ Shortest angular distance between two longitudes, in [0, 180]; wraps around 0°/360°.
          └─> MathService.normalizeDegrees(degrees: number): number [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/math/math.service.ts:216]
             ↳ Normalizes an angle in degrees to [0, 360).
```

**41. `AspectsUtilitiesService.anonymous`** — depth 6 · orphan-root

```text
🚀 AspectsUtilitiesService.anonymous(longitudes: LongitudesWindow): "forming" | "perfective" | "dissolving" | null [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/aspects-utilities.service.ts:341]
  └─> AspectsUtilitiesService.getAspectPhase(…): "forming" | "perfective" | "dissolving" | null [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/aspects-utilities.service.ts:190]
     ↳ Resolves whether the aspect is entering, exacting, or leaving orb at the current minute.
    └─> AspectsUtilitiesService.isPerfective(…): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/aspects-utilities.service.ts:230]
       ↳ Checks whether the aspect becomes exact between the previous and current minute.
      └─> AspectsUtilitiesService.isSignedOffsetSignChange(args: { aspectAngle: number; longitudes: LongitudesWindow; }): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/aspects-utilities.service.ts:262]
         ↳ Detects perfection when the signed offset from the aspect angle changes sign; the orb gate keeps the ±180° wrap out.
        └─> AspectsUtilitiesService.getSignedOffset(…): number [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/aspects-utilities.service.ts:216]
           ↳ Signed offset of body 1 from body 2 relative to an aspect angle, wrapped to [−180°, 180°).
          └─> MathService.normalizeDegrees(degrees: number): number [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/math/math.service.ts:216]
             ↳ Normalizes an angle in degrees to [0, 360).
```

**42. `MajorAspectProgressiveService.getProgressiveEvent`** — depth ≥ 6 · orphan-root

```text
🚀 MajorAspectProgressiveService.getProgressiveEvent(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/major-aspects/modules/major-aspect-progressive/major-aspect-progressive.service.ts:106]
  └─> MajorAspectProgressiveService.getMajorAspectProgressiveEvent(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/major-aspects/modules/major-aspect-progressive/major-aspect-progressive.service.ts:50]
     ↳ Builds one progressive duration event from a forming/dissolving pair.
    └─> ProgressiveAspectService.createSimpleAspectProgressiveEvent(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/progressive-aspect/progressive-aspect.service.ts:181]
       ↳ Create a single progressive event for a simple aspect (major, minor, or specialty).
      └─> ProgressiveAspectService.extractTypedAspectParts(…): TypedAspectParts<TAspect, TBody> [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/progressive-aspect/progressive-aspect.service.ts:230]
         ↳ Extract typed body/aspect values from event tags using aspect/body registries.
        └─> ProgressiveAspectService.map(…)(body: TBody): string [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/progressive-aspect/progressive-aspect.service.ts:244]
          └─> EphemerisConstantsService.bodyDisplayName(body: string): string [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-constants/ephemeris-constants.service.ts:85]
             ↳ Names a body as every summary, description and tag does, via lodash start case.
```

**43. `MajorAspectProgressiveService.getProgressiveEvent`** — depth ≥ 6 · orphan-root

```text
🚀 MajorAspectProgressiveService.getProgressiveEvent(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/major-aspects/modules/major-aspect-progressive/major-aspect-progressive.service.ts:132]
  └─> MajorAspectProgressiveService.getMajorAspectProgressiveEvent(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/major-aspects/modules/major-aspect-progressive/major-aspect-progressive.service.ts:50]
     ↳ Builds one progressive duration event from a forming/dissolving pair.
    └─> ProgressiveAspectService.createSimpleAspectProgressiveEvent(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/progressive-aspect/progressive-aspect.service.ts:181]
       ↳ Create a single progressive event for a simple aspect (major, minor, or specialty).
      └─> ProgressiveAspectService.extractTypedAspectParts(…): TypedAspectParts<TAspect, TBody> [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/progressive-aspect/progressive-aspect.service.ts:230]
         ↳ Extract typed body/aspect values from event tags using aspect/body registries.
        └─> ProgressiveAspectService.map(…)(body: TBody): string [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/progressive-aspect/progressive-aspect.service.ts:244]
          └─> EphemerisConstantsService.bodyDisplayName(body: string): string [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-constants/ephemeris-constants.service.ts:85]
             ↳ Names a body as every summary, description and tag does, via lodash start case.
```

**44. `MajorAspectsService.getLongitudesWindow`** — depth 6 · orphan-root

```text
🚀 MajorAspectsService.getLongitudesWindow(…): { current: number; next: number; previous: number; } [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/major-aspects/major-aspects.service.ts:168]
  └─> MajorAspectsService.getLongitudesWindowForBody(…): { current: number; next: number; previous: number; } [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/major-aspects/major-aspects.service.ts:115]
     ↳ Derives longitudes window for body.
    └─> AspectCalculationSupportService.getLongitudesWindowForBody(…): { current: number; next: number; previous: number; } [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/aspect-calculation-support/aspect-calculation-support.service.ts:89]
       ↳ Returns previous/current/next longitudes for one body from a body-keyed ephemeris map.
      └─> EphemerisService.getLongitudesWindow(…): { current: number; next: number; previous: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:417]
         ↳ Ecliptic longitudes at the previous, current and next minute, in one call; throws when any timestamp is missing.
        └─> EphemerisService.getTimestamp(minute: Moment): string [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:144]
           ↳ The ephemeris key of a minute, remembered while a few hundred are in use.
          └─> EphemerisTimeService.toEphemerisTimestamp(minute: Moment): string [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-time/ephemeris-time.service.ts:69]
             ↳ The ISO 8601 UTC string an ephemeris is keyed by, the same as the moment's `toISOString()` but without the clone and…
```

**45. `ProgressiveService.anonymous`** — depth 6 · orphan-root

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

**46. `MinorAspectsProgressiveService.getProgressiveEvent`** — depth ≥ 6 · orphan-root

```text
🚀 MinorAspectsProgressiveService.getProgressiveEvent(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/minor-aspects/modules/minor-aspects-progressive/minor-aspects-progressive.service.ts:86]
  └─> MinorAspectsProgressiveService.getMinorAspectProgressiveEvent(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/minor-aspects/modules/minor-aspects-progressive/minor-aspects-progressive.service.ts:102]
     ↳ Creates one minor-aspect duration event from a matched forming/dissolving pair.
    └─> ProgressiveAspectService.createSimpleAspectProgressiveEvent(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/progressive-aspect/progressive-aspect.service.ts:181]
       ↳ Create a single progressive event for a simple aspect (major, minor, or specialty).
      └─> ProgressiveAspectService.extractTypedAspectParts(…): TypedAspectParts<TAspect, TBody> [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/progressive-aspect/progressive-aspect.service.ts:230]
         ↳ Extract typed body/aspect values from event tags using aspect/body registries.
        └─> ProgressiveAspectService.map(…)(body: TBody): string [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/progressive-aspect/progressive-aspect.service.ts:244]
          └─> EphemerisConstantsService.bodyDisplayName(body: string): string [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-constants/ephemeris-constants.service.ts:85]
             ↳ Names a body as every summary, description and tag does, via lodash start case.
```

**47. `MinorAspectsProgressiveService.getProgressiveEvent`** — depth ≥ 6 · orphan-root

```text
🚀 MinorAspectsProgressiveService.getProgressiveEvent(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/minor-aspects/modules/minor-aspects-progressive/minor-aspects-progressive.service.ts:132]
  └─> MinorAspectsProgressiveService.getMinorAspectProgressiveEvent(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/minor-aspects/modules/minor-aspects-progressive/minor-aspects-progressive.service.ts:102]
     ↳ Creates one minor-aspect duration event from a matched forming/dissolving pair.
    └─> ProgressiveAspectService.createSimpleAspectProgressiveEvent(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/progressive-aspect/progressive-aspect.service.ts:181]
       ↳ Create a single progressive event for a simple aspect (major, minor, or specialty).
      └─> ProgressiveAspectService.extractTypedAspectParts(…): TypedAspectParts<TAspect, TBody> [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/progressive-aspect/progressive-aspect.service.ts:230]
         ↳ Extract typed body/aspect values from event tags using aspect/body registries.
        └─> ProgressiveAspectService.map(…)(body: TBody): string [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/progressive-aspect/progressive-aspect.service.ts:244]
          └─> EphemerisConstantsService.bodyDisplayName(body: string): string [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-constants/ephemeris-constants.service.ts:85]
             ↳ Names a body as every summary, description and tag does, via lodash start case.
```

**48. `MinorAspectsService.getLongitudesWindow`** — depth 6 · orphan-root

```text
🚀 MinorAspectsService.getLongitudesWindow(…): { current: number; next: number; previous: number; } [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/minor-aspects/minor-aspects.service.ts:182]
  └─> MinorAspectsEventService.getLongitudesWindowForBody(…): { current: number; next: number; previous: number; } [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/minor-aspects/modules/minor-aspects-event/minor-aspects-event.service.ts:71]
     ↳ Returns previous/current/next longitudes for one body at minute resolution.
    └─> AspectCalculationSupportService.getLongitudesWindowForBody(…): { current: number; next: number; previous: number; } [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/aspect-calculation-support/aspect-calculation-support.service.ts:89]
       ↳ Returns previous/current/next longitudes for one body from a body-keyed ephemeris map.
      └─> EphemerisService.getLongitudesWindow(…): { current: number; next: number; previous: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:417]
         ↳ Ecliptic longitudes at the previous, current and next minute, in one call; throws when any timestamp is missing.
        └─> EphemerisService.getTimestamp(minute: Moment): string [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:144]
           ↳ The ephemeris key of a minute, remembered while a few hundred are in use.
          └─> EphemerisTimeService.toEphemerisTimestamp(minute: Moment): string [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-time/ephemeris-time.service.ts:69]
             ↳ The ISO 8601 UTC string an ephemeris is keyed by, the same as the moment's `toISOString()` but without the clone and…
```

**49. `SpecialtyAspectsProgressiveService.getProgressiveEvent`** — depth ≥ 6 · orphan-root

```text
🚀 SpecialtyAspectsProgressiveService.getProgressiveEvent(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/specialty-aspects/modules/specialty-aspects-progressive/specialty-aspects-progressive.service.ts:47]
  └─> SpecialtyAspectsProgressiveService.getSpecialtyAspectProgressiveEvent(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/specialty-aspects/modules/specialty-aspects-progressive/specialty-aspects-progressive.service.ts:91]
     ↳ Creates one specialty-aspect duration event from a forming/dissolving pair.
    └─> ProgressiveAspectService.createSimpleAspectProgressiveEvent(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/progressive-aspect/progressive-aspect.service.ts:181]
       ↳ Create a single progressive event for a simple aspect (major, minor, or specialty).
      └─> ProgressiveAspectService.extractTypedAspectParts(…): TypedAspectParts<TAspect, TBody> [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/progressive-aspect/progressive-aspect.service.ts:230]
         ↳ Extract typed body/aspect values from event tags using aspect/body registries.
        └─> ProgressiveAspectService.map(…)(body: TBody): string [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/progressive-aspect/progressive-aspect.service.ts:244]
          └─> EphemerisConstantsService.bodyDisplayName(body: string): string [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-constants/ephemeris-constants.service.ts:85]
             ↳ Names a body as every summary, description and tag does, via lodash start case.
```

**50. `SpecialtyAspectsProgressiveService.getProgressiveEvent`** — depth ≥ 6 · orphan-root

```text
🚀 SpecialtyAspectsProgressiveService.getProgressiveEvent(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/specialty-aspects/modules/specialty-aspects-progressive/specialty-aspects-progressive.service.ts:121]
  └─> SpecialtyAspectsProgressiveService.getSpecialtyAspectProgressiveEvent(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/specialty-aspects/modules/specialty-aspects-progressive/specialty-aspects-progressive.service.ts:91]
     ↳ Creates one specialty-aspect duration event from a forming/dissolving pair.
    └─> ProgressiveAspectService.createSimpleAspectProgressiveEvent(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/progressive-aspect/progressive-aspect.service.ts:181]
       ↳ Create a single progressive event for a simple aspect (major, minor, or specialty).
      └─> ProgressiveAspectService.extractTypedAspectParts(…): TypedAspectParts<TAspect, TBody> [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/progressive-aspect/progressive-aspect.service.ts:230]
         ↳ Extract typed body/aspect values from event tags using aspect/body registries.
        └─> ProgressiveAspectService.map(…)(body: TBody): string [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/progressive-aspect/progressive-aspect.service.ts:244]
          └─> EphemerisConstantsService.bodyDisplayName(body: string): string [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-constants/ephemeris-constants.service.ts:85]
             ↳ Names a body as every summary, description and tag does, via lodash start case.
```

**51. `CompoundShapesService.matchShape`** — depth 6 · orphan-root

```text
🚀 CompoundShapesService.matchShape(shape: CompoundShape<string>, edges: readonly AspectBodies[]): Body[][] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/compound-shapes/compound-shapes.service.ts:199]
   ↳ Every placement of `shape` in `edges`, by position, once per body set and focal body however many symmetries the shape…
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

**52. `QuadrupleAspectsComposerService.checkPatternExists`** — depth 6 · orphan-root

```text
🚀 QuadrupleAspectsComposerService.checkPatternExists(edges: AspectBodies[]): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quadruple-aspects/modules/quadruple-aspects-composer/quadruple-aspects-composer.service.ts:242]
  └─> QuadrupleAspectsBaseService.checkGrandCrossPattern(…): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quadruple-aspects/modules/quadruple-aspects-base/quadruple-aspects-base.service.ts:125]
     ↳ Checks grand cross pattern.
    └─> QuadrupleAspectsBaseService.verifyGrandCrossSquares(…): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quadruple-aspects/modules/quadruple-aspects-base/quadruple-aspects-base.service.ts:440]
       ↳ Verifies grand cross squares.
      └─> QuadrupleAspectsBaseService.haveAspect(…): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quadruple-aspects/modules/quadruple-aspects-base/quadruple-aspects-base.service.ts:368]
         ↳ Returns `true` when an undirected body pair has the requested aspect in the edge set.
        └─> AspectGraphService.haveAspect(…): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/aspect-graph/aspect-graph.service.ts:82]
           ↳ Returns `true` when an undirected body pair has the requested aspect in the edge set.
          └─> AspectGraphService.some(…)(edge: AspectBodies): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/aspect-graph/aspect-graph.service.ts:90]
```

**53. `QuadrupleAspectsService.detectProgressive`** — depth 6 · orphan-root

```text
🚀 QuadrupleAspectsService.detectProgressive(events: DetectedCalendarEvent[]): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quadruple-aspects/quadruple-aspects.service.ts:73]
   ↳ Pairs forming and dissolving events per body quartet into progressive events spanning the active period.
  └─> QuadrupleAspectsService.groupBy(…)(event: DetectedCalendarEvent): string [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quadruple-aspects/quadruple-aspects.service.ts:80]
    └─> QuadrupleAspectsBaseService.makeProgressiveGroupKey(event: DetectedCalendarEvent): string [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quadruple-aspects/modules/quadruple-aspects-base/quadruple-aspects-base.service.ts:380]
       ↳ Makes progressive group key.
      └─> QuadrupleAspectsBaseService.filter(…)(tag: string): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quadruple-aspects/modules/quadruple-aspects-base/quadruple-aspects-base.service.ts:382]
        └─> QuadrupleAspectsBaseService.map(…)(…): string [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quadruple-aspects/modules/quadruple-aspects-base/quadruple-aspects-base.service.ts:384]
          └─> EphemerisConstantsService.bodyDisplayName(body: string): string [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-constants/ephemeris-constants.service.ts:85]
             ↳ Names a body as every summary, description and tag does, via lodash start case.
```

**54. `QuintupleAspectsService.detectProgressive`** — depth 6 · orphan-root

```text
🚀 QuintupleAspectsService.detectProgressive(events: DetectedCalendarEvent[]): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quintuple-aspects/quintuple-aspects.service.ts:50]
   ↳ Converts instantaneous quintuple events into progressive events spanning the active period, pairing forming and…
  └─> QuintupleAspectsComposerService.groupQuintupleEventsByKey(events: DetectedCalendarEvent[]): Record<string, DetectedCalendarEvent[]> [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quintuple-aspects/quintuple-aspects-composer.service.ts:326]
     ↳ Groups quintuple events by key.
    └─> QuintupleAspectsComposerService.groupBy(…)(event: DetectedCalendarEvent): string [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quintuple-aspects/quintuple-aspects-composer.service.ts:333]
      └─> QuintupleAspectsComposerService.filter(…)(tag: string): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quintuple-aspects/quintuple-aspects-composer.service.ts:334]
        └─> QuintupleAspectsComposerService.map(…)(…): string [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quintuple-aspects/quintuple-aspects-composer.service.ts:336]
          └─> EphemerisConstantsService.bodyDisplayName(body: string): string [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-constants/ephemeris-constants.service.ts:85]
             ↳ Names a body as every summary, description and tag does, via lodash start case.
```

**55. `SextupleAspectsService.checkPatternExists`** — depth 6 · orphan-root

```text
🚀 SextupleAspectsService.checkPatternExists(edges: AspectBodies[]): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/sextuple-aspects/sextuple-aspects.service.ts:92]
  └─> SextupleAspectsComposerService.findHexagramPattern(bodies: Body[], edges: AspectBodies[]): Body[] | null [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/sextuple-aspects/sextuple-aspects-composer.service.ts:268]
     ↳ Checks whether 6 bodies form a hexagram: two interlocking Grand Trines plus sextiles.
    └─> SextupleAspectsComposerService.findValidHexagonArrangement(…): ("jupiter" | "mars" | "mercury" | "moon" | "neptune" | "pluto" | "saturn" | "sun" | "uranus" | "venus" | "astraea" | "ceres" | "chiron" | "eris" | "gonggong" | "haumea" | "hebe" | ... 73 more ... | "supergalactic center")[] | null [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/sextuple-aspects/sextuple-aspects-composer.service.ts:291]
       ↳ Finds valid hexagon arrangement.
      └─> SextupleAspectsComposerService.tryHexagonArrangement(…): ("jupiter" | "mars" | "mercury" | "moon" | "neptune" | "pluto" | "saturn" | "sun" | "uranus" | "venus" | "astraea" | "ceres" | "chiron" | "eris" | "gonggong" | "haumea" | "hebe" | ... 73 more ... | "supergalactic center")[] | null [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/sextuple-aspects/sextuple-aspects-composer.service.ts:459]
         ↳ Tries to hexagon arrangement.
        └─> SextupleAspectsComposerService.tryArrangementForPair(…): ("jupiter" | "mars" | "mercury" | "moon" | "neptune" | "pluto" | "saturn" | "sun" | "uranus" | "venus" | "astraea" | "ceres" | "chiron" | "eris" | "gonggong" | "haumea" | "hebe" | ... 73 more ... | "supergalactic center")[] | null [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/sextuple-aspects/sextuple-aspects-composer.service.ts:425]
           ↳ Tries to arrangement for pair.
          └─> SextupleAspectsComposerService.find(…)(x: number): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/sextuple-aspects/sextuple-aspects-composer.service.ts:436]
```

**56. `SextupleAspectsService.detectProgressive`** — depth 6 · orphan-root

```text
🚀 SextupleAspectsService.detectProgressive(events: DetectedCalendarEvent[]): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/sextuple-aspects/sextuple-aspects.service.ts:134]
   ↳ Converts instantaneous sextuple events into progressive events spanning the active period, pairing forming and…
  └─> SextupleAspectsComposerService.groupSextupleEventsByKey(events: DetectedCalendarEvent[]): Record<string, DetectedCalendarEvent[]> [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/sextuple-aspects/sextuple-aspects-composer.service.ts:385]
     ↳ Groups sextuple events by key.
    └─> SextupleAspectsComposerService.groupBy(…)(event: DetectedCalendarEvent): string [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/sextuple-aspects/sextuple-aspects-composer.service.ts:392]
      └─> SextupleAspectsComposerService.filter(…)(tag: string): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/sextuple-aspects/sextuple-aspects-composer.service.ts:393]
        └─> SextupleAspectsComposerService.map(…)(…): string [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/sextuple-aspects/sextuple-aspects-composer.service.ts:395]
          └─> EphemerisConstantsService.bodyDisplayName(body: string): string [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-constants/ephemeris-constants.service.ts:85]
             ↳ Names a body as every summary, description and tag does, via lodash start case.
```

**57. `StelliumService.detectProgressive`** — depth 6 · orphan-root

```text
🚀 StelliumService.detectProgressive(events: DetectedCalendarEvent[]): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/stellium/stellium.service.ts:283]
   ↳ Converts instantaneous stellium events into progressive events spanning each stellium's active period.
  └─> StelliumService.groupBy(…)(event: DetectedCalendarEvent): string [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/stellium/stellium.service.ts:288]
    └─> StelliumService.stelliumGroupKey(event: DetectedCalendarEvent): string [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/stellium/stellium.service.ts:245]
       ↳ Handles stellium group key.
      └─> StelliumService.filter(…)(tag: string): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/stellium/stellium.service.ts:247]
        └─> StelliumService.map(…)(…): string [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/stellium/stellium.service.ts:249]
          └─> EphemerisConstantsService.bodyDisplayName(body: string): string [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-constants/ephemeris-constants.service.ts:85]
             ↳ Names a body as every summary, description and tag does, via lodash start case.
```

**58. `MajorAspectProgressiveService.castAspectPartsToTypes`** — depth ≥ 5 · orphan-root

```text
🚀 MajorAspectProgressiveService.castAspectPartsToTypes(…): { aspect: MajorAspect; body1: Body; body2: Body; } [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/major-aspects/modules/major-aspect-progressive/major-aspect-progressive.service.ts:72]
   ↳ Backward-compatible wrapper retained for existing unit tests.
  └─> ProgressiveAspectService.extractTypedAspectPartsOrThrow(…): TypedAspectParts<TAspect, TBody> [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/progressive-aspect/progressive-aspect.service.ts:286]
     ↳ Typed extraction wrapper with a normalized error message for compatibility call sites.
    └─> ProgressiveAspectService.extractTypedAspectParts(…): TypedAspectParts<TAspect, TBody> [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/progressive-aspect/progressive-aspect.service.ts:230]
       ↳ Extract typed body/aspect values from event tags using aspect/body registries.
      └─> ProgressiveAspectService.map(…)(body: TBody): string [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/progressive-aspect/progressive-aspect.service.ts:244]
        └─> EphemerisConstantsService.bodyDisplayName(body: string): string [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-constants/ephemeris-constants.service.ts:85]
           ↳ Names a body as every summary, description and tag does, via lodash start case.
```

**59. `MajorAspectProgressiveService.getAspectGroupKey`** — depth 5 · orphan-root

```text
🚀 MajorAspectProgressiveService.getAspectGroupKey(event: DetectedCalendarEvent): string [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/major-aspects/modules/major-aspect-progressive/major-aspect-progressive.service.ts:105]
  └─> MajorAspectProgressiveService.getAspectGroupKey(event: DetectedCalendarEvent): string [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/major-aspects/modules/major-aspect-progressive/major-aspect-progressive.service.ts:39]
     ↳ Builds a stable grouping key from sorted bodies plus major-aspect label.
    └─> ProgressiveAspectService.buildAspectGroupKeyFromTags(…): string [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/progressive-aspect/progressive-aspect.service.ts:37]
       ↳ Create a stable group key from sorted body labels and aspect label.
      └─> ProgressiveAspectService.map(…)(body: string): string [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/progressive-aspect/progressive-aspect.service.ts:47]
        └─> EphemerisConstantsService.bodyDisplayName(body: string): string [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-constants/ephemeris-constants.service.ts:85]
           ↳ Names a body as every summary, description and tag does, via lodash start case.
```

**60. `MajorAspectsService.detectProgressive`** — depth ≥ 5 · orphan-root

```text
🚀 MajorAspectsService.detectProgressive(events: DetectedCalendarEvent[]): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/major-aspects/major-aspects.service.ts:180]
   ↳ Builds duration events by pairing forming and dissolving events per body-pair/aspect key.
  └─> MajorAspectProgressiveService.detectProgressive(events: DetectedCalendarEvent[]): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/major-aspects/modules/major-aspect-progressive/major-aspect-progressive.service.ts:100]
     ↳ Builds progressive major-aspect events from detected minute-level events.
    └─> ProgressiveAspectService.buildSimpleAspectFamilyProgressiveEvents(…): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/progressive-aspect/progressive-aspect.service.ts:141]
       ↳ Builds progressive events for one simple-aspect family, optionally constrained to one precomputed group key.
      └─> ProgressiveAspectService.buildProgressiveAspectEvents(…): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/progressive-aspect/progressive-aspect.service.ts:68]
         ↳ Build progressive duration events for an aspect tag by pairing Forming/Dissolving boundaries.
        └─> ProgressiveAspectService.filter(…)(event: DetectedCalendarEvent): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/progressive-aspect/progressive-aspect.service.ts:90]
```

**61. `MajorAspectsService.getMajorAspect`** — depth 5 · orphan-root

```text
🚀 MajorAspectsService.getMajorAspect(…): "conjunct" | "opposite" | "sextile" | "square" | "trine" | null [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/major-aspects/major-aspects.service.ts:187]
   ↳ Returns the first major aspect between two bodies, or `null` if none is within orb.
  └─> MajorAspectEventService.getMajorAspect(args: { longitudeBody1: number; longitudeBody2: number; }): MajorAspect | null [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/major-aspects/modules/major-aspect-event/major-aspect-event.service.ts:154]
     ↳ Returns the first in-orb major aspect for two longitudes.
    └─> AspectsUtilitiesService.isAspect(…): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/aspects-utilities.service.ts:371]
       ↳ Returns `true` when the angular separation between two bodies falls within the configured orb for the given aspect.
      └─> MathService.getAngle(longitude1: Longitude, longitude2: Longitude): number [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/math/math.service.ts:63]
         ↳ Shortest angular distance between two longitudes, in [0, 180]; wraps around 0°/360°.
        └─> MathService.normalizeDegrees(degrees: number): number [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/math/math.service.ts:216]
           ↳ Normalizes an angle in degrees to [0, 360).
```

**62. `TagMapService.constructor`** — depth 5 · orphan-root

```text
🚀 TagMapService.constructor(ephemerisConstantsService: EphemerisConstantsService): TagMapService [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/tag-paths/modules/tag-map/tag-map.service.ts:60]
  └─> TagMapService.buildSharedTagMap(): TagMap [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/tag-paths/modules/tag-map/tag-map.service.ts:231]
     ↳ The bodies, signs and focal bodies, over the fixed shared tags.
    └─> TagMapService.map(…)(…): [string, readonly TagPath[]] [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/tag-paths/modules/tag-map/tag-map.service.ts:235]
      └─> TagMapService.bodyPaths(body: Body): readonly TagPath[] [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/tag-paths/modules/tag-map/tag-map.service.ts:356]
         ↳ A body with its type, class and polarity.
        └─> EphemerisConstantsService.bodyDisplayName(body: string): string [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-constants/ephemeris-constants.service.ts:85]
           ↳ Names a body as every summary, description and tag does, via lodash start case.
```

**63. `TagMetadataService.constructor`** — depth ≥ 5 · orphan-root

```text
🚀 TagMetadataService.constructor(ephemerisConstantsService: EphemerisConstantsService): TagMetadataService [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/tags/modules/tag-metadata/tag-metadata.service.ts:39]
  └─> TagMetadataService.bodyValues(): TagDefinition[] [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/tags/modules/tag-metadata/tag-metadata.service.ts:86]
     ↳ Every body events carry, sectioned by its type.
    └─> TagMetadataService.map(…)(…): { icon: string; name: string; note: string; section: string; } [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/tags/modules/tag-metadata/tag-metadata.service.ts:89]
      └─> TagMetadataService.bodyNote(body: Body): string [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/tags/modules/tag-metadata/tag-metadata.service.ts:74]
         ↳ A body's note: its own, or what a planet's orbital point is.
        └─> EphemerisConstantsService.bodyDisplayName(body: string): string [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-constants/ephemeris-constants.service.ts:85]
           ↳ Names a body as every summary, description and tag does, via lodash start case.
```

**64. `DeclinationAspectsService.getProgressiveEvent`** — depth ≥ 5 · orphan-root

```text
🚀 DeclinationAspectsService.getProgressiveEvent(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/declination-aspects/declination-aspects.service.ts:167]
  └─> ProgressiveAspectService.createSimpleAspectProgressiveEvent(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/progressive-aspect/progressive-aspect.service.ts:181]
     ↳ Create a single progressive event for a simple aspect (major, minor, or specialty).
    └─> ProgressiveAspectService.extractTypedAspectParts(…): TypedAspectParts<TAspect, TBody> [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/progressive-aspect/progressive-aspect.service.ts:230]
       ↳ Extract typed body/aspect values from event tags using aspect/body registries.
      └─> ProgressiveAspectService.map(…)(body: TBody): string [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/progressive-aspect/progressive-aspect.service.ts:244]
        └─> EphemerisConstantsService.bodyDisplayName(body: string): string [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-constants/ephemeris-constants.service.ts:85]
           ↳ Names a body as every summary, description and tag does, via lodash start case.
```

**65. `ProgressiveService.anonymous`** — depth ≥ 5 · orphan-root

```text
🚀 ProgressiveService.anonymous(): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/progressive.service.ts:190]
  └─> DeclinationAspectsService.detectProgressive(events: DetectedCalendarEvent[]): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/declination-aspects/declination-aspects.service.ts:156]
     ↳ Spans from each pair's forming to its dissolving.
    └─> ProgressiveAspectService.buildSimpleAspectFamilyProgressiveEvents(…): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/progressive-aspect/progressive-aspect.service.ts:141]
       ↳ Builds progressive events for one simple-aspect family, optionally constrained to one precomputed group key.
      └─> ProgressiveAspectService.buildProgressiveAspectEvents(…): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/progressive-aspect/progressive-aspect.service.ts:68]
         ↳ Build progressive duration events for an aspect tag by pairing Forming/Dissolving boundaries.
        └─> ProgressiveAspectService.filter(…)(event: DetectedCalendarEvent): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/progressive-aspect/progressive-aspect.service.ts:90]
```

**66. `ProgressiveService.anonymous`** — depth 5 · orphan-root

```text
🚀 ProgressiveService.anonymous(): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/progressive.service.ts:199]
  └─> MonthlyLunarCycleService.detectProgressive(events: DetectedCalendarEvent[]): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/monthly-lunar-cycle/monthly-lunar-cycle.service.ts:294]
     ↳ Pairs consecutive lunar phases into spans, and apsides into the Moon's advancing and retreating.
    └─> MonthlyLunarCycleService.getMonthlyLunarCycleProgressiveEvent(…): DetectedCalendarEvent | null [projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/monthly-lunar-cycle/monthly-lunar-cycle.service.ts:189]
       ↳ Derives monthly lunar cycle progressive event.
      └─> MonthlyLunarCycleService.extractLunarPhaseFromTags(tags: string[], enteringSummary: string): LunarPhase | null [projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/monthly-lunar-cycle/monthly-lunar-cycle.service.ts:66]
         ↳ Reads the lunar phase from entering event tags; null, with a warning, when the tag is missing or unknown.
        └─> MonthlyLunarCycleService.map(…)(…): string [projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/monthly-lunar-cycle/monthly-lunar-cycle.service.ts:71]
```

**67. `MinorAspectsProgressiveService.castAspectComponentsToTypes`** — depth ≥ 5 · orphan-root

```text
🚀 MinorAspectsProgressiveService.castAspectComponentsToTypes(…): { aspect: MinorAspect; body1: Body; body2: Body; } [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/minor-aspects/modules/minor-aspects-progressive/minor-aspects-progressive.service.ts:52]
   ↳ Backward-compatible wrapper retained for existing unit tests.
  └─> ProgressiveAspectService.extractTypedAspectPartsOrThrow(…): TypedAspectParts<TAspect, TBody> [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/progressive-aspect/progressive-aspect.service.ts:286]
     ↳ Typed extraction wrapper with a normalized error message for compatibility call sites.
    └─> ProgressiveAspectService.extractTypedAspectParts(…): TypedAspectParts<TAspect, TBody> [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/progressive-aspect/progressive-aspect.service.ts:230]
       ↳ Extract typed body/aspect values from event tags using aspect/body registries.
      └─> ProgressiveAspectService.map(…)(body: TBody): string [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/progressive-aspect/progressive-aspect.service.ts:244]
        └─> EphemerisConstantsService.bodyDisplayName(body: string): string [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-constants/ephemeris-constants.service.ts:85]
           ↳ Names a body as every summary, description and tag does, via lodash start case.
```

**68. `MinorAspectsProgressiveService.getAspectGroupKey`** — depth 5 · orphan-root

```text
🚀 MinorAspectsProgressiveService.getAspectGroupKey(event: DetectedCalendarEvent): string [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/minor-aspects/modules/minor-aspects-progressive/minor-aspects-progressive.service.ts:85]
  └─> MinorAspectsProgressiveService.buildGroupKey(event: DetectedCalendarEvent): string [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/minor-aspects/modules/minor-aspects-progressive/minor-aspects-progressive.service.ts:41]
     ↳ Builds a stable grouping key from sorted bodies plus aspect name for pairing.
    └─> ProgressiveAspectService.buildAspectGroupKeyFromTags(…): string [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/progressive-aspect/progressive-aspect.service.ts:37]
       ↳ Create a stable group key from sorted body labels and aspect label.
      └─> ProgressiveAspectService.map(…)(body: string): string [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/progressive-aspect/progressive-aspect.service.ts:47]
        └─> EphemerisConstantsService.bodyDisplayName(body: string): string [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-constants/ephemeris-constants.service.ts:85]
           ↳ Names a body as every summary, description and tag does, via lodash start case.
```

**69. `MinorAspectsService.detectProgressive`** — depth ≥ 5 · orphan-root

```text
🚀 MinorAspectsService.detectProgressive(events: DetectedCalendarEvent[]): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/minor-aspects/minor-aspects.service.ts:195]
   ↳ Pairs forming and dissolving minor aspect events into duration events spanning each aspect's full time in orb.
  └─> MinorAspectsProgressiveService.detectProgressive(events: DetectedCalendarEvent[]): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/minor-aspects/modules/minor-aspects-progressive/minor-aspects-progressive.service.ts:80]
     ↳ Builds progressive minor-aspect events from detected minute-level events.
    └─> ProgressiveAspectService.buildSimpleAspectFamilyProgressiveEvents(…): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/progressive-aspect/progressive-aspect.service.ts:141]
       ↳ Builds progressive events for one simple-aspect family, optionally constrained to one precomputed group key.
      └─> ProgressiveAspectService.buildProgressiveAspectEvents(…): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/progressive-aspect/progressive-aspect.service.ts:68]
         ↳ Build progressive duration events for an aspect tag by pairing Forming/Dissolving boundaries.
        └─> ProgressiveAspectService.filter(…)(event: DetectedCalendarEvent): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/progressive-aspect/progressive-aspect.service.ts:90]
```

**70. `MinorAspectsComposerService.getLongitudesWindowForBody`** — depth 5 · orphan-root

```text
🚀 MinorAspectsComposerService.getLongitudesWindowForBody(…): { current: number; next: number; previous: number; } [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/minor-aspects/modules/minor-aspects-composer/minor-aspects-composer.service.ts:179]
   ↳ Returns previous/current/next longitudes for one body at minute resolution.
  └─> AspectCalculationSupportService.getLongitudesWindowForBody(…): { current: number; next: number; previous: number; } [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/aspect-calculation-support/aspect-calculation-support.service.ts:89]
     ↳ Returns previous/current/next longitudes for one body from a body-keyed ephemeris map.
    └─> EphemerisService.getLongitudesWindow(…): { current: number; next: number; previous: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:417]
       ↳ Ecliptic longitudes at the previous, current and next minute, in one call; throws when any timestamp is missing.
      └─> EphemerisService.getTimestamp(minute: Moment): string [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:144]
         ↳ The ephemeris key of a minute, remembered while a few hundred are in use.
        └─> EphemerisTimeService.toEphemerisTimestamp(minute: Moment): string [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-time/ephemeris-time.service.ts:69]
           ↳ The ISO 8601 UTC string an ephemeris is keyed by, the same as the moment's `toISOString()` but without the clone and…
```

**71. `SpecialtyAspectsComposerService.getSpecialtyAspectProgressiveEvent`** — depth 5 · orphan-root

```text
🚀 SpecialtyAspectsComposerService.getSpecialtyAspectProgressiveEvent(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/specialty-aspects/modules/specialty-aspects-composer/specialty-aspects-composer.service.ts:161]
   ↳ Creates one specialty-aspect duration event from a forming/dissolving pair.
  └─> SpecialtyAspectsComposerService.extractAspectBodiesFromTags(…): { aspectCapitalized: string; body1Capitalized: string; body2Capitalized: string; } [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/specialty-aspects/modules/specialty-aspects-composer/specialty-aspects-composer.service.ts:87]
     ↳ Extracts aspect bodies from tags.
    └─> SpecialtyAspectsComposerService.filter(…)(tag: string): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/specialty-aspects/modules/specialty-aspects-composer/specialty-aspects-composer.service.ts:93]
      └─> SpecialtyAspectsComposerService.map(…)(…): string [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/specialty-aspects/modules/specialty-aspects-composer/specialty-aspects-composer.service.ts:95]
        └─> EphemerisConstantsService.bodyDisplayName(body: string): string [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-constants/ephemeris-constants.service.ts:85]
           ↳ Names a body as every summary, description and tag does, via lodash start case.
```

**72. `SpecialtyAspectsProgressiveService.getAspectGroupKey`** — depth 5 · orphan-root

```text
🚀 SpecialtyAspectsProgressiveService.getAspectGroupKey(event: DetectedCalendarEvent): string [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/specialty-aspects/modules/specialty-aspects-progressive/specialty-aspects-progressive.service.ts:46]
  └─> SpecialtyAspectsProgressiveService.specialtyAspectGroupKey(event: DetectedCalendarEvent): string [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/specialty-aspects/modules/specialty-aspects-progressive/specialty-aspects-progressive.service.ts:137]
     ↳ Builds a stable grouping key from sorted bodies plus specialty-aspect label.
    └─> ProgressiveAspectService.buildAspectGroupKeyFromTags(…): string [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/progressive-aspect/progressive-aspect.service.ts:37]
       ↳ Create a stable group key from sorted body labels and aspect label.
      └─> ProgressiveAspectService.map(…)(body: string): string [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/progressive-aspect/progressive-aspect.service.ts:47]
        └─> EphemerisConstantsService.bodyDisplayName(body: string): string [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-constants/ephemeris-constants.service.ts:85]
           ↳ Names a body as every summary, description and tag does, via lodash start case.
```

**73. `SpecialtyAspectsProgressiveService.extractTypedAspectValues`** — depth ≥ 5 · orphan-root

```text
🚀 SpecialtyAspectsProgressiveService.extractTypedAspectValues(…): { aspect: SpecialtyAspect; body1: Body; body2: Body; } [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/specialty-aspects/modules/specialty-aspects-progressive/specialty-aspects-progressive.service.ts:63]
   ↳ Backward-compatible wrapper retained for existing unit tests.
  └─> ProgressiveAspectService.extractTypedAspectPartsOrThrow(…): TypedAspectParts<TAspect, TBody> [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/progressive-aspect/progressive-aspect.service.ts:286]
     ↳ Typed extraction wrapper with a normalized error message for compatibility call sites.
    └─> ProgressiveAspectService.extractTypedAspectParts(…): TypedAspectParts<TAspect, TBody> [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/progressive-aspect/progressive-aspect.service.ts:230]
       ↳ Extract typed body/aspect values from event tags using aspect/body registries.
      └─> ProgressiveAspectService.map(…)(body: TBody): string [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/progressive-aspect/progressive-aspect.service.ts:244]
        └─> EphemerisConstantsService.bodyDisplayName(body: string): string [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-constants/ephemeris-constants.service.ts:85]
           ↳ Names a body as every summary, description and tag does, via lodash start case.
```

**74. `SpecialtyAspectsService.getLongitudesWindow`** — depth 5 · orphan-root

```text
🚀 SpecialtyAspectsService.getLongitudesWindow(…): { current: number; next: number; previous: number; } [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/specialty-aspects/specialty-aspects.service.ts:211]
  └─> SpecialtyAspectsEventService.getBodyLongitudesWindow(…): { current: number; next: number; previous: number; } [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/specialty-aspects/modules/specialty-aspects-event/specialty-aspects-event.service.ts:71]
     ↳ Returns previous/current/next longitudes for one body at minute resolution.
    └─> EphemerisService.getLongitudesWindow(…): { current: number; next: number; previous: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:417]
       ↳ Ecliptic longitudes at the previous, current and next minute, in one call; throws when any timestamp is missing.
      └─> EphemerisService.getTimestamp(minute: Moment): string [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:144]
         ↳ The ephemeris key of a minute, remembered while a few hundred are in use.
        └─> EphemerisTimeService.toEphemerisTimestamp(minute: Moment): string [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-time/ephemeris-time.service.ts:69]
           ↳ The ISO 8601 UTC string an ephemeris is keyed by, the same as the moment's `toISOString()` but without the clone and…
```

**75. `SpecialtyAspectsService.detectProgressive`** — depth ≥ 5 · orphan-root

```text
🚀 SpecialtyAspectsService.detectProgressive(events: DetectedCalendarEvent[]): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/specialty-aspects/specialty-aspects.service.ts:227]
   ↳ Converts instantaneous specialty aspect events into progressive events spanning each aspect's active period.
  └─> SpecialtyAspectsProgressiveService.detectProgressive(events: DetectedCalendarEvent[]): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/specialty-aspects/modules/specialty-aspects-progressive/specialty-aspects-progressive.service.ts:41]
     ↳ Builds progressive specialty-aspect events from detected minute-level events.
    └─> ProgressiveAspectService.buildSimpleAspectFamilyProgressiveEvents(…): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/progressive-aspect/progressive-aspect.service.ts:141]
       ↳ Builds progressive events for one simple-aspect family, optionally constrained to one precomputed group key.
      └─> ProgressiveAspectService.buildProgressiveAspectEvents(…): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/progressive-aspect/progressive-aspect.service.ts:68]
         ↳ Build progressive duration events for an aspect tag by pairing Forming/Dissolving boundaries.
        └─> ProgressiveAspectService.filter(…)(event: DetectedCalendarEvent): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/progressive-aspect/progressive-aspect.service.ts:90]
```

**76. `QuadrupleAspectsComposerService.checkPatternExists`** — depth 5 · orphan-root

```text
🚀 QuadrupleAspectsComposerService.checkPatternExists(edges: AspectBodies[]): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quadruple-aspects/modules/quadruple-aspects-composer/quadruple-aspects-composer.service.ts:295]
  └─> QuadrupleAspectsBaseService.checkKitePattern(…): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quadruple-aspects/modules/quadruple-aspects-base/quadruple-aspects-base.service.ts:161]
     ↳ Checks kite pattern.
    └─> QuadrupleAspectsBaseService.haveAspect(…): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quadruple-aspects/modules/quadruple-aspects-base/quadruple-aspects-base.service.ts:368]
       ↳ Returns `true` when an undirected body pair has the requested aspect in the edge set.
      └─> AspectGraphService.haveAspect(…): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/aspect-graph/aspect-graph.service.ts:82]
         ↳ Returns `true` when an undirected body pair has the requested aspect in the edge set.
        └─> AspectGraphService.some(…)(edge: AspectBodies): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/aspect-graph/aspect-graph.service.ts:90]
```

**77. `TripleAspectsDetectorService.checkPatternExists`** — depth 5 · orphan-root

```text
🚀 TripleAspectsDetectorService.checkPatternExists(edges: AspectBodies[]): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/triple-aspects/modules/triple-aspects-detector/triple-aspects-detector.service.ts:68]
  └─> TripleAspectsDetectorService.isGrandTrine(…): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/triple-aspects/modules/triple-aspects-detector/triple-aspects-detector.service.ts:232]
     ↳ Determines whether grand trine.
    └─> TripleAspectsComposerService.haveAspect(…): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/triple-aspects/modules/triple-aspects-composer/triple-aspects-composer.service.ts:367]
       ↳ Returns `true` when an undirected body pair has the requested aspect in the edge set.
      └─> AspectGraphService.haveAspect(…): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/aspect-graph/aspect-graph.service.ts:82]
         ↳ Returns `true` when an undirected body pair has the requested aspect in the edge set.
        └─> AspectGraphService.some(…)(edge: AspectBodies): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/aspect-graph/aspect-graph.service.ts:90]
```

**78. `TripleAspectsDetectorService.checkPatternExists`** — depth 5 · orphan-root

```text
🚀 TripleAspectsDetectorService.checkPatternExists(edges: AspectBodies[]): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/triple-aspects/modules/triple-aspects-detector/triple-aspects-detector.service.ts:118]
  └─> TripleAspectsDetectorService.isTSquare(…): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/triple-aspects/modules/triple-aspects-detector/triple-aspects-detector.service.ts:264]
     ↳ Determines whether the current edge set forms a t square pattern.
    └─> TripleAspectsComposerService.haveAspect(…): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/triple-aspects/modules/triple-aspects-composer/triple-aspects-composer.service.ts:367]
       ↳ Returns `true` when an undirected body pair has the requested aspect in the edge set.
      └─> AspectGraphService.haveAspect(…): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/aspect-graph/aspect-graph.service.ts:82]
         ↳ Returns `true` when an undirected body pair has the requested aspect in the edge set.
        └─> AspectGraphService.some(…)(edge: AspectBodies): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/aspect-graph/aspect-graph.service.ts:90]
```

**79. `TripleAspectsDetectorService.checkPatternExists`** — depth 5 · orphan-root

```text
🚀 TripleAspectsDetectorService.checkPatternExists(edges: AspectBodies[]): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/triple-aspects/modules/triple-aspects-detector/triple-aspects-detector.service.ts:169]
  └─> TripleAspectsDetectorService.isYod(…): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/triple-aspects/modules/triple-aspects-detector/triple-aspects-detector.service.ts:296]
     ↳ Determines whether yod.
    └─> TripleAspectsComposerService.haveAspect(…): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/triple-aspects/modules/triple-aspects-composer/triple-aspects-composer.service.ts:367]
       ↳ Returns `true` when an undirected body pair has the requested aspect in the edge set.
      └─> AspectGraphService.haveAspect(…): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/aspect-graph/aspect-graph.service.ts:82]
         ↳ Returns `true` when an undirected body pair has the requested aspect in the edge set.
        └─> AspectGraphService.some(…)(edge: AspectBodies): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/aspect-graph/aspect-graph.service.ts:90]
```

**80. `MajorAspectProgressiveService.pairProgressiveEvents`** — depth 4 · orphan-root

```text
🚀 MajorAspectProgressiveService.pairProgressiveEvents(…): [DetectedCalendarEvent, DetectedCalendarEvent][] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/major-aspects/modules/major-aspect-progressive/major-aspect-progressive.service.ts:108]
  └─> ProgressiveUtilitiesService.pairProgressiveEvents(…): [DetectedCalendarEvent, DetectedCalendarEvent][] [projects/caelundas/caelundas-cli/src/modules/progressive-utilities/progressive-utilities.service.ts:96]
     ↳ Pairs each beginning with the earliest unused ending no later than the next beginning; unpaired events are dropped and…
    └─> ProgressiveUtilitiesService.pairInStartOrder(…): [DetectedCalendarEvent, DetectedCalendarEvent][] [projects/caelundas/caelundas-cli/src/modules/progressive-utilities/progressive-utilities.service.ts:33]
       ↳ Walks both lists in start order, pairing each beginning with the first ending at or after it unless the next beginning…
      └─> ProgressiveUtilitiesService.byStart(first: DetectedCalendarEvent, second: DetectedCalendarEvent): number [projects/caelundas/caelundas-cli/src/modules/progressive-utilities/progressive-utilities.service.ts:37]
```

**81. `MajorAspectProgressiveService.processAspectGroup`** — depth ≥ 4 · orphan-root

```text
🚀 MajorAspectProgressiveService.processAspectGroup(…): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/major-aspects/modules/major-aspect-progressive/major-aspect-progressive.service.ts:122]
   ↳ Pairs forming and dissolving events for one grouped body-pair/aspect key.
  └─> ProgressiveAspectService.buildSimpleAspectFamilyProgressiveEvents(…): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/progressive-aspect/progressive-aspect.service.ts:141]
     ↳ Builds progressive events for one simple-aspect family, optionally constrained to one precomputed group key.
    └─> ProgressiveAspectService.buildProgressiveAspectEvents(…): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/progressive-aspect/progressive-aspect.service.ts:68]
       ↳ Build progressive duration events for an aspect tag by pairing Forming/Dissolving boundaries.
      └─> ProgressiveAspectService.filter(…)(event: DetectedCalendarEvent): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/progressive-aspect/progressive-aspect.service.ts:90]
```

**82. `MajorAspectProgressiveService.pairProgressiveEvents`** — depth 4 · orphan-root

```text
🚀 MajorAspectProgressiveService.pairProgressiveEvents(…): [DetectedCalendarEvent, DetectedCalendarEvent][] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/major-aspects/modules/major-aspect-progressive/major-aspect-progressive.service.ts:134]
  └─> ProgressiveUtilitiesService.pairProgressiveEvents(…): [DetectedCalendarEvent, DetectedCalendarEvent][] [projects/caelundas/caelundas-cli/src/modules/progressive-utilities/progressive-utilities.service.ts:96]
     ↳ Pairs each beginning with the earliest unused ending no later than the next beginning; unpaired events are dropped and…
    └─> ProgressiveUtilitiesService.pairInStartOrder(…): [DetectedCalendarEvent, DetectedCalendarEvent][] [projects/caelundas/caelundas-cli/src/modules/progressive-utilities/progressive-utilities.service.ts:33]
       ↳ Walks both lists in start order, pairing each beginning with the first ending at or after it unless the next beginning…
      └─> ProgressiveUtilitiesService.byStart(first: DetectedCalendarEvent, second: DetectedCalendarEvent): number [projects/caelundas/caelundas-cli/src/modules/progressive-utilities/progressive-utilities.service.ts:37]
```

**83. `DeclinationAspectsService.getAspectGroupKey`** — depth 4 · orphan-root

```text
🚀 DeclinationAspectsService.getAspectGroupKey(event: DetectedCalendarEvent): string [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/declination-aspects/declination-aspects.service.ts:161]
  └─> ProgressiveAspectService.buildAspectGroupKeyFromTags(…): string [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/progressive-aspect/progressive-aspect.service.ts:37]
     ↳ Create a stable group key from sorted body labels and aspect label.
    └─> ProgressiveAspectService.map(…)(body: string): string [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/progressive-aspect/progressive-aspect.service.ts:47]
      └─> EphemerisConstantsService.bodyDisplayName(body: string): string [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-constants/ephemeris-constants.service.ts:85]
         ↳ Names a body as every summary, description and tag does, via lodash start case.
```

**84. `DeclinationAspectsService.pairProgressiveEvents`** — depth 4 · orphan-root

```text
🚀 DeclinationAspectsService.pairProgressiveEvents(…): [DetectedCalendarEvent, DetectedCalendarEvent][] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/declination-aspects/declination-aspects.service.ts:179]
  └─> ProgressiveUtilitiesService.pairProgressiveEvents(…): [DetectedCalendarEvent, DetectedCalendarEvent][] [projects/caelundas/caelundas-cli/src/modules/progressive-utilities/progressive-utilities.service.ts:96]
     ↳ Pairs each beginning with the earliest unused ending no later than the next beginning; unpaired events are dropped and…
    └─> ProgressiveUtilitiesService.pairInStartOrder(…): [DetectedCalendarEvent, DetectedCalendarEvent][] [projects/caelundas/caelundas-cli/src/modules/progressive-utilities/progressive-utilities.service.ts:33]
       ↳ Walks both lists in start order, pairing each beginning with the first ending at or after it unless the next beginning…
      └─> ProgressiveUtilitiesService.byStart(first: DetectedCalendarEvent, second: DetectedCalendarEvent): number [projects/caelundas/caelundas-cli/src/modules/progressive-utilities/progressive-utilities.service.ts:37]
```

**85. `IngressesService.buildPeakIngressEvent`** — depth 4 · orphan-root

```text
🚀 IngressesService.buildPeakIngressEvent(args: { body: Body; date: Moment; longitude: number; }): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/ingresses.service.ts:134]
   ↳ Creates a peak ingress event when a body reaches the 15° midpoint of its current sign, the peak expression of its…
  └─> IngressesComposerService.buildPeakIngressEvent(args: { body: Body; date: Moment; longitude: number; }): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/modules/ingresses-composer/ingresses-composer.service.ts:137]
     ↳ Creates a peak ingress event when a body reaches the 15° midpoint of its current sign, the peak expression of its…
    └─> IngressesComposerService.getSign(longitude: number): Sign [projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/modules/ingresses-composer/ingresses-composer.service.ts:71]
       ↳ Maps an ecliptic longitude to its containing zodiac sign range.
      └─> IngressesComposerService.find(…)(…): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/modules/ingresses-composer/ingresses-composer.service.ts:72]
```

**86. `IngressesService.buildSignIngressEvent`** — depth 4 · orphan-root

```text
🚀 IngressesService.buildSignIngressEvent(args: { body: Body; date: Moment; longitude: number; }): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/ingresses.service.ts:147]
   ↳ Creates a zodiac sign ingress calendar event.
  └─> IngressesComposerService.buildSignIngressEvent(args: { body: Body; date: Moment; longitude: number; }): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/modules/ingresses-composer/ingresses-composer.service.ts:230]
     ↳ Creates a zodiac sign ingress calendar event.
    └─> IngressesComposerService.buildSignEntryEvent(args: { body: Body; date: Moment; sign: Sign; }): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/modules/ingresses-composer/ingresses-composer.service.ts:201]
       ↳ Creates the sign ingress event for a body entering `sign` at `date`, with no log line.
      └─> EphemerisConstantsService.bodyDisplayName(body: string): string [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-constants/ephemeris-constants.service.ts:85]
         ↳ Names a body as every summary, description and tag does, via lodash start case.
```

**87. `ProgressiveService.anonymous`** — depth 4 · orphan-root

```text
🚀 ProgressiveService.anonymous(): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/progressive.service.ts:187]
  └─> DailyCyclesService.detectProgressive(events: DetectedCalendarEvent[]): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles.service.ts:246]
     ↳ Pairs each moonrise with the moonset after it into the span the Moon is up, and each moonset with the moonrise after it…
    └─> DailyCyclesService.flatMap(…)(…): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles.service.ts:255]
      └─> DailyCyclesBuilderService.getMoonUpDurationEvent(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles-builder.service.ts:311]
         ↳ Builds the span the Moon is above the horizon, from moonrise to moonset.
```

**88. `MinorAspectsEventService.isMatchingAspect`** — depth 4 · orphan-root

```text
🚀 MinorAspectsEventService.isMatchingAspect(aspect: "quincunx" | "semisextile" | "semisquare" | "sesquiquadrate"): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/minor-aspects/modules/minor-aspects-event/minor-aspects-event.service.ts:92]
  └─> AspectsUtilitiesService.isAspect(…): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/aspects-utilities.service.ts:371]
     ↳ Returns `true` when the angular separation between two bodies falls within the configured orb for the given aspect.
    └─> MathService.getAngle(longitude1: Longitude, longitude2: Longitude): number [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/math/math.service.ts:63]
       ↳ Shortest angular distance between two longitudes, in [0, 180]; wraps around 0°/360°.
      └─> MathService.normalizeDegrees(degrees: number): number [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/math/math.service.ts:216]
         ↳ Normalizes an angle in degrees to [0, 360).
```

**89. `MinorAspectsProgressiveService.pairProgressiveEvents`** — depth 4 · orphan-root

```text
🚀 MinorAspectsProgressiveService.pairProgressiveEvents(…): [DetectedCalendarEvent, DetectedCalendarEvent][] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/minor-aspects/modules/minor-aspects-progressive/minor-aspects-progressive.service.ts:88]
  └─> ProgressiveUtilitiesService.pairProgressiveEvents(…): [DetectedCalendarEvent, DetectedCalendarEvent][] [projects/caelundas/caelundas-cli/src/modules/progressive-utilities/progressive-utilities.service.ts:96]
     ↳ Pairs each beginning with the earliest unused ending no later than the next beginning; unpaired events are dropped and…
    └─> ProgressiveUtilitiesService.pairInStartOrder(…): [DetectedCalendarEvent, DetectedCalendarEvent][] [projects/caelundas/caelundas-cli/src/modules/progressive-utilities/progressive-utilities.service.ts:33]
       ↳ Walks both lists in start order, pairing each beginning with the first ending at or after it unless the next beginning…
      └─> ProgressiveUtilitiesService.byStart(first: DetectedCalendarEvent, second: DetectedCalendarEvent): number [projects/caelundas/caelundas-cli/src/modules/progressive-utilities/progressive-utilities.service.ts:37]
```

**90. `MinorAspectsProgressiveService.processAspectGroup`** — depth ≥ 4 · orphan-root

```text
🚀 MinorAspectsProgressiveService.processAspectGroup(…): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/minor-aspects/modules/minor-aspects-progressive/minor-aspects-progressive.service.ts:122]
   ↳ Pairs forming and dissolving events for one grouped body-pair/aspect key.
  └─> ProgressiveAspectService.buildSimpleAspectFamilyProgressiveEvents(…): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/progressive-aspect/progressive-aspect.service.ts:141]
     ↳ Builds progressive events for one simple-aspect family, optionally constrained to one precomputed group key.
    └─> ProgressiveAspectService.buildProgressiveAspectEvents(…): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/progressive-aspect/progressive-aspect.service.ts:68]
       ↳ Build progressive duration events for an aspect tag by pairing Forming/Dissolving boundaries.
      └─> ProgressiveAspectService.filter(…)(event: DetectedCalendarEvent): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/progressive-aspect/progressive-aspect.service.ts:90]
```

**91. `MinorAspectsProgressiveService.pairProgressiveEvents`** — depth 4 · orphan-root

```text
🚀 MinorAspectsProgressiveService.pairProgressiveEvents(…): [DetectedCalendarEvent, DetectedCalendarEvent][] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/minor-aspects/modules/minor-aspects-progressive/minor-aspects-progressive.service.ts:134]
  └─> ProgressiveUtilitiesService.pairProgressiveEvents(…): [DetectedCalendarEvent, DetectedCalendarEvent][] [projects/caelundas/caelundas-cli/src/modules/progressive-utilities/progressive-utilities.service.ts:96]
     ↳ Pairs each beginning with the earliest unused ending no later than the next beginning; unpaired events are dropped and…
    └─> ProgressiveUtilitiesService.pairInStartOrder(…): [DetectedCalendarEvent, DetectedCalendarEvent][] [projects/caelundas/caelundas-cli/src/modules/progressive-utilities/progressive-utilities.service.ts:33]
       ↳ Walks both lists in start order, pairing each beginning with the first ending at or after it unless the next beginning…
      └─> ProgressiveUtilitiesService.byStart(first: DetectedCalendarEvent, second: DetectedCalendarEvent): number [projects/caelundas/caelundas-cli/src/modules/progressive-utilities/progressive-utilities.service.ts:37]
```

**92. `MinorAspectsComposerService.buildGroupKey`** — depth 4 · orphan-root

```text
🚀 MinorAspectsComposerService.buildGroupKey(event: DetectedCalendarEvent): string [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/minor-aspects/modules/minor-aspects-composer/minor-aspects-composer.service.ts:97]
   ↳ Builds a stable grouping key from sorted bodies plus aspect name for pairing.
  └─> MinorAspectsComposerService.filter(…)(tag: string): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/minor-aspects/modules/minor-aspects-composer/minor-aspects-composer.service.ts:99]
    └─> MinorAspectsComposerService.map(…)(…): string [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/minor-aspects/modules/minor-aspects-composer/minor-aspects-composer.service.ts:101]
      └─> EphemerisConstantsService.bodyDisplayName(body: string): string [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-constants/ephemeris-constants.service.ts:85]
         ↳ Names a body as every summary, description and tag does, via lodash start case.
```

**93. `SpecialtyAspectsComposerService.getBodyLongitudesWindow`** — depth 4 · orphan-root

```text
🚀 SpecialtyAspectsComposerService.getBodyLongitudesWindow(…): { current: number; next: number; previous: number; } [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/specialty-aspects/modules/specialty-aspects-composer/specialty-aspects-composer.service.ts:143]
   ↳ Returns previous/current/next longitudes for one body at minute resolution.
  └─> EphemerisService.getLongitudesWindow(…): { current: number; next: number; previous: number; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:417]
     ↳ Ecliptic longitudes at the previous, current and next minute, in one call; throws when any timestamp is missing.
    └─> EphemerisService.getTimestamp(minute: Moment): string [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:144]
       ↳ The ephemeris key of a minute, remembered while a few hundred are in use.
      └─> EphemerisTimeService.toEphemerisTimestamp(minute: Moment): string [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-time/ephemeris-time.service.ts:69]
         ↳ The ISO 8601 UTC string an ephemeris is keyed by, the same as the moment's `toISOString()` but without the clone and…
```

**94. `SpecialtyAspectsComposerService.specialtyAspectGroupKey`** — depth 4 · orphan-root

```text
🚀 SpecialtyAspectsComposerService.specialtyAspectGroupKey(event: DetectedCalendarEvent): string [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/specialty-aspects/modules/specialty-aspects-composer/specialty-aspects-composer.service.ts:228]
   ↳ Builds a stable grouping key from sorted bodies plus specialty-aspect label.
  └─> SpecialtyAspectsComposerService.filter(…)(tag: string): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/specialty-aspects/modules/specialty-aspects-composer/specialty-aspects-composer.service.ts:230]
    └─> SpecialtyAspectsComposerService.map(…)(…): string [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/specialty-aspects/modules/specialty-aspects-composer/specialty-aspects-composer.service.ts:232]
      └─> EphemerisConstantsService.bodyDisplayName(body: string): string [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-constants/ephemeris-constants.service.ts:85]
         ↳ Names a body as every summary, description and tag does, via lodash start case.
```

**95. `SpecialtyAspectsEventService.isMatchingAspect`** — depth 4 · orphan-root

```text
🚀 SpecialtyAspectsEventService.isMatchingAspect(…): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/specialty-aspects/modules/specialty-aspects-event/specialty-aspects-event.service.ts:97]
  └─> AspectsUtilitiesService.isAspect(…): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/aspects-utilities.service.ts:371]
     ↳ Returns `true` when the angular separation between two bodies falls within the configured orb for the given aspect.
    └─> MathService.getAngle(longitude1: Longitude, longitude2: Longitude): number [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/math/math.service.ts:63]
       ↳ Shortest angular distance between two longitudes, in [0, 180]; wraps around 0°/360°.
      └─> MathService.normalizeDegrees(degrees: number): number [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/math/math.service.ts:216]
         ↳ Normalizes an angle in degrees to [0, 360).
```

**96. `SpecialtyAspectsProgressiveService.pairProgressiveEvents`** — depth 4 · orphan-root

```text
🚀 SpecialtyAspectsProgressiveService.pairProgressiveEvents(…): [DetectedCalendarEvent, DetectedCalendarEvent][] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/specialty-aspects/modules/specialty-aspects-progressive/specialty-aspects-progressive.service.ts:49]
  └─> ProgressiveUtilitiesService.pairProgressiveEvents(…): [DetectedCalendarEvent, DetectedCalendarEvent][] [projects/caelundas/caelundas-cli/src/modules/progressive-utilities/progressive-utilities.service.ts:96]
     ↳ Pairs each beginning with the earliest unused ending no later than the next beginning; unpaired events are dropped and…
    └─> ProgressiveUtilitiesService.pairInStartOrder(…): [DetectedCalendarEvent, DetectedCalendarEvent][] [projects/caelundas/caelundas-cli/src/modules/progressive-utilities/progressive-utilities.service.ts:33]
       ↳ Walks both lists in start order, pairing each beginning with the first ending at or after it unless the next beginning…
      └─> ProgressiveUtilitiesService.byStart(first: DetectedCalendarEvent, second: DetectedCalendarEvent): number [projects/caelundas/caelundas-cli/src/modules/progressive-utilities/progressive-utilities.service.ts:37]
```

**97. `SpecialtyAspectsProgressiveService.processAspectGroup`** — depth ≥ 4 · orphan-root

```text
🚀 SpecialtyAspectsProgressiveService.processAspectGroup(…): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/specialty-aspects/modules/specialty-aspects-progressive/specialty-aspects-progressive.service.ts:111]
   ↳ Pairs forming and dissolving events for one grouped body-pair/aspect key.
  └─> ProgressiveAspectService.buildSimpleAspectFamilyProgressiveEvents(…): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/progressive-aspect/progressive-aspect.service.ts:141]
     ↳ Builds progressive events for one simple-aspect family, optionally constrained to one precomputed group key.
    └─> ProgressiveAspectService.buildProgressiveAspectEvents(…): DetectedCalendarEvent[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/progressive-aspect/progressive-aspect.service.ts:68]
       ↳ Build progressive duration events for an aspect tag by pairing Forming/Dissolving boundaries.
      └─> ProgressiveAspectService.filter(…)(event: DetectedCalendarEvent): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/progressive-aspect/progressive-aspect.service.ts:90]
```

**98. `SpecialtyAspectsProgressiveService.pairProgressiveEvents`** — depth 4 · orphan-root

```text
🚀 SpecialtyAspectsProgressiveService.pairProgressiveEvents(…): [DetectedCalendarEvent, DetectedCalendarEvent][] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/specialty-aspects/modules/specialty-aspects-progressive/specialty-aspects-progressive.service.ts:123]
  └─> ProgressiveUtilitiesService.pairProgressiveEvents(…): [DetectedCalendarEvent, DetectedCalendarEvent][] [projects/caelundas/caelundas-cli/src/modules/progressive-utilities/progressive-utilities.service.ts:96]
     ↳ Pairs each beginning with the earliest unused ending no later than the next beginning; unpaired events are dropped and…
    └─> ProgressiveUtilitiesService.pairInStartOrder(…): [DetectedCalendarEvent, DetectedCalendarEvent][] [projects/caelundas/caelundas-cli/src/modules/progressive-utilities/progressive-utilities.service.ts:33]
       ↳ Walks both lists in start order, pairing each beginning with the first ending at or after it unless the next beginning…
      └─> ProgressiveUtilitiesService.byStart(first: DetectedCalendarEvent, second: DetectedCalendarEvent): number [projects/caelundas/caelundas-cli/src/modules/progressive-utilities/progressive-utilities.service.ts:37]
```

**99. `QuintupleAspectsComposerService.checkPatternExists`** — depth 4 · orphan-root

```text
🚀 QuintupleAspectsComposerService.checkPatternExists(edges: AspectBodies[]): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quintuple-aspects/quintuple-aspects-composer.service.ts:372]
  └─> QuintupleAspectsComposerService.findPentagramPattern(bodies: Body[], edges: AspectBodies[]): Body[] | null [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quintuple-aspects/quintuple-aspects-composer.service.ts:255]
     ↳ Checks whether 5 bodies form a pentagram: each connects to exactly two others by quintile aspects.
    └─> QuintupleAspectsComposerService.traversePentagramPath(connections: Map<Body, Set<Body>>, bodies: Body[]): Body[] | null [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quintuple-aspects/quintuple-aspects-composer.service.ts:393]
       ↳ Traverses pentagram path.
      └─> QuintupleAspectsComposerService.find(…)(…): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quintuple-aspects/quintuple-aspects-composer.service.ts:404]
```

**100. `EphemerisDownloadCommand.run`** — depth 3 · decorated-method

```text
🚀 EphemerisDownloadCommand.run(): Promise<void> [projects/caelundas/caelundas-cli/src/modules/ephemeris-download/ephemeris-download.command.ts:42]
   ↳ Downloads the data files.
  └─> EphemerisDownloadService.download(): Promise<void> [projects/caelundas/caelundas-cli/src/modules/ephemeris-download/ephemeris-download.service.ts:86]
     ↳ Downloads every data file that is not already present.
    └─> EphemerisDownloadService.resolveEphemerisDirectory(): string [projects/caelundas/caelundas-cli/src/modules/ephemeris-download/ephemeris-download.service.ts:131]
       ↳ The absolute directory the data files live in, from the working directory.
```

**101. `map(…)`** — depth 3 · orphan-root

```text
🚀 map(…)(…): ["mercury" | "venus" | "mars" | "jupiter" | "saturn" | "uranus" | "neptune" | "pluto" | "mercury aphelion" | "mercury empty focus" | "mercury north node" | "mercury perihelion" | ... 78 more ... | "vesta", ReadonlySet<...>] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/aspects.constants.ts:240]
  └─> filter(…)(…): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/aspects.constants.ts:244]
    └─> isTrackedTier(body1: Body, body2: Body): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/aspects.constants.ts:33]
       ↳ Whether the tiers pair two bodies, in either order.
```

**102. `flatMap(…)`** — depth ≥ 3 · orphan-root

```text
🚀 flatMap(…)(…): TagDefinition[] [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/tags/modules/tag-metadata/tag-metadata-aspects.constants.ts:89]
  └─> family(…): TagDefinition[] [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/tags/modules/tag-metadata/tag-metadata.utilities.ts:15]
     ↳ Values sharing an icon or an icon rule, from names to notes.
    └─> map(…)(…): { section?: string; icon: string; name: string; note: string; } [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/tags/modules/tag-metadata/tag-metadata.utilities.ts:20]
```

**103. `flatMap(…)`** — depth ≥ 3 · orphan-root

```text
🚀 flatMap(…)(…): TagDefinition[] [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/tags/modules/tag-metadata/tag-metadata-aspects.constants.ts:119]
  └─> family(…): TagDefinition[] [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/tags/modules/tag-metadata/tag-metadata.utilities.ts:15]
     ↳ Values sharing an icon or an icon rule, from names to notes.
    └─> map(…)(…): { section?: string; icon: string; name: string; note: string; } [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/tags/modules/tag-metadata/tag-metadata.utilities.ts:20]
```

**104. `flatMap(…)`** — depth ≥ 3 · orphan-root

```text
🚀 flatMap(…)(this: undefined, [stage]: readonly [string, string]): TagDefinition[] [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/tags/modules/tag-metadata/tag-metadata-cycles.constants.ts:149]
  └─> family(…): TagDefinition[] [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/tags/modules/tag-metadata/tag-metadata.utilities.ts:15]
     ↳ Values sharing an icon or an icon rule, from names to notes.
    └─> map(…)(…): { section?: string; icon: string; name: string; note: string; } [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/tags/modules/tag-metadata/tag-metadata.utilities.ts:20]
```

**105. `DeclinationAspectsService.constructor`** — depth 3 · orphan-root

```text
🚀 DeclinationAspectsService.constructor(…): DeclinationAspectsService [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/declination-aspects/declination-aspects.service.ts:35]
  └─> MathService.getCombinations<T>(array: T[], combinationSize: number): T[][] [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/math/math.service.ts:99]
     ↳ All k-element combinations of an array, by recursive backtracking.
    └─> MathService.combine(start: number, chosen: T[]): void [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/math/math.service.ts:103]
       ↳ Recursively builds fixed-size combinations by extending the current selection in order.
```

**106. `DailyCyclesService.buildLunarNadirEvent`** — depth ≥ 3 · orphan-root

```text
🚀 DailyCyclesService.buildLunarNadirEvent(date: Moment): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles.service.ts:171]
   ↳ Creates a lunar nadir calendar event.
  └─> DailyCyclesBuilderService.buildLunarNadirEvent(date: Moment): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles-builder.service.ts:79]
     ↳ Creates the lunar nadir event at the Moon's lowest point below the horizon (anti-culmination).
    └─> CalendarService.buildInstantEvent(args: BuildInstantEventArguments): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/calendar/calendar.service.ts:30]
       ↳ Builds a one-minute-point event where start and end are the same timestamp.
```

**107. `DailyCyclesService.buildLunarZenithEvent`** — depth ≥ 3 · orphan-root

```text
🚀 DailyCyclesService.buildLunarZenithEvent(date: Moment): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles.service.ts:178]
   ↳ Creates a lunar zenith (culmination) calendar event.
  └─> DailyCyclesBuilderService.buildLunarZenithEvent(date: Moment): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles-builder.service.ts:97]
     ↳ Creates the lunar zenith event, the Moon's highest point above the horizon (meridian transit).
    └─> CalendarService.buildInstantEvent(args: BuildInstantEventArguments): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/calendar/calendar.service.ts:30]
       ↳ Builds a one-minute-point event where start and end are the same timestamp.
```

**108. `DailyCyclesService.buildMoonriseEvent`** — depth ≥ 3 · orphan-root

```text
🚀 DailyCyclesService.buildMoonriseEvent(date: Moment): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles.service.ts:185]
   ↳ Creates a moonrise calendar event.
  └─> DailyCyclesBuilderService.buildMoonriseEvent(date: Moment): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles-builder.service.ts:115]
     ↳ Creates the moonrise event, when the Moon's upper limb appears above the horizon, allowing for its ~16 arcminute radius.
    └─> CalendarService.buildInstantEvent(args: BuildInstantEventArguments): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/calendar/calendar.service.ts:30]
       ↳ Builds a one-minute-point event where start and end are the same timestamp.
```

**109. `DailyCyclesService.buildMoonsetEvent`** — depth ≥ 3 · orphan-root

```text
🚀 DailyCyclesService.buildMoonsetEvent(date: Moment): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles.service.ts:192]
   ↳ Creates a moonset calendar event.
  └─> DailyCyclesBuilderService.buildMoonsetEvent(date: Moment): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles-builder.service.ts:133]
     ↳ Creates the moonset event, when the Moon's upper limb dips below the horizon, allowing for its radius.
    └─> CalendarService.buildInstantEvent(args: BuildInstantEventArguments): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/calendar/calendar.service.ts:30]
       ↳ Builds a one-minute-point event where start and end are the same timestamp.
```

**110. `DailyCyclesService.buildSolarNadirEvent`** — depth ≥ 3 · orphan-root

```text
🚀 DailyCyclesService.buildSolarNadirEvent(date: Moment): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles.service.ts:199]
   ↳ Creates a formatted calendar event for solar nadir (solar midnight).
  └─> DailyCyclesBuilderService.buildSolarNadirEvent(date: Moment): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles-builder.service.ts:151]
     ↳ Creates the solar nadir event: solar midnight, the Sun's lowest point below the horizon.
    └─> CalendarService.buildInstantEvent(args: BuildInstantEventArguments): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/calendar/calendar.service.ts:30]
       ↳ Builds a one-minute-point event where start and end are the same timestamp.
```

**111. `DailyCyclesService.buildSolarZenithEvent`** — depth ≥ 3 · orphan-root

```text
🚀 DailyCyclesService.buildSolarZenithEvent(date: Moment): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles.service.ts:206]
   ↳ Creates a formatted calendar event for solar zenith (solar noon).
  └─> DailyCyclesBuilderService.buildSolarZenithEvent(date: Moment): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles-builder.service.ts:169]
     ↳ Creates the solar zenith event: solar noon, the Sun's highest point in the sky.
    └─> CalendarService.buildInstantEvent(args: BuildInstantEventArguments): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/calendar/calendar.service.ts:30]
       ↳ Builds a one-minute-point event where start and end are the same timestamp.
```

**112. `DailyCyclesService.buildSunriseEvent`** — depth ≥ 3 · orphan-root

```text
🚀 DailyCyclesService.buildSunriseEvent(date: Moment): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles.service.ts:213]
   ↳ Creates a formatted calendar event for sunrise.
  └─> DailyCyclesBuilderService.buildSunriseEvent(date: Moment): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles-builder.service.ts:187]
     ↳ Creates the sunrise event, when the Sun's center crosses the geometric horizon upward (no refraction).
    └─> CalendarService.buildInstantEvent(args: BuildInstantEventArguments): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/calendar/calendar.service.ts:30]
       ↳ Builds a one-minute-point event where start and end are the same timestamp.
```

**113. `DailyCyclesService.buildSunsetEvent`** — depth ≥ 3 · orphan-root

```text
🚀 DailyCyclesService.buildSunsetEvent(date: Moment): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles.service.ts:220]
   ↳ Creates a formatted calendar event for sunset.
  └─> DailyCyclesBuilderService.buildSunsetEvent(date: Moment): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles-builder.service.ts:205]
     ↳ Creates the sunset event, when the Sun's center crosses the geometric horizon downward (no refraction).
    └─> CalendarService.buildInstantEvent(args: BuildInstantEventArguments): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/calendar/calendar.service.ts:30]
       ↳ Builds a one-minute-point event where start and end are the same timestamp.
```

**114. `EclipsesService.buildLunarEclipseEvent`** — depth 3 · orphan-root

```text
🚀 EclipsesService.buildLunarEclipseEvent(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/eclipses.service.ts:48]
   ↳ Creates a lunar eclipse calendar event.
  └─> EclipseEventService.buildLunarEclipseEvent(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/eclipse-event/eclipse-event.service.ts:148]
     ↳ Creates a lunar eclipse calendar event.
    └─> EclipseEventService.buildEclipseEvent(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/eclipse-event/eclipse-event.service.ts:56]
       ↳ Builds one eclipse contact event, titled with its type, body and phase, for example "🌐🌙🐉▶️ Total Lunar Eclipse…
```

**115. `EclipsesService.buildSolarEclipseEvent`** — depth 3 · orphan-root

```text
🚀 EclipsesService.buildSolarEclipseEvent(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/eclipses.service.ts:60]
   ↳ Creates a solar eclipse calendar event.
  └─> EclipseEventService.buildSolarEclipseEvent(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/eclipse-event/eclipse-event.service.ts:160]
     ↳ Creates a solar eclipse calendar event.
    └─> EclipseEventService.buildEclipseEvent(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/eclipse-event/eclipse-event.service.ts:56]
       ↳ Builds one eclipse contact event, titled with its type, body and phase, for example "🌐🌙🐉▶️ Total Lunar Eclipse…
```

**116. `TwilightsService.buildAstronomicalDawnEvent`** — depth 3 · orphan-root

```text
🚀 TwilightsService.buildAstronomicalDawnEvent(date: Moment): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/twilights.service.ts:61]
   ↳ Creates an astronomical dawn calendar event. Marks when the sky begins to lighten (Sun at -18° elevation).
  └─> TwilightsBuilderService.buildAstronomicalDawnEvent(date: Moment): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/modules/twilights-builder/twilights-builder.service.ts:58]
     ↳ Builds the instant when Sun crosses -18 degrees upward.
    └─> TwilightsBuilderService.buildTransitionEvent(date: Moment, description: string, emoji: string): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/modules/twilights-builder/twilights-builder.service.ts:32]
       ↳ Creates a timestamped twilight transition event and logs the detected boundary.
```

**117. `TwilightsService.buildAstronomicalDuskEvent`** — depth 3 · orphan-root

```text
🚀 TwilightsService.buildAstronomicalDuskEvent(date: Moment): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/twilights.service.ts:71]
   ↳ Creates an astronomical dusk calendar event.
  └─> TwilightsBuilderService.buildAstronomicalDuskEvent(date: Moment): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/modules/twilights-builder/twilights-builder.service.ts:65]
     ↳ Builds the instant when Sun crosses -18 degrees downward.
    └─> TwilightsBuilderService.buildTransitionEvent(date: Moment, description: string, emoji: string): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/modules/twilights-builder/twilights-builder.service.ts:32]
       ↳ Creates a timestamped twilight transition event and logs the detected boundary.
```

**118. `TwilightsService.buildCivilDawnEvent`** — depth 3 · orphan-root

```text
🚀 TwilightsService.buildCivilDawnEvent(date: Moment): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/twilights.service.ts:81]
   ↳ Creates a civil dawn calendar event.
  └─> TwilightsBuilderService.buildCivilDawnEvent(date: Moment): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/modules/twilights-builder/twilights-builder.service.ts:72]
     ↳ Builds the instant when Sun crosses -6 degrees upward.
    └─> TwilightsBuilderService.buildTransitionEvent(date: Moment, description: string, emoji: string): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/modules/twilights-builder/twilights-builder.service.ts:32]
       ↳ Creates a timestamped twilight transition event and logs the detected boundary.
```

**119. `TwilightsService.buildCivilDuskEvent`** — depth 3 · orphan-root

```text
🚀 TwilightsService.buildCivilDuskEvent(date: Moment): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/twilights.service.ts:91]
   ↳ Creates a civil dusk calendar event.
  └─> TwilightsBuilderService.buildCivilDuskEvent(date: Moment): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/modules/twilights-builder/twilights-builder.service.ts:79]
     ↳ Builds the instant when Sun crosses -6 degrees downward.
    └─> TwilightsBuilderService.buildTransitionEvent(date: Moment, description: string, emoji: string): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/modules/twilights-builder/twilights-builder.service.ts:32]
       ↳ Creates a timestamped twilight transition event and logs the detected boundary.
```

**120. `TwilightsService.buildNauticalDawnEvent`** — depth 3 · orphan-root

```text
🚀 TwilightsService.buildNauticalDawnEvent(date: Moment): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/twilights.service.ts:101]
   ↳ Creates a nautical dawn calendar event. Marks when the horizon becomes visible at sea (Sun at −12° elevation).
  └─> TwilightsBuilderService.buildNauticalDawnEvent(date: Moment): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/modules/twilights-builder/twilights-builder.service.ts:86]
     ↳ Builds the instant when Sun crosses -12 degrees upward.
    └─> TwilightsBuilderService.buildTransitionEvent(date: Moment, description: string, emoji: string): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/modules/twilights-builder/twilights-builder.service.ts:32]
       ↳ Creates a timestamped twilight transition event and logs the detected boundary.
```

**121. `TwilightsService.buildNauticalDuskEvent`** — depth 3 · orphan-root

```text
🚀 TwilightsService.buildNauticalDuskEvent(date: Moment): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/twilights.service.ts:111]
   ↳ Creates a nautical dusk calendar event. Marks when the sea horizon becomes indistinguishable (Sun at −12° elevation).
  └─> TwilightsBuilderService.buildNauticalDuskEvent(date: Moment): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/modules/twilights-builder/twilights-builder.service.ts:93]
     ↳ Builds the instant when Sun crosses -12 degrees downward.
    └─> TwilightsBuilderService.buildTransitionEvent(date: Moment, description: string, emoji: string): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/modules/twilights-builder/twilights-builder.service.ts:32]
       ↳ Creates a timestamped twilight transition event and logs the detected boundary.
```

**122. `CompoundShapesService.checkPatternExists`** — depth 3 · orphan-root

```text
🚀 CompoundShapesService.checkPatternExists(edges: AspectBodies[]): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/compound-shapes/compound-shapes.service.ts:168]
  └─> CompoundShapesService.holdsUpTo(…): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/compound-shapes/compound-shapes.service.ts:77]
     ↳ Whether every edge among the placed positions is in the adjacency.
    └─> CompoundShapesService.every(…)([from, to, aspect]: ShapeEdge): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/compound-shapes/compound-shapes.service.ts:82]
```

**123. `main`** — depth 2 · module-bootstrap

```text
🚀 main(): Promise<void> [projects/caelundas/caelundas-cli/src/caelundas-cli.main.ts:8]
   ↳ Bootstraps the NestJS CLI application via `nest-commander`, wiring up pino logging before the module initializes.
  └─> createCommandFactoryOptions(…): Readonly<CommandFactoryRunOptions> [projects/caelundas/caelundas-cli/src/caelundas-cli.constants.ts:14]
     ↳ Builds the options for `CommandFactory.run`, creating the logger when called.
```

**124. `main`** — depth 2 · module-bootstrap

```text
🚀 main(): Promise<void> [projects/caelundas/caelundas-cli/src/ephemeris-download-cli.main.ts:8]
   ↳ Bootstraps the ephemeris download application.
  └─> createCommandFactoryOptions(…): Readonly<CommandFactoryRunOptions> [projects/caelundas/caelundas-cli/src/caelundas-cli.constants.ts:14]
     ↳ Builds the options for `CommandFactory.run`, creating the logger when called.
```

**125. `flatMap(…)`** — depth 2 · orphan-root

```text
🚀 flatMap(…)(…): { kind: "aphelion" | "empty focus" | "north node" | "perihelion" | "south node"; name: "mercury aphelion" | "mercury empty focus" | "mercury north node" | "mercury perihelion" | ... 35 more ... | "pluto south node"; planet: "mercury" | ... 6 more ... | "pluto"; symbol: string; }[] [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-constants/symbol-ephemeris.constants.ts:153]
  └─> map(…)(…): { kind: "aphelion" | "empty focus" | "north node" | "perihelion" | "south node"; name: "mercury aphelion" | "mercury empty focus" | "mercury north node" | "mercury perihelion" | ... 35 more ... | "pluto south node"; planet: "mercury" | ... 6 more ... | "pluto"; symbol: string; } [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-constants/symbol-ephemeris.constants.ts:154]
```

**126. `EphemerisConstantsService.map(…)`** — depth 2 · orphan-root

```text
🚀 EphemerisConstantsService.map(…)(…): [string, "mercury" | "venus" | "mars" | "jupiter" | "saturn" | "uranus" | "neptune" | "pluto" | "mercury aphelion" | "mercury empty focus" | "mercury north node" | "mercury perihelion" | ... 78 more ... | "vesta"] [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-constants/ephemeris-constants.service.ts:43]
  └─> EphemerisConstantsService.bodyDisplayName(body: string): string [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-constants/ephemeris-constants.service.ts:85]
     ↳ Names a body as every summary, description and tag does, via lodash start case.
```

**127. `EphemerisService.constructor`** — depth 2 · orphan-root

```text
🚀 EphemerisService.constructor(…): EphemerisService [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:41]
  └─> initializeSwissEphemeris(directory: string): void [projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.constants.ts:232]
     ↳ Points the Swiss Ephemeris at its data files at startup.
```

**128. `MajorAspectProgressiveService.isAspect`** — depth 2 · orphan-root

```text
🚀 MajorAspectProgressiveService.isAspect(value: string): value is MajorAspect [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/major-aspects/modules/major-aspect-progressive/major-aspect-progressive.service.ts:60]
  └─> AspectsUtilitiesService.isMajorAspectName(majorAspect: string): majorAspect is MajorAspect [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/aspects-utilities.service.ts:392]
     ↳ Narrows an arbitrary string to the `MajorAspect` union at runtime.
```

**129. `MajorAspectProgressiveService.isBody`** — depth 2 · orphan-root

```text
🚀 MajorAspectProgressiveService.isBody(value: string): value is Body [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/major-aspects/modules/major-aspect-progressive/major-aspect-progressive.service.ts:62]
  └─> EphemerisConstantsService.isBody(body: string): body is Body [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-constants/ephemeris-constants.service.ts:124]
     ↳ Narrows an arbitrary string to the `Body` union at runtime.
```

**130. `MajorAspectProgressiveService.isAspect`** — depth 2 · orphan-root

```text
🚀 MajorAspectProgressiveService.isAspect(value: string): value is MajorAspect [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/major-aspects/modules/major-aspect-progressive/major-aspect-progressive.service.ts:83]
  └─> AspectsUtilitiesService.isMajorAspectName(majorAspect: string): majorAspect is MajorAspect [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/aspects-utilities.service.ts:392]
     ↳ Narrows an arbitrary string to the `MajorAspect` union at runtime.
```

**131. `MajorAspectProgressiveService.isBody`** — depth 2 · orphan-root

```text
🚀 MajorAspectProgressiveService.isBody(value: string): value is Body [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/major-aspects/modules/major-aspect-progressive/major-aspect-progressive.service.ts:85]
  └─> EphemerisConstantsService.isBody(body: string): body is Body [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-constants/ephemeris-constants.service.ts:124]
     ↳ Narrows an arbitrary string to the `Body` union at runtime.
```

**132. `MajorAspectsService.constructor`** — depth 2 · orphan-root

```text
🚀 MajorAspectsService.constructor(…): MajorAspectsService [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/major-aspects/major-aspects.service.ts:40]
  └─> AspectsUtilitiesService.getIsAspect(aspectsToDetect: Aspect[]): (args: LongitudesWindow) => AspectPhase | null [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/aspects-utilities.service.ts:338]
     ↳ Returns a phase detector for the aspects, reading three minutes; conjunctions and oppositions are perfective on a…
```

**133. `eventType`** — depth 2 · orphan-root

```text
🚀 eventType(values: Readonly<Record<string, string>>): Record<string, readonly TagPath[]> [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/tag-paths/modules/tag-map/tag-map.utilities.ts:6]
   ↳ The kind an event is, under the raw tag naming that kind.
  └─> map(…)([rawTag, value]: [string, string]): [string, [string, string][]] [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/tag-paths/modules/tag-map/tag-map.utilities.ts:10]
```

**134. `named`** — depth 2 · orphan-root

```text
🚀 named(field: string, names: readonly string[]): Record<string, readonly TagPath[]> [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/tag-paths/modules/tag-map/tag-map.utilities.ts:18]
   ↳ Each value of a field under the raw tag of the same name.
  └─> map(…)(name: string): [string, [string, string][]] [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/tag-paths/modules/tag-map/tag-map.utilities.ts:22]
```

**135. `none`** — depth 2 · orphan-root

```text
🚀 none(names: readonly string[]): Record<string, readonly TagPath[]> [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/tag-paths/modules/tag-map/tag-map.utilities.ts:26]
   ↳ Raw tags that classify nothing on their own.
  └─> map(…)(name: string): [string, never[]] [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/tag-paths/modules/tag-map/tag-map.utilities.ts:29]
```

**136. `renamed`** — depth 2 · orphan-root

```text
🚀 renamed(…): Record<string, readonly TagPath[]> [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/tag-paths/modules/tag-map/tag-map.utilities.ts:33]
   ↳ Each raw tag under the value of a field that `values` renames it to.
  └─> map(…)([rawTag, value]: [string, string]): [string, [string, string][]] [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/tag-paths/modules/tag-map/tag-map.utilities.ts:38]
```

**137. `rows`** — depth 2 · orphan-root

```text
🚀 rows(…): TagDefinition[] [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/tags/modules/tag-metadata/tag-metadata.utilities.ts:50]
   ↳ Values written out, one `[name, icon, note]` each.
  └─> map(…)(…): { section?: string; icon: string; name: string; note: string; } [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/tags/modules/tag-metadata/tag-metadata.utilities.ts:54]
```

**138. `AspectEdgesService.leapMinutes`** — depth 2 · orphan-root

```text
🚀 AspectEdgesService.leapMinutes(_minute: Moment, margin: number): number [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspect-edges/aspect-edges.service.ts:207]
  └─> BoundarySearchService.getLeapMinutes(distanceDegrees: number, speedDegreesPerDay: number): number [projects/caelundas/caelundas-cli/src/modules/boundary-search/boundary-search.service.ts:207]
     ↳ Minutes a body moving at most `speedDegreesPerDay` surely stays inside a boundary `distanceDegrees` away, with a safety…
```

**139. `AspectEdgesService.leapMinutes`** — depth 2 · orphan-root

```text
🚀 AspectEdgesService.leapMinutes(_minute: Moment, margin: number): number [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspect-edges/aspect-edges.service.ts:246]
  └─> BoundarySearchService.getLeapMinutes(distanceDegrees: number, speedDegreesPerDay: number): number [projects/caelundas/caelundas-cli/src/modules/boundary-search/boundary-search.service.ts:207]
     ↳ Minutes a body moving at most `speedDegreesPerDay` surely stays inside a boundary `distanceDegrees` away, with a safety…
```

**140. `DeclinationAspectsService.isBody`** — depth 2 · orphan-root

```text
🚀 DeclinationAspectsService.isBody(value: string): value is Body [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/declination-aspects/declination-aspects.service.ts:176]
  └─> EphemerisConstantsService.isBody(body: string): body is Body [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-constants/ephemeris-constants.service.ts:124]
     ↳ Narrows an arbitrary string to the `Body` union at runtime.
```

**141. `flatMap(…)`** — depth 2 · orphan-root

```text
🚀 flatMap(…)(…): { decan: "1" | "2" | "3"; sign: "aquarius" | "aries" | "cancer" | "capricorn" | "gemini" | "leo" | "libra" | "pisces" | "sagittarius" | "scorpio" | "taurus" | "virgo"; }[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/ingresses.constants.ts:52]
  └─> map(…)(…): { decan: "1" | "2" | "3"; sign: "aquarius" | "aries" | "cancer" | "capricorn" | "gemini" | "leo" | "libra" | "pisces" | "sagittarius" | "scorpio" | "taurus" | "virgo"; } [projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/ingresses.constants.ts:53]
```

**142. `flatMap(…)`** — depth 2 · orphan-root

```text
🚀 flatMap(…)(…): { half: "1" | "2"; sign: "aquarius" | "aries" | "cancer" | "capricorn" | "gemini" | "leo" | "libra" | "pisces" | "sagittarius" | "scorpio" | "taurus" | "virgo"; }[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/ingresses.constants.ts:57]
  └─> map(…)(…): { half: "1" | "2"; sign: "aquarius" | "aries" | "cancer" | "capricorn" | "gemini" | "leo" | "libra" | "pisces" | "sagittarius" | "scorpio" | "taurus" | "virgo"; } [projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/ingresses.constants.ts:58]
```

**143. `SignTransitsService.leapMinutes`** — depth 2 · orphan-root

```text
🚀 SignTransitsService.leapMinutes(_minute: Moment, longitude: number): number [projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/modules/sign-transits/sign-transits.service.ts:63]
  └─> BoundarySearchService.getLeapMinutes(distanceDegrees: number, speedDegreesPerDay: number): number [projects/caelundas/caelundas-cli/src/modules/boundary-search/boundary-search.service.ts:207]
     ↳ Minutes a body moving at most `speedDegreesPerDay` surely stays inside a boundary `distanceDegrees` away, with a safety…
```

**144. `IngressesService.getSign`** — depth 2 · orphan-root

```text
🚀 IngressesService.getSign(longitude: number): Sign [projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/ingresses.service.ts:78]
   ↳ Determines which zodiac sign corresponds to an ecliptic longitude.
  └─> IngressesService.find(…)(…): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/ingresses.service.ts:79]
```

**145. `TwilightsComposerService.builder`** — depth 2 · orphan-root

```text
🚀 TwilightsComposerService.builder(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/modules/twilights-composer/twilights-composer.service.ts:39]
  └─> TwilightsBuilderService.getAstronomicalTwilightMorningDurationEvent(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/modules/twilights-builder/twilights-builder.service.ts:119]
     ↳ Builds morning astronomical-twilight interval from transition boundaries.
```

**146. `TwilightsComposerService.builder`** — depth 2 · orphan-root

```text
🚀 TwilightsComposerService.builder(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/modules/twilights-composer/twilights-composer.service.ts:49]
  └─> TwilightsBuilderService.getNauticalTwilightMorningDurationEvent(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/modules/twilights-builder/twilights-builder.service.ts:170]
     ↳ Builds morning nautical-twilight interval from transition boundaries.
```

**147. `TwilightsComposerService.builder`** — depth 2 · orphan-root

```text
🚀 TwilightsComposerService.builder(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/modules/twilights-composer/twilights-composer.service.ts:79]
  └─> TwilightsBuilderService.getDaylightDurationEvent(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/modules/twilights-builder/twilights-builder.service.ts:138]
     ↳ Builds daylight interval between civil dawn and civil dusk boundaries.
```

**148. `TwilightsComposerService.builder`** — depth 2 · orphan-root

```text
🚀 TwilightsComposerService.builder(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/modules/twilights-composer/twilights-composer.service.ts:89]
  └─> TwilightsBuilderService.getNauticalTwilightEveningDurationEvent(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/modules/twilights-builder/twilights-builder.service.ts:154]
     ↳ Builds evening nautical-twilight interval from transition boundaries.
```

**149. `TwilightsComposerService.builder`** — depth 2 · orphan-root

```text
🚀 TwilightsComposerService.builder(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/modules/twilights-composer/twilights-composer.service.ts:99]
  └─> TwilightsBuilderService.getAstronomicalTwilightEveningDurationEvent(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/modules/twilights-builder/twilights-builder.service.ts:100]
     ↳ Builds evening astronomical-twilight interval from transition boundaries.
```

**150. `TwilightsService.builder`** — depth 2 · orphan-root

```text
🚀 TwilightsService.builder(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/twilights.service.ts:171]
  └─> TwilightsBuilderService.getNightDurationEvent(…): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/modules/twilights-builder/twilights-builder.service.ts:186]
     ↳ Builds night interval spanning from astronomical dusk to next astronomical dawn.
```

**151. `MinorAspectsProgressiveService.isAspect`** — depth 2 · orphan-root

```text
🚀 MinorAspectsProgressiveService.isAspect(value: string): value is MinorAspect [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/minor-aspects/modules/minor-aspects-progressive/minor-aspects-progressive.service.ts:63]
  └─> AspectsUtilitiesService.isMinorAspectName(minorAspect: string): minorAspect is MinorAspect [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/aspects-utilities.service.ts:399]
     ↳ Narrows an arbitrary string to the `MinorAspect` union at runtime.
```

**152. `MinorAspectsProgressiveService.isBody`** — depth 2 · orphan-root

```text
🚀 MinorAspectsProgressiveService.isBody(value: string): value is Body [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/minor-aspects/modules/minor-aspects-progressive/minor-aspects-progressive.service.ts:65]
  └─> EphemerisConstantsService.isBody(body: string): body is Body [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-constants/ephemeris-constants.service.ts:124]
     ↳ Narrows an arbitrary string to the `Body` union at runtime.
```

**153. `MinorAspectsProgressiveService.isAspect`** — depth 2 · orphan-root

```text
🚀 MinorAspectsProgressiveService.isAspect(value: string): value is MinorAspect [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/minor-aspects/modules/minor-aspects-progressive/minor-aspects-progressive.service.ts:112]
  └─> AspectsUtilitiesService.isMinorAspectName(minorAspect: string): minorAspect is MinorAspect [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/aspects-utilities.service.ts:399]
     ↳ Narrows an arbitrary string to the `MinorAspect` union at runtime.
```

**154. `MinorAspectsProgressiveService.isBody`** — depth 2 · orphan-root

```text
🚀 MinorAspectsProgressiveService.isBody(value: string): value is Body [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/minor-aspects/modules/minor-aspects-progressive/minor-aspects-progressive.service.ts:114]
  └─> EphemerisConstantsService.isBody(body: string): body is Body [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-constants/ephemeris-constants.service.ts:124]
     ↳ Narrows an arbitrary string to the `Body` union at runtime.
```

**155. `MinorAspectsService.constructor`** — depth 2 · orphan-root

```text
🚀 MinorAspectsService.constructor(…): MinorAspectsService [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/minor-aspects/minor-aspects.service.ts:41]
  └─> AspectsUtilitiesService.getIsAspect(aspectsToDetect: Aspect[]): (args: LongitudesWindow) => AspectPhase | null [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/aspects-utilities.service.ts:338]
     ↳ Returns a phase detector for the aspects, reading three minutes; conjunctions and oppositions are perfective on a…
```

**156. `MinorAspectsComposerService.assembleMinorAspectEvent`** — depth 2 · orphan-root

```text
🚀 MinorAspectsComposerService.assembleMinorAspectEvent(args: AssembleMinorAspectEventArguments): DetectedCalendarEvent [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/minor-aspects/modules/minor-aspects-composer/minor-aspects-composer.service.ts:56]
   ↳ Assembles minor aspect event.
  └─> EphemerisConstantsService.bodyDisplayName(body: string): string [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-constants/ephemeris-constants.service.ts:85]
     ↳ Names a body as every summary, description and tag does, via lodash start case.
```

**157. `SpecialtyAspectsProgressiveService.isAspect`** — depth 2 · orphan-root

```text
🚀 SpecialtyAspectsProgressiveService.isAspect(value: string): value is SpecialtyAspect [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/specialty-aspects/modules/specialty-aspects-progressive/specialty-aspects-progressive.service.ts:74]
  └─> AspectsUtilitiesService.isSpecialtyAspectName(specialtyAspect: string): specialtyAspect is SpecialtyAspect [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/aspects-utilities.service.ts:406]
     ↳ Narrows an arbitrary string to the `SpecialtyAspect` union at runtime.
```

**158. `SpecialtyAspectsProgressiveService.isBody`** — depth 2 · orphan-root

```text
🚀 SpecialtyAspectsProgressiveService.isBody(value: string): value is Body [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/specialty-aspects/modules/specialty-aspects-progressive/specialty-aspects-progressive.service.ts:76]
  └─> EphemerisConstantsService.isBody(body: string): body is Body [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-constants/ephemeris-constants.service.ts:124]
     ↳ Narrows an arbitrary string to the `Body` union at runtime.
```

**159. `SpecialtyAspectsProgressiveService.isAspect`** — depth 2 · orphan-root

```text
🚀 SpecialtyAspectsProgressiveService.isAspect(value: string): value is SpecialtyAspect [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/specialty-aspects/modules/specialty-aspects-progressive/specialty-aspects-progressive.service.ts:101]
  └─> AspectsUtilitiesService.isSpecialtyAspectName(specialtyAspect: string): specialtyAspect is SpecialtyAspect [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/aspects-utilities.service.ts:406]
     ↳ Narrows an arbitrary string to the `SpecialtyAspect` union at runtime.
```

**160. `SpecialtyAspectsProgressiveService.isBody`** — depth 2 · orphan-root

```text
🚀 SpecialtyAspectsProgressiveService.isBody(value: string): value is Body [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/specialty-aspects/modules/specialty-aspects-progressive/specialty-aspects-progressive.service.ts:103]
  └─> EphemerisConstantsService.isBody(body: string): body is Body [projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-constants/ephemeris-constants.service.ts:124]
     ↳ Narrows an arbitrary string to the `Body` union at runtime.
```

**161. `SpecialtyAspectsService.constructor`** — depth 2 · orphan-root

```text
🚀 SpecialtyAspectsService.constructor(…): SpecialtyAspectsService [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/specialty-aspects/specialty-aspects.service.ts:42]
  └─> AspectsUtilitiesService.getIsAspect(aspectsToDetect: Aspect[]): (args: LongitudesWindow) => AspectPhase | null [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/aspects-utilities.service.ts:338]
     ↳ Returns a phase detector for the aspects, reading three minutes; conjunctions and oppositions are perfective on a…
```

**162. `QuadrupleAspectsService.getOtherBody`** — depth 2 · orphan-root

```text
🚀 QuadrupleAspectsService.getOtherBody(edge: AspectBodies, body: Body): Body | null [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quadruple-aspects/quadruple-aspects.service.ts:98]
   ↳ Returns the other body in an aspect edge relative to the given body.
  └─> QuadrupleAspectsBaseService.getOtherBody(edge: AspectBodies, body: Body): Body | null [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quadruple-aspects/modules/quadruple-aspects-base/quadruple-aspects-base.service.ts:293]
     ↳ Returns the other body in an aspect edge relative to the given body.
```

**163. `TripleAspectsService.findBodiesWithAspectTo`** — depth 2 · orphan-root

```text
🚀 TripleAspectsService.findBodiesWithAspectTo(body: Body, aspectType: Aspect, edges: AspectBodies[]): Body[] [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/triple-aspects/triple-aspects.service.ts:38]
   ↳ Backward-compatible static utility retained for existing unit tests.
  └─> TripleAspectsService.map(…)(…): "jupiter" | "mars" | "mercury" | "moon" | "neptune" | "pluto" | "saturn" | "sun" | "uranus" | "venus" | "astraea" | "ceres" | "chiron" | "eris" | "gonggong" | "haumea" | "hebe" | ... 73 more ... | "supergalactic center" [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/triple-aspects/triple-aspects.service.ts:49]
```

**164. `TripleAspectsService.haveAspect`** — depth 2 · orphan-root

```text
🚀 TripleAspectsService.haveAspect(…): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/triple-aspects/triple-aspects.service.ts:57]
   ↳ Backward-compatible static utility retained for existing unit tests.
  └─> TripleAspectsService.some(…)(edge: AspectBodies): boolean [projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/triple-aspects/triple-aspects.service.ts:65]
```

**165. `DeclinationAspectsEdgesService.leapMinutes`** — depth 2 · orphan-root

```text
🚀 DeclinationAspectsEdgesService.leapMinutes(_minute: Moment, margin: number): number [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/declination-aspects-edges/declination-aspects-edges.service.ts:91]
  └─> BoundarySearchService.getLeapMinutes(distanceDegrees: number, speedDegreesPerDay: number): number [projects/caelundas/caelundas-cli/src/modules/boundary-search/boundary-search.service.ts:207]
     ↳ Minutes a body moving at most `speedDegreesPerDay` surely stays inside a boundary `distanceDegrees` away, with a safety…
```

**166. `PhasesEdgesService.isBoundary`** — depth 2 · orphan-root

```text
🚀 PhasesEdgesService.isBoundary(event: DetectedCalendarEvent): boolean [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/phases-edges/phases-edges.service.ts:257]
  └─> PhasesEdgesService.some(…)(tag: string): boolean [projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/phases-edges/phases-edges.service.ts:258]
```

</details>

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `EphemerisService.getBodyCoordinateEphemeris` | 8 | `EphemerisConstantsService.isCalculatedPoint`, `EphemerisService.getConstantsService`, `EphemerisCoordinateService.computeCalculatedPointBodyMinutes`, `EphemerisService.getCoordinateService`, `EphemerisTimeService.generateMinutes`, `EphemerisService.getTimeService`, `EphemerisTimeService.dateToJulianDays`, `EphemerisCoordinateService.computeBodyCoordinate` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:83` |
| `CompositeAspectsService.detect` | 8 | `CompositeAspectsService.keepCompoundAspects`, `CompositeAspectsService.isUnchanged`, `QuadrupleAspectsService.detect`, `QuintupleAspectsService.detect`, `SextupleAspectsService.detect`, `StelliumService.detect`, `TripleAspectsService.detect`, `CompositeAspectsService.compoundEventKey` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/composite-aspects.service.ts:77` |
| `EclipseTopocentricService.getTopocentricEvents` | 8 | `EclipseTopocentricService.isInProgressGeocentrically(…)`, `EclipseTopocentricService.isInProgressGeocentrically`, `EclipseTopocentricService.isInProgressGeocentrically(…)`, `EclipseGeometryService.getAllTopocentricSamples`, `EclipseTopocentricService.getSolarTopocentricPhases`, `EclipseTopocentricService.continueSolarOccurrence`, `EclipseTopocentricService.getLunarTopocentricPhases`, `EclipseTopocentricService.buildTopocentricEvents` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/eclipse-topocentric/eclipse-topocentric.service.ts:370` |

<details>
<summary>954 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `AnnualSolarCycleEventsService.getAutumnEvents` | 8 | `AnnualSolarCycleEventsService.isAutumnalEquinox`, `AnnualSolarCycleEventsService.buildAutumnalEquinoxEvent`, `AnnualSolarCycleEventsService.isNinthHexadecan`, `AnnualSolarCycleEventsService.buildNinthHexadecanEvent`, `AnnualSolarCycleEventsService.isSamhain`, `AnnualSolarCycleEventsService.buildSamhainEvent`, `AnnualSolarCycleEventsService.isEleventhHexadecan`, `AnnualSolarCycleEventsService.buildEleventhHexadecanEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/annual-solar-cycle/annual-solar-cycle-events.service.ts:60` |
| `AnnualSolarCycleEventsService.getSpringEvents` | 8 | `AnnualSolarCycleEventsService.isVernalEquinox`, `AnnualSolarCycleEventsService.buildVernalEquinoxEvent`, `AnnualSolarCycleEventsService.isFirstHexadecan`, `AnnualSolarCycleEventsService.buildFirstHexadecanEvent`, `AnnualSolarCycleEventsService.isBeltane`, `AnnualSolarCycleEventsService.buildBeltaneEvent`, `AnnualSolarCycleEventsService.isThirdHexadecan`, `AnnualSolarCycleEventsService.buildThirdHexadecanEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/annual-solar-cycle/annual-solar-cycle-events.service.ts:81` |
| `AnnualSolarCycleEventsService.getSummerEvents` | 8 | `AnnualSolarCycleEventsService.isSummerSolstice`, `AnnualSolarCycleEventsService.buildSummerSolsticeEvent`, `AnnualSolarCycleEventsService.isFifthHexadecan`, `AnnualSolarCycleEventsService.buildFifthHexadecanEvent`, `AnnualSolarCycleEventsService.isLammas`, `AnnualSolarCycleEventsService.buildLammasEvent`, `AnnualSolarCycleEventsService.isSeventhHexadecan`, `AnnualSolarCycleEventsService.buildSeventhHexadecanEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/annual-solar-cycle/annual-solar-cycle-events.service.ts:102` |
| `AnnualSolarCycleEventsService.getWinterEvents` | 8 | `AnnualSolarCycleEventsService.isWinterSolstice`, `AnnualSolarCycleEventsService.buildWinterSolsticeEvent`, `AnnualSolarCycleEventsService.isThirteenthHexadecan`, `AnnualSolarCycleEventsService.buildThirteenthHexadecanEvent`, `AnnualSolarCycleEventsService.isImbolc`, `AnnualSolarCycleEventsService.buildImbolcEvent`, `AnnualSolarCycleEventsService.isFifteenthHexadecan`, `AnnualSolarCycleEventsService.buildFifteenthHexadecanEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/annual-solar-cycle/annual-solar-cycle-events.service.ts:123` |
| `ProgressiveService.getEventsWithEdges` | 8 | `AnnualSolarCycleEdgesService.findEdgeEvents`, `DailyCyclesEdgesService.findEdgeEvents`, `DeclinationAspectsEdgesService.findEdgeEvents`, `EclipsesEdgesService.findEdgeEvents`, `MonthlyLunarCycleEdgesService.findEdgeEvents`, `PhasesEdgesService.findEdgeEvents`, `TwilightsEdgesService.findEdgeEvents`, `BoundarySearchService.withEdgeEvents` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/progressive.service.ts:89` |
| `DetectEventsCommand.run` | 8 | `EphemerisService.verifyFiles`, `InputService.parse`, `DetectEventsCommand.storeByDay`, `ProgressiveService.detect`, `DetectEventsCommand.storeInChunks`, `DetectEventsCommand.storeBoundaries`, `CalendarEventsService.seedKnownTags`, `CalendarEventsService.refreshTagTrees` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/detect-events.command.ts:106` |
| `AnnualSolarCycleService.detectProgressive` | 7 | `AnnualSolarCycleService.filter(…)`, `AnnualSolarCycleService.filter(…)`, `AnnualSolarCycleService.filter(…)`, `AnnualSolarCycleService.getAdvancingProgressiveEvents`, `AnnualSolarCycleService.getRetreatingProgressiveEvents`, `AnnualSolarCycleService.sortBy(…)`, `AnnualSolarCycleService.flatMap(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/annual-solar-cycle/annual-solar-cycle.service.ts:220` |
| `MartianPhaseService.detectMartianPhases` | 7 | `PhaseCalculationService.isMorningRise`, `PhaseCalculationService.isMorningSet`, `PhaseCalculationService.isEveningRise`, `PhaseCalculationService.isEveningSet`, `PhaseCalculationService.isOpposition`, `PhaseCalculationService.isWestwardConjunction`, `MartianPhaseService.buildMartianPhaseEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/phases/modules/martian-phase/martian-phase.service.ts:48` |
| `RetrogradesService.flatMap(…)` | 7 | `EphemerisConstantsService.bodyDisplayName`, `RetrogradesService.getEdgeStations`, `RetrogradesService.filter(…)`, `RetrogradesService.filter(…)`, `RetrogradesService.map(…)`, `ProgressiveUtilitiesService.pairProgressiveEvents`, `RetrogradesService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/retrogrades/retrogrades.service.ts:481` |
| `PerfectiveService.ephemerisNeedsFor` | 7 | `PerfectiveService.map(…)`, `PerfectiveService.filter(…)`, `PerfectiveService.filter(…)`, `PerfectiveService.filter(…)`, `PerfectiveService.filter(…)`, `PerfectiveService.some(…)`, `PerfectiveService.filter(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/perfective.service.ts:261` |
| `SkyfieldRowsService.buildSkyfieldRows` | 7 | `SkyfieldRowsService.parseStarCatalog`, `SkyfieldRowsService.traceConstellationEdges`, `SkyfieldRowsService.indexStars`, `SkyfieldRowsService.parseConstellations`, `SkyfieldRowsService.parseConstellationBoundaries`, `SkyfieldRowsService.map(…)`, `SkyfieldRowsService.filter(…)` | `projects/caelundas/caelundas-cli/src/modules/skyfield/modules/skyfield-rows/skyfield-rows.service.ts:204` |
| `TagMapService.constructor` | 6 | `TagMapService.buildSharedTagMap`, `TagMapService.buildPlanetaryCycleTagMaps`, `TagMapService.buildSolarYearTagMap`, `TagMapService.buildCompoundAspectTagMap`, `TagMapService.buildLunarPhaseTagMap`, `TagMapService.buildSimpleAspectTagMap` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/tag-paths/modules/tag-map/tag-map.service.ts:60` |
| `TagMapService.buildCompoundAspectTagMap` | 6 | `TagMapService.map(…)`, `TagMapService.flatMap(…)`, `TagMapService.aspectStages`, `TagMapService.map(…)`, `TagMapService.map(…)`, `TagMapService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/tag-paths/modules/tag-map/tag-map.service.ts:123` |
| `TagMapService.buildSolarYearTagMap` | 6 | `TagMapService.map(…)`, `TagMapService.map(…)`, `TagMapService.map(…)`, `TagMapService.map(…)`, `TagMapService.map(…)`, `TagMapService.mapValues(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/tag-paths/modules/tag-map/tag-map.service.ts:291` |
| `TagPathsService.dignityPaths` | 6 | `TagPathsService.find(…)`, `TagPathsService.map(…)`, `TagPathsService.find(…)`, `TagPathsService.map(…)`, `EphemerisConstantsService.isSign`, `TagPathsService.find(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/tag-paths/tag-paths.service.ts:35` |
| `TagPathsService.classifyEvent` | 6 | `TagPathsService.mappedPaths`, `TagPathsService.sortBy(…)`, `TagPathsService.uniqBy(…)`, `TagPathsService.ingressPaths`, `TagPathsService.seasonSpanPaths`, `TagPathsService.timePaths` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/tag-paths/tag-paths.service.ts:146` |
| `CalendarEventsService.upsert` | 6 | `CalendarEventsService.openEdges`, `CalendarEventsService.tidyText`, `CalendarEventsService.calendarEventKey`, `TagPathsService.classifyEvent`, `CalendarEventsService.transaction(…)`, `CalendarEventsService.refreshTagTrees` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/calendar-events.service.ts:276` |
| `CalendarEventsService.transaction(…)` | 6 | `TagsService.resolve`, `CalendarEventsService.flatMap(…)`, `CalendarEventsService.writeRows`, `CalendarEventsService.map(…)`, `CalendarEventsService.replaceTagLinks`, `CalendarEventsService.toTagLinks` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/calendar-events.service.ts:303` |
| `EclipseClassificationService.getSolarEclipseType` | 6 | `EclipseClassificationService.isInProgress(…)`, `EclipseClassificationService.isInProgress`, `EclipseClassificationService.getClosestApproach(…)`, `EclipseClassificationService.getClosestApproach`, `EclipseClassificationService.getGamma`, `EclipseClassificationService.getUmbralRadius` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/eclipse-classification/eclipse-classification.service.ts:192` |
| `EclipseCalculationService.getGeocentricEvents` | 6 | `EclipseCalculationService.getSolarEclipsePhases`, `EclipseCalculationService.getLunarEclipsePhases`, `EclipseCalculationService.continueOccurrence`, `EclipseClassificationService.getSolarEclipseType`, `EclipseClassificationService.getLunarEclipseType`, `EclipseCalculationService.buildGeocentricEclipseEvents` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/eclipse-calculation/eclipse-calculation.service.ts:170` |
| `IngressesService.detectProgressive` | 6 | `IngressesComposerService.groupSignIngressEventsByBody`, `IngressesComposerService.filterSignIngressEvents`, `IngressesService.flatMap(…)`, `IngressesService.filter(…)`, `IngressesService.flatMap(…)`, `IngressStaysService.detect` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/ingresses.service.ts:178` |
| `MercurianPhaseService.detectMercurianEveningPhases` | 6 | `PhaseCalculationService.isEastwardConjunction`, `PhaseCalculationService.isEveningRise`, `PhaseCalculationService.isEasternElongation`, `PhaseCalculationService.isEasternBrightest`, `PhaseCalculationService.isEveningSet`, `MercurianPhaseService.buildMercurianPhaseEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/phases/modules/mercurian-phase/mercurian-phase.service.ts:60` |
| `MercurianPhaseService.detectMercurianMorningPhases` | 6 | `PhaseCalculationService.isWestwardConjunction`, `PhaseCalculationService.isMorningRise`, `PhaseCalculationService.isWesternBrightest`, `PhaseCalculationService.isWesternElongation`, `PhaseCalculationService.isMorningSet`, `MercurianPhaseService.buildMercurianPhaseEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/phases/modules/mercurian-phase/mercurian-phase.service.ts:94` |
| `VenusianPhaseService.detectVenusianEveningPhases` | 6 | `PhaseCalculationService.isEastwardConjunction`, `PhaseCalculationService.isEveningRise`, `PhaseCalculationService.isEasternElongation`, `PhaseCalculationService.isEasternBrightest`, `PhaseCalculationService.isEveningSet`, `VenusianPhaseService.buildVenusianPhaseEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/phases/modules/venusian-phase/venusian-phase.service.ts:60` |
| `VenusianPhaseService.detectVenusianMorningPhases` | 6 | `PhaseCalculationService.isWestwardConjunction`, `PhaseCalculationService.isMorningRise`, `PhaseCalculationService.isWesternBrightest`, `PhaseCalculationService.isWesternElongation`, `PhaseCalculationService.isMorningSet`, `VenusianPhaseService.buildVenusianPhaseEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/phases/modules/venusian-phase/venusian-phase.service.ts:92` |
| `RetrogradesService.getStationDirections` | 6 | `RetrogradesService.longitudeAt`, `RetrogradesService.beside`, `RetrogradesService.getNextLongitudes`, `RetrogradesService.getPreviousLongitudes`, `RetrogradesService.isRetrograde`, `RetrogradesService.isDirect` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/retrogrades/retrogrades.service.ts:236` |
| `OrbitalEventsService.detect` | 6 | `RetrogradesService.detect`, `IngressesService.detect`, `OrbitalEventsService.detectLunarCycle`, `AnnualSolarCycleService.detect`, `EphemerisService.getBodyEphemeris`, `OrbitalEventsService.detectPlanetaryPhases` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/orbital-events.service.ts:125` |
| `TwilightsDetectorService.buildDawnEvents` | 6 | `TwilightsDetectorService.isAstronomicalDawn`, `TwilightsBuilderService.buildAstronomicalDawnEvent`, `TwilightsDetectorService.isNauticalDawn`, `TwilightsBuilderService.buildNauticalDawnEvent`, `TwilightsDetectorService.isCivilDawn`, `TwilightsBuilderService.buildCivilDawnEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/modules/twilights-detector/twilights-detector.service.ts:36` |
| `TwilightsDetectorService.buildDuskEvents` | 6 | `TwilightsDetectorService.isCivilDusk`, `TwilightsBuilderService.buildCivilDuskEvent`, `TwilightsDetectorService.isNauticalDusk`, `TwilightsBuilderService.buildNauticalDuskEvent`, `TwilightsDetectorService.isAstronomicalDusk`, `TwilightsBuilderService.buildAstronomicalDuskEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/modules/twilights-detector/twilights-detector.service.ts:58` |
| `SextupleAspectsService.composeHexagrams` | 6 | `SextupleAspectsComposerService.groupAspectsByType`, `SextupleAspectsService.pruneHexagramCandidates`, `SextupleAspectsComposerService.collectTrineBodies`, `SextupleAspectsService.processHexagramCombinations`, `AspectGraphService.keepChangedCombinations`, `MathService.getCombinations` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/sextuple-aspects/sextuple-aspects.service.ts:38` |
| `EclipsesEdgesService.isUnderway` | 6 | `EphemerisService.computeAllEphemerides`, `EclipseCalculationService.getAllEclipseCoordinates`, `EphemerisService.getBodyEphemeris`, `EclipsesEdgesService.some(…)`, `EclipseGeometryService.getLunarContactGeometry`, `EclipseGeometryService.getSolarContactGeometry` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/eclipses-edges/eclipses-edges.service.ts:105` |
| `PhasesEdgesService.detectAt` | 6 | `EphemerisService.getCoordinateEphemerisByBody`, `EphemerisService.getBodyEphemeris`, `EphemerisService.getIlluminationEphemerisByBody`, `PhasesService.getMartianPhaseEvents`, `PhasesService.getMercurianPhaseEvents`, `PhasesService.getVenusianPhaseEvents` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/phases-edges/phases-edges.service.ts:62` |
| `PhasesEdgesService.findElongation` | 6 | `PhasesEdgesService.getVisibility`, `PhasesEdgesService.search`, `PhasesEdgesService.findPeak`, `PhasesEdgesService.find(…)`, `PhasesEdgesService.detectAt`, `BoundarySearchService.clip` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/phases-edges/phases-edges.service.ts:120` |
| `MetricExpressionsService.renderFlowchart` | 6 | `MetricExpressionsService.entriesOfMetric`, `MetricExpressionsService.plainText`, `MetricExpressionsService.map(…)`, `MetricExpressionsService.nodeLines`, `MetricExpressionsService.map(…)`, `MetricExpressionsService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/metric-expressions/metric-expressions.service.ts:228` |
| `EphemerisCoordinateService.computeCalculatedPointCoordinate` | 5 | `EphemerisCoordinateService.computeLunarPerigeeCoordinate`, `EphemerisCoordinateService.isDeepSkyPoint`, `EphemerisCoordinateService.computeDeepSkyCoordinate`, `EphemerisCoordinateService.computeOrbitalPointCoordinate`, `EphemerisCoordinateService.computeRegularCalculatedPointCoordinate` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:91` |
| `EphemerisAggregationService.processNonCalculatedPointBodyMinute` | 5 | `EphemerisTimeService.dateToJulianDays`, `EphemerisCoordinateService.getBodyCoordinatesWithDistance`, `EphemerisConstantsService.isHorizonBody`, `EphemerisHorizonService.computeAzimuthElevationForMinute`, `EphemerisPhenomenaService.computePhenoForMinute` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-aggregation/ephemeris-aggregation.service.ts:100` |
| `EphemerisService.computeAllEphemerides` | 5 | `EphemerisService.getAggregationService`, `EphemerisAggregationService.buildEphemerisFeatureSets`, `EphemerisAggregationService.buildEphemerisEntries`, `EphemerisAggregationService.accumulateBodyEphemeris`, `EphemerisAggregationService.entriesToEphemerides` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:162` |
| `ProgressiveAspectService.buildProgressiveAspectEvents` | 5 | `ProgressiveAspectService.filter(…)`, `ProgressiveAspectService.groupBy(…)`, `ProgressiveAspectService.filter(…)`, `ProgressiveAspectService.filter(…)`, `ProgressiveAspectService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/progressive-aspect/progressive-aspect.service.ts:68` |
| `AspectEdgesService.buildBoundaryEvent` | 5 | `AspectEdgesService.filter(…)`, `AspectEdgesService.getEphemerisAround`, `AspectEdgesService.clipEphemeris`, `AspectEdgesService.find(…)`, `AspectEdgesService.flatMap(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspect-edges/aspect-edges.service.ts:72` |
| `AspectEdgesService.findEdge` | 5 | `AspectEdgesService.getOrbMarginAt`, `AspectEdgesService.every(…)`, `AspectEdgesService.getRelativeSpeed`, `BoundarySearchService.getLimit`, `BoundarySearchService.find` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspect-edges/aspect-edges.service.ts:189` |
| `EclipseClassificationService.getLunarEclipseType` | 5 | `EclipseClassificationService.isInProgress(…)`, `EclipseClassificationService.isInProgress`, `EclipseClassificationService.getClosestApproach(…)`, `EclipseClassificationService.getClosestApproach`, `EclipseGeometryService.getDiscAngles` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/eclipse-classification/eclipse-classification.service.ts:153` |
| `EclipseEventService.getProgressiveEventsForFrame` | 5 | `EclipseEventService.filter(…)`, `EclipseEventService.filter(…)`, `EclipseEventService.filter(…)`, `ProgressiveUtilitiesService.pairProgressiveEvents`, `EclipseEventService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/eclipse-event/eclipse-event.service.ts:117` |
| `IngressStaysService.getChangeMinutes` | 5 | `EphemerisConstantsService.bodyDisplayName`, `IngressStaysService.filter(…)`, `IngressStaysService.map(…)`, `IngressStaysService.uniqBy(…)`, `IngressStaysService.sortBy(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/modules/ingress-stays/ingress-stays.service.ts:108` |
| `IngressStaysService.getStays` | 5 | `SignTransitsService.getZoneEntry`, `SignTransitsService.getZoneExit`, `IngressStaysService.map(…)`, `IngressStaysService.filter(…)`, `IngressStaysService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/modules/ingress-stays/ingress-stays.service.ts:134` |
| `IngressesService.buildWindowSpansForBody` | 5 | `SignTransitsService.getEntry`, `IngressesComposerService.buildProgressiveSpansForBody`, `EphemerisConstantsService.bodyDisplayName`, `IngressesComposerService.buildSignEntryEvent`, `SignTransitsService.getExit` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/ingresses.service.ts:96` |
| `IngressesService.getDecanIngressEvents` | 5 | `EphemerisService.getBodyEphemeris`, `IngressesComposerService.getLongitudes`, `IngressesComposerService.isSignIngress`, `IngressesComposerService.isDecanIngress`, `IngressesComposerService.buildDecanIngressEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/ingresses.service.ts:221` |
| `PhasesService.detectProgressive` | 5 | `PhasesService.filter(…)`, `VenusianPhaseService.getVenusianPhaseProgressiveEvents`, `PhasesService.byPlanet`, `MercurianPhaseService.getMercurianPhaseProgressiveEvents`, `ElongationSpansService.detectProgressive` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/phases/phases.service.ts:117` |
| `TwilightsService.detectProgressive` | 5 | `TwilightsService.filter(…)`, `TwilightsService.getEventsByTag`, `TwilightsComposerService.buildDawnProgressiveEvents`, `TwilightsComposerService.buildDuskProgressiveEvents`, `TwilightsComposerService.pairAndBuild` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/twilights.service.ts:141` |
| `PerfectiveService.detectDayEvents` | 5 | `EphemerisService.getEphemerides`, `PerfectiveService.ephemerisNeedsFor`, `AspectsService.seed`, `DatetimeService.generateMinutes`, `PerfectiveService.detectMinuteEvents` | `projects/caelundas/caelundas-cli/src/modules/perfective/perfective.service.ts:70` |
| `AspectGraphService.keepChangedCombinations` | 5 | `AspectGraphService.map(…)`, `AspectGraphService.map(…)`, `AspectGraphService.filter(…)`, `AspectGraphService.filter(…)`, `AspectGraphService.filter(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/aspect-graph/aspect-graph.service.ts:101` |
| `CompoundShapesService.candidatesFor` | 5 | `CompoundShapesService.find(…)`, `CompoundShapesService.map(…)`, `CompoundShapesService.filter(…)`, `CompoundShapesService.flatMap(…)`, `CompoundShapesService.filter(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/compound-shapes/compound-shapes.service.ts:54` |
| `QuintupleAspectsComposerService.composePentagrams` | 5 | `QuintupleAspectsComposerService.groupAspectsByType`, `QuintupleAspectsComposerService.collectQuintileBodies`, `QuintupleAspectsComposerService.processPentagramCombinations`, `AspectGraphService.keepChangedCombinations`, `MathService.getCombinations` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quintuple-aspects/quintuple-aspects-composer.service.ts:208` |
| `StelliumService.composeStelliums` | 5 | `StelliumService.findStelliumsByKey`, `StelliumService.map(…)`, `StelliumService.missingFrom`, `StelliumService.map(…)`, `StelliumService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/stellium/stellium.service.ts:83` |
| `StelliumService.extendCliques` | 5 | `StelliumService.maxBy(…)`, `StelliumService.neighborsOf`, `StelliumService.filter(…)`, `StelliumService.filter(…)`, `StelliumService.filter(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/stellium/stellium.service.ts:149` |
| `TripleAspectsDetectorService.composeGrandTrines` | 5 | `AspectGraphService.unionAspectBodies`, `TripleAspectsDetectorService.groupAspectsByType`, `AspectGraphService.canonicalBodyOrder`, `TripleAspectsDetectorService.getUniqueBodyTriplets`, `TripleAspectsDetectorService.checkGrandTrineTriplet` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/triple-aspects/modules/triple-aspects-detector/triple-aspects-detector.service.ts:330` |
| `TripleAspectsDetectorService.composeTSquares` | 5 | `AspectGraphService.unionAspectBodies`, `TripleAspectsDetectorService.groupAspectsByType`, `TripleAspectsDetectorService.canonicalPair`, `TripleAspectsComposerService.findBodiesWithAspectTo`, `TripleAspectsDetectorService.checkTSquareFocalBody` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/triple-aspects/modules/triple-aspects-detector/triple-aspects-detector.service.ts:376` |
| `TripleAspectsDetectorService.composeYods` | 5 | `AspectGraphService.unionAspectBodies`, `TripleAspectsDetectorService.groupAspectsByType`, `TripleAspectsDetectorService.canonicalPair`, `TripleAspectsComposerService.findBodiesWithAspectTo`, `TripleAspectsDetectorService.checkYodApexBody` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/triple-aspects/modules/triple-aspects-detector/triple-aspects-detector.service.ts:431` |
| `TripleAspectsService.detect` | 5 | `TripleAspectsDetectorService.composeTSquares`, `TripleAspectsDetectorService.composeYods`, `TripleAspectsDetectorService.composeGrandTrines`, `TripleAspectsService.flatMap(…)`, `CompoundShapesService.detect` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/triple-aspects/triple-aspects.service.ts:75` |
| `MetricExpressionsService.nodeLines` | 5 | `MetricExpressionsService.filter(…)`, `MetricExpressionsService.reference`, `MetricExpressionsService.map(…)`, `MetricExpressionsService.map(…)`, `MetricExpressionsService.filter(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/metric-expressions/metric-expressions.service.ts:150` |
| `EphemerisPhenomenaService.computeIlluminationForBody` | 4 | `EphemerisConstantsService.getSwissEphemerisConstantForBody`, `EphemerisTimeService.generateMinutes`, `EphemerisTimeService.dateToJulianDays`, `EphemerisConstantsService.assertSwissEphemerisResult` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-phenomena/ephemeris-phenomena.service.ts:48` |
| `EphemerisAggregationService.accumulateBodyEphemeris` | 4 | `EphemerisConstantsService.isCalculatedPoint`, `EphemerisCoordinateService.computeCalculatedPointBodyMinutes`, `EphemerisConstantsService.getSwissEphemerisConstantForBody`, `EphemerisAggregationService.computeNonCalculatedPointBodyMinutes` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-aggregation/ephemeris-aggregation.service.ts:154` |
| `ProgressiveAspectService.buildAspectGroupKeyFromTags` | 4 | `ProgressiveAspectService.map(…)`, `ProgressiveAspectService.map(…)`, `ProgressiveAspectService.filter(…)`, `ProgressiveAspectService.find(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/progressive-aspect/progressive-aspect.service.ts:37` |
| `ProgressiveAspectService.extractTypedAspectParts` | 4 | `ProgressiveAspectService.map(…)`, `ProgressiveAspectService.map(…)`, `ProgressiveAspectService.filter(…)`, `ProgressiveAspectService.find(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/progressive-aspect/progressive-aspect.service.ts:230` |
| `TagMapService.buildSimpleAspectTagMap` | 4 | `TagMapService.aspectStages`, `TagMapService.map(…)`, `TagMapService.map(…)`, `TagMapService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/tag-paths/modules/tag-map/tag-map.service.ts:257` |
| `TagMetadataService.constructor` | 4 | `TagMetadataService.bodyValues`, `TagMetadataService.focalValues`, `TagMetadataService.map(…)`, `TagMetadataService.flatMap(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/tags/modules/tag-metadata/tag-metadata.service.ts:39` |
| `TagsService.saveNode` | 4 | `TagsService.claimSlug`, `TagMetadataService.tagFields`, `tagSlugPath`, `TagPathsService.tagNodeKey` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/tags/tags.service.ts:136` |
| `AspectEdgesService.clipEphemeris` | 4 | `EphemerisService.getBodyEphemeris`, `EphemerisService.getCoordinateFromEphemeris`, `AspectEdgesService.find(…)`, `AspectEdgesService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspect-edges/aspect-edges.service.ts:114` |
| `AspectEdgesService.complete` | 4 | `AspectEdgesService.getEphemerisAround`, `AspectEdgesService.flatMap(…)`, `AspectEdgesService.flatMap(…)`, `AspectEdgesService.groupBoundaries` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspect-edges/aspect-edges.service.ts:410` |
| `AspectsService.detectCompoundEdges` | 4 | `AspectsService.groupBy(…)`, `AspectsService.filter(…)`, `AspectsService.flatMap(…)`, `AspectsService.toSorted(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/aspects.service.ts:107` |
| `AspectsService.detectProgressive` | 4 | `AspectEdgesService.complete`, `AspectsService.completeCompounds`, `AspectsService.filter(…)`, `CompositeAspectsService.detectProgressive` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/aspects.service.ts:258` |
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
| `IngressesService.getPeakIngressEvents` | 4 | `EphemerisService.getBodyEphemeris`, `IngressesComposerService.getLongitudes`, `IngressesComposerService.isPeakIngress`, `IngressesComposerService.buildPeakIngressEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/ingresses.service.ts:278` |
| `IngressesService.getSignIngressEvents` | 4 | `EphemerisService.getBodyEphemeris`, `IngressesComposerService.getLongitudes`, `IngressesComposerService.isSignIngress`, `IngressesComposerService.buildSignIngressEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/ingresses.service.ts:331` |
| `MonthlyLunarCycleService.detectProgressive` | 4 | `MonthlyLunarCycleService.filter(…)`, `MonthlyLunarCycleService.sortBy(…)`, `MonthlyLunarCycleService.getMonthlyLunarCycleProgressiveEvent`, `MonthlyLunarCycleService.getApsisProgressiveEvents` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/monthly-lunar-cycle/monthly-lunar-cycle.service.ts:294` |
| `ElongationSpansService.flatMap(…)` | 4 | `ElongationSpansService.filter(…)`, `ElongationSpansService.map(…)`, `ProgressiveUtilitiesService.pairProgressiveEvents`, `ElongationSpansService.withTag` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/phases/modules/elongation-spans/elongation-spans.service.ts:88` |
| `PhasesService.detect` | 4 | `PhasesService.getMartianPhaseEvents`, `EphemerisService.getBodyEphemeris`, `PhasesService.getMercurianPhaseEvents`, `PhasesService.getVenusianPhaseEvents` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/phases/phases.service.ts:54` |
| `RetrogradesService.findStation` | 4 | `RetrogradesService.isRetrogradeAt`, `BoundarySearchService.getLimit`, `BoundarySearchService.find`, `RetrogradesService.scanForStation` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/retrogrades/retrogrades.service.ts:81` |
| `RetrogradesService.isRetrogradeAt` | 4 | `EphemerisService.getBodyEphemeris`, `EphemerisService.getCoordinateEphemerisByBody`, `EphemerisService.getCoordinateFromEphemeris`, `MathService.normalizeForComparison` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/retrogrades/retrogrades.service.ts:364` |
| `OrbitalEventsService.detectPlanetaryPhases` | 4 | `PhasesService.getMartianPhaseEvents`, `EphemerisService.getBodyEphemeris`, `PhasesService.getMercurianPhaseEvents`, `PhasesService.getVenusianPhaseEvents` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/orbital-events.service.ts:67` |
| `PerfectiveService.detectMinuteEvents` | 4 | `AspectsService.detect`, `DeclinationAspectsService.detect`, `PerfectiveService.detectObservationalEvents`, `OrbitalEventsService.detect` | `projects/caelundas/caelundas-cli/src/modules/perfective/perfective.service.ts:116` |
| `PerfectiveService.detectObservationalEvents` | 4 | `EclipsesService.detect`, `EphemerisService.getBodyEphemeris`, `DailyCyclesService.detect`, `TwilightsService.detect` | `projects/caelundas/caelundas-cli/src/modules/perfective/perfective.service.ts:145` |
| `ProgressiveService.detect` | 4 | `ProgressiveService.getSweepWindow`, `ProgressiveService.getEventsWithEdges`, `ProgressiveService.flatMap(…)`, `ProgressiveService.filter(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/progressive.service.ts:164` |
| `MinorAspectsComposerService.processAspectGroup` | 4 | `MinorAspectsComposerService.filter(…)`, `MinorAspectsComposerService.filter(…)`, `ProgressiveUtilitiesService.pairProgressiveEvents`, `MinorAspectsComposerService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/minor-aspects/modules/minor-aspects-composer/minor-aspects-composer.service.ts:219` |
| `QuadrupleAspectsBaseService.checkGrandCrossPattern` | 4 | `QuadrupleAspectsBaseService.groupAspectsByType`, `QuadrupleAspectsBaseService.haveAspect`, `QuadrupleAspectsBaseService.buildGrandCrossOppositeMap`, `QuadrupleAspectsBaseService.verifyGrandCrossSquares` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quadruple-aspects/modules/quadruple-aspects-base/quadruple-aspects-base.service.ts:125` |
| `QuadrupleAspectsComposerService.composeKites` | 4 | `AspectGraphService.unionAspectBodies`, `QuadrupleAspectsBaseService.groupAspectsByType`, `QuadrupleAspectsBaseService.findGrandTrines`, `QuadrupleAspectsComposerService.collectKiteEventsForGrandTrine` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quadruple-aspects/modules/quadruple-aspects-composer/quadruple-aspects-composer.service.ts:180` |
| `QuadrupleAspectsComposerService.tryBuildGrandCross` | 4 | `AspectGraphService.canonicalBodyOrder`, `QuadrupleAspectsBaseService.buildGrandCrossOppositeMap`, `QuadrupleAspectsBaseService.verifyGrandCrossSquares`, `QuadrupleAspectsComposerService.resolveGrandCrossEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quadruple-aspects/modules/quadruple-aspects-composer/quadruple-aspects-composer.service.ts:328` |
| `QuadrupleAspectsComposerService.tryBuildKite` | 4 | `QuadrupleAspectsComposerService.involvesBody`, `QuadrupleAspectsBaseService.getOtherBody`, `QuadrupleAspectsBaseService.haveAspect`, `QuadrupleAspectsComposerService.resolveKiteEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quadruple-aspects/modules/quadruple-aspects-composer/quadruple-aspects-composer.service.ts:374` |
| `QuadrupleAspectsService.detect` | 4 | `QuadrupleAspectsComposerService.composeGrandCrosses`, `QuadrupleAspectsComposerService.composeKites`, `QuadrupleAspectsService.flatMap(…)`, `CompoundShapesService.detect` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quadruple-aspects/quadruple-aspects.service.ts:40` |
| `QuintupleAspectsComposerService.getQuintupleAspectEvent` | 4 | `AspectGraphService.canonicalBodyOrder`, `QuintupleAspectsComposerService.map(…)`, `QuintupleAspectsComposerService.map(…)`, `QuintupleAspectsComposerService.buildQuintupleEventFromParameters` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quintuple-aspects/quintuple-aspects-composer.service.ts:278` |
| `SextupleAspectsComposerService.getSextupleAspectEvent` | 4 | `AspectGraphService.canonicalBodyOrder`, `SextupleAspectsComposerService.map(…)`, `SextupleAspectsComposerService.map(…)`, `SextupleAspectsComposerService.buildSextupleEventFromParameters` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/sextuple-aspects/sextuple-aspects-composer.service.ts:335` |
| `SextupleAspectsComposerService.tryArrangementForPair` | 4 | `SextupleAspectsComposerService.find(…)`, `SextupleAspectsComposerService.find(…)`, `SextupleAspectsComposerService.filter(…)`, `SextupleAspectsComposerService.checkHexagonSextiles` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/sextuple-aspects/sextuple-aspects-composer.service.ts:425` |
| `StelliumService.findStelliumCliques` | 4 | `StelliumService.buildConjunctionNeighbors`, `StelliumService.extendCliques`, `StelliumService.map(…)`, `StelliumService.filter(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/stellium/stellium.service.ts:187` |
| `StelliumService.findStelliumsByKey` | 4 | `StelliumService.groupAspectsByType`, `AspectGraphService.unionAspectBodies`, `StelliumService.map(…)`, `StelliumService.findStelliumCliques` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/stellium/stellium.service.ts:205` |
| `StelliumService.detectProgressive` | 4 | `StelliumService.filter(…)`, `StelliumService.groupBy(…)`, `ProgressiveUtilitiesService.pairCompoundBoundaries`, `StelliumService.buildProgressiveStelliumEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/stellium/stellium.service.ts:283` |
| `TripleAspectsComposerService.buildProgressiveBodiesMeta` | 4 | `TripleAspectsComposerService.map(…)`, `TripleAspectsComposerService.filter(…)`, `TripleAspectsComposerService.resolveAspectType`, `TripleAspectsComposerService.resolveProgressiveMeta` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/triple-aspects/modules/triple-aspects-composer/triple-aspects-composer.service.ts:57` |
| `EclipsesEdgesService.findEdgeEvents` | 4 | `EclipsesEdgesService.map(…)`, `EclipsesEdgesService.filter(…)`, `EclipsesEdgesService.flatMap(…)`, `EclipsesEdgesService.filter(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/eclipses-edges/eclipses-edges.service.ts:148` |
| `MetricExpressionsService.nodeOf` | 4 | `MetricExpressionsService.measureNodeOf`, `MetricExpressionsService.metricNodeOf`, `MetricExpressionsService.map(…)`, `MetricExpressionsService.toSorted(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/metric-expressions/metric-expressions.service.ts:178` |
| `MetricExpressionsService.renderTable` | 4 | `MetricExpressionsService.map(…)`, `MetricExpressionsService.line`, `MetricExpressionsService.map(…)`, `MetricExpressionsService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/metric-expressions/metric-expressions.service.ts:266` |
| `MetricExpressionsService.renderMetricExpressionsBlock` | 4 | `MetricExpressionsService.map(…)`, `MetricExpressionsService.renderTable`, `MetricExpressionsService.map(…)`, `MetricExpressionsService.flatMap(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/metric-expressions/metric-expressions.service.ts:356` |
| `MetricExpressionsService.sync` | 4 | `MetricExpressionsService.readCurrent`, `MetricExpressionsService.spliceMetricExpressionsMarkdown`, `MetricExpressionsService.read`, `MetricExpressionsCheckError.constructor` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/metric-expressions/metric-expressions.service.ts:420` |
| `SkyfieldRowsService.findStar` | 4 | `SkyfieldRowsService.toBand`, `SkyfieldRowsService.flatMap(…)`, `SkyfieldRowsService.toSorted(…)`, `SkyfieldRowsService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/skyfield/modules/skyfield-rows/skyfield-rows.service.ts:241` |
| `SkyfieldService.ingest` | 4 | `SkyfieldRowsService.buildSkyfieldRows`, `SkyfieldSourcesService.read`, `SkyfieldService.transaction(…)`, `SkyfieldService.reduce(…)` | `projects/caelundas/caelundas-cli/src/modules/skyfield/skyfield.service.ts:98` |
| `EphemerisDownloadService.download` | 3 | `EphemerisDownloadService.resolveEphemerisDirectory`, `EphemerisDownloadService.isEphemerisFilePresent`, `EphemerisDownloadService.fetchFile` | `projects/caelundas/caelundas-cli/src/modules/ephemeris-download/ephemeris-download.service.ts:86` |
| `EphemerisCoordinateService.computeCalculatedPointBodyMinutes` | 3 | `EphemerisTimeService.generateMinutes`, `EphemerisTimeService.dateToJulianDays`, `EphemerisCoordinateService.computeCalculatedPointCoordinate` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:249` |
| `EphemerisCoordinateService.computeDistanceForBody` | 3 | `EphemerisTimeService.generateMinutes`, `EphemerisTimeService.dateToJulianDays`, `EphemerisCoordinateService.computeBodyCoordinates` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:273` |
| `EphemerisHorizonService.computeAzimuthElevationForBody` | 3 | `EphemerisTimeService.generateMinutes`, `EphemerisTimeService.dateToJulianDays`, `EphemerisHorizonService.computeAzimuthElevationForMinute` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-horizon/ephemeris-horizon.service.ts:43` |
| `EphemerisService.getAzimuthElevationEphemerisByBody` | 3 | `EphemerisHorizonService.computeAzimuthElevationForBody`, `EphemerisService.getHorizonService`, `EphemerisAggregationService.entriesToRecord` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:213` |
| `EphemerisService.getDistanceEphemerisByBody` | 3 | `EphemerisCoordinateService.computeDistanceForBody`, `EphemerisService.getCoordinateService`, `EphemerisAggregationService.entriesToRecord` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:296` |
| `EphemerisService.getIlluminationEphemerisByBody` | 3 | `EphemerisPhenomenaService.computeIlluminationForBody`, `EphemerisService.getPhenomenaService`, `EphemerisAggregationService.entriesToRecord` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:374` |
| `ProgressiveUtilitiesService.pairCompoundBoundaries` | 3 | `ProgressiveUtilitiesService.filter(…)`, `ProgressiveUtilitiesService.pairProgressiveEvents`, `ProgressiveUtilitiesService.boundariesFor` | `projects/caelundas/caelundas-cli/src/modules/progressive-utilities/progressive-utilities.service.ts:73` |
| `MajorAspectsService.detectAspectForBodyPair` | 3 | `MajorAspectsService.getLongitudesWindowForBody`, `MajorAspectsService.detectPhaseFromWindows`, `MajorAspectsService.buildMajorAspectEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/major-aspects/major-aspects.service.ts:66` |
| `TagMapService.buildSharedTagMap` | 3 | `TagMapService.map(…)`, `TagMapService.map(…)`, `TagMapService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/tag-paths/modules/tag-map/tag-map.service.ts:231` |
| `TagMapService.map(…)` | 3 | `TagMapService.aspectValues`, `TagMapService.aspectRank`, `TagMapService.natureAndHarmonic` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/tag-paths/modules/tag-map/tag-map.service.ts:270` |
| `flatMap(…)` | 3 | `family`, `byLastWord`, `filter(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/tags/modules/tag-metadata/tag-metadata-cycles.constants.ts:149` |
| `TagsService.ensurePath` | 3 | `TagPathsService.tagNodeKey`, `TagsService.saveNode`, `TagsService.syncFields` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/tags/tags.service.ts:65` |
| `TagsService.resolve` | 3 | `TagsService.readTree`, `TagPathsService.tagPathKey`, `TagsService.ensurePath` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/tags/tags.service.ts:187` |
| `BoundarySearchService.flatMap(…)` | 3 | `BoundarySearchService.findBeyondLimit`, `BoundarySearchService.detectBoundary`, `BoundarySearchService.clip` | `projects/caelundas/caelundas-cli/src/modules/boundary-search/boundary-search.service.ts:188` |
| `AspectEdgesService.flatMap(…)` | 3 | `MajorAspectsService.detect`, `MinorAspectsService.detect`, `SpecialtyAspectsService.detect` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspect-edges/aspect-edges.service.ts:85` |
| `AspectEdgesService.findNearestJoin` | 3 | `AspectEdgesService.every(…)`, `AspectEdgesService.map(…)`, `BoundarySearchService.find` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspect-edges/aspect-edges.service.ts:225` |
| `AspectEdgesService.getOrbMarginAt` | 3 | `EphemerisService.getCoordinateEphemerisByBody`, `AspectsUtilitiesService.getOrbMargin`, `AspectEdgesService.longitude` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspect-edges/aspect-edges.service.ts:293` |
| `AspectEdgesService.parseBoundary` | 3 | `AspectEdgesService.getBodies`, `AspectEdgesService.find(…)`, `AspectEdgesService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspect-edges/aspect-edges.service.ts:375` |
| `AspectEdgesService.flatMap(…)` | 3 | `MajorAspectsService.detectActive`, `MinorAspectsService.detectActive`, `SpecialtyAspectsService.detectActive` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspect-edges/aspect-edges.service.ts:419` |
| `AspectEdgesService.findJoins` | 3 | `AspectEdgesService.flatMap(…)`, `AspectEdgesService.flatMap(…)`, `AspectEdgesService.filter(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspect-edges/aspect-edges.service.ts:437` |
| `AspectEdgesService.flatMap(…)` | 3 | `AspectEdgesService.getBodies`, `AspectEdgesService.findNearestJoin`, `AspectEdgesService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspect-edges/aspect-edges.service.ts:443` |
| `AspectsService.flatMap(…)` | 3 | `AspectsService.computeAspectBodies`, `AspectsService.some(…)`, `CompositeAspectsService.detect` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/aspects.service.ts:125` |
| `AspectsService.detectSimpleAspects` | 3 | `MajorAspectsService.detect`, `MinorAspectsService.detect`, `SpecialtyAspectsService.detect` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/aspects.service.ts:143` |
| `AspectsService.parseSimpleAspectEvent` | 3 | `AspectsService.map(…)`, `AspectsService.extractEventBodies`, `AspectsService.find(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/aspects.service.ts:173` |
| `AspectsService.computeAspectBodies` | 3 | `AspectsService.map(…)`, `AspectsService.map(…)`, `AspectsService.applyEventToMap` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/aspects.service.ts:204` |
| `AspectsService.detect` | 3 | `AspectsService.detectSimpleAspects`, `AspectsService.computeAspectBodies`, `CompositeAspectsService.detect` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/aspects.service.ts:225` |
| `AspectsService.flatMap(…)` | 3 | `MajorAspectsService.detectActive`, `MinorAspectsService.detectActive`, `SpecialtyAspectsService.detectActive` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/aspects.service.ts:304` |
| `DeclinationAspectsService.flatMap(…)` | 3 | `DeclinationAspectsService.detectPhase`, `DeclinationAspectsService.getOffset`, `DeclinationAspectsService.buildEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/declination-aspects/declination-aspects.service.ts:135` |
| `DeclinationAspectsService.map(…)` | 3 | `EphemerisService.getBodyEphemeris`, `MathService.getDeclination`, `DeclinationAspectsService.coordinate` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/declination-aspects/declination-aspects.service.ts:201` |
| `DailyCyclesService.detectProgressive` | 3 | `DailyCyclesService.sortBy(…)`, `DailyCyclesService.filter(…)`, `DailyCyclesService.flatMap(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles.service.ts:246` |
| `DailyCyclesService.getDailyLunarCycleEvents` | 3 | `DailyCyclesService.getWindows`, `DailyCyclesService.getMoonriseAndLunarZenithEvents`, `DailyCyclesService.getMoonsetAndLunarNadirEvents` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles.service.ts:292` |
| `DailyCyclesService.getDailySolarCycleEvents` | 3 | `DailyCyclesService.getWindows`, `DailyCyclesService.getSunriseAndSolarZenithEvents`, `DailyCyclesService.getSunsetAndSolarNadirEvents` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles.service.ts:313` |
| `EclipseGeometryService.getLunarContactGeometry` | 3 | `EclipseGeometryService.getDiscAngles`, `EclipseGeometryService.getAngularSeparation`, `EclipseGeometryService.getAntisolarPoint` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/eclipse-geometry/eclipse-geometry.service.ts:270` |
| `EclipseGeometryService.getSolarContactGeometry` | 3 | `EclipseGeometryService.getDiscAngles`, `EclipseGeometryService.getAngularSeparation`, `EclipseGeometryService.getSunPosition` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/eclipse-geometry/eclipse-geometry.service.ts:296` |
| `EclipseCalculationService.getLunarEclipsePhases` | 3 | `EclipseGeometryService.getLunarContactGeometry`, `MathService.isMinimum`, `EclipseCalculationService.getContactPhases` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/modules/eclipse-calculation/eclipse-calculation.service.ts:226` |
| `EclipsesService.detect` | 3 | `EclipseCalculationService.getAllEclipseCoordinates`, `EclipseCalculationService.getGeocentricEvents`, `EclipseCalculationService.getTopocentricEventsForDetect` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/eclipses.service.ts:72` |
| `AnnualSolarCycleService.flatMap(…)` | 3 | `AnnualSolarCycleService.find(…)`, `AnnualSolarCycleService.some(…)`, `AnnualSolarCycleService.getPointSpanEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/annual-solar-cycle/annual-solar-cycle.service.ts:124` |
| `AnnualSolarCycleService.getAnnualSolarCycleEvents` | 3 | `EphemerisService.getCoordinateFromEphemeris`, `AnnualSolarCycleEventsService.getVernalToAutumnalEvents`, `AnnualSolarCycleEventsService.getAutumnalToVernalEvents` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/annual-solar-cycle/annual-solar-cycle.service.ts:246` |
| `SignTransitsService.getLongitudeAt` | 3 | `EphemerisService.getBodyEphemeris`, `EphemerisService.getCoordinateEphemerisByBody`, `EphemerisService.getCoordinateFromEphemeris` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/modules/sign-transits/sign-transits.service.ts:116` |
| `SignTransitsService.getZoneEntry` | 3 | `SignTransitsService.getZoneAt`, `SignTransitsService.findBoundary`, `BoundarySearchService.getLimit` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/modules/sign-transits/sign-transits.service.ts:153` |
| `SignTransitsService.getZoneExit` | 3 | `SignTransitsService.findBoundary`, `SignTransitsService.getZoneAt`, `BoundarySearchService.getLimit` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/modules/sign-transits/sign-transits.service.ts:189` |
| `IngressStaysService.flatMap(…)` | 3 | `IngressStaysService.map(…)`, `IngressStaysService.getStays`, `IngressStaysService.getChangeMinutes` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/modules/ingress-stays/ingress-stays.service.ts:182` |
| `IngressesComposerService.buildDecanIngressEventObject` | 3 | `IngressesComposerService.getSign`, `IngressesComposerService.resolveDecan`, `EphemerisConstantsService.bodyDisplayName` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/modules/ingresses-composer/ingresses-composer.service.ts:105` |
| `IngressesComposerService.extractSignAndBodyFromTags` | 3 | `IngressesComposerService.find(…)`, `EphemerisConstantsService.bodyFromDisplayName`, `EphemerisConstantsService.isSign` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/modules/ingresses-composer/ingresses-composer.service.ts:253` |
| `IngressesService.detect` | 3 | `IngressesService.getSignIngressEvents`, `IngressesService.getDecanIngressEvents`, `IngressesService.getPeakIngressEvents` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/ingresses.service.ts:159` |
| `LunarApsidesService.detect` | 3 | `LunarApsidesService.getRadialSpeed`, `LunarApsidesService.isApsis`, `LunarApsidesService.buildApsisEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/monthly-lunar-cycle/modules/lunar-apsides/lunar-apsides.service.ts:124` |
| `MonthlyLunarCycleService.extractLunarPhaseFromTags` | 3 | `MonthlyLunarCycleService.map(…)`, `MonthlyLunarCycleService.find(…)`, `EphemerisConstantsService.isLunarPhase` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/monthly-lunar-cycle/monthly-lunar-cycle.service.ts:66` |
| `MonthlyLunarCycleService.getApsisProgressiveEvents` | 3 | `MonthlyLunarCycleService.sortBy(…)`, `MonthlyLunarCycleService.filter(…)`, `MonthlyLunarCycleService.flatMap(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/monthly-lunar-cycle/monthly-lunar-cycle.service.ts:98` |
| `PhaseCalculationService.gatherCurrentEphemeris` | 3 | `PhaseCalculationService.gatherPositions`, `EphemerisService.getMagnitudeFromEphemeris`, `EphemerisService.getPhaseAngleFromEphemeris` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/phases/modules/phase-calculation/phase-calculation.service.ts:126` |
| `PhaseCalculationService.gatherPhaseParameters` | 3 | `PhaseCalculationService.gatherCurrentEphemeris`, `PhaseCalculationService.gatherMarginEphemeris`, `PhaseCalculationService.gatherPositions` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/phases/modules/phase-calculation/phase-calculation.service.ts:195` |
| `MercurianPhaseService.getMercurianEveningProgressiveEvents` | 3 | `ProgressiveUtilitiesService.pairProgressiveEvents`, `PhaseCalculationService.filterByTag`, `MercurianPhaseService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/phases/modules/mercurian-phase/mercurian-phase.service.ts:164` |
| `MercurianPhaseService.getMercurianMorningProgressiveEvents` | 3 | `ProgressiveUtilitiesService.pairProgressiveEvents`, `PhaseCalculationService.filterByTag`, `MercurianPhaseService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/phases/modules/mercurian-phase/mercurian-phase.service.ts:180` |
| `MercurianPhaseService.getMercurianPhaseEvents` | 3 | `PhaseCalculationService.gatherPhaseParameters`, `MercurianPhaseService.detectMercurianMorningPhases`, `MercurianPhaseService.detectMercurianEveningPhases` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/phases/modules/mercurian-phase/mercurian-phase.service.ts:196` |
| `VenusianPhaseService.getVenusianEveningProgressiveEvents` | 3 | `ProgressiveUtilitiesService.pairProgressiveEvents`, `PhaseCalculationService.filterByTag`, `VenusianPhaseService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/phases/modules/venusian-phase/venusian-phase.service.ts:175` |
| `VenusianPhaseService.getVenusianMorningProgressiveEvents` | 3 | `ProgressiveUtilitiesService.pairProgressiveEvents`, `PhaseCalculationService.filterByTag`, `VenusianPhaseService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/phases/modules/venusian-phase/venusian-phase.service.ts:191` |
| `VenusianPhaseService.getVenusianPhaseEvents` | 3 | `PhaseCalculationService.gatherPhaseParameters`, `VenusianPhaseService.detectVenusianMorningPhases`, `VenusianPhaseService.detectVenusianEveningPhases` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/phases/modules/venusian-phase/venusian-phase.service.ts:207` |
| `RetrogradesService.scanForStation` | 3 | `EphemerisService.getBodyEphemeris`, `EphemerisService.getCoordinateEphemerisByBody`, `RetrogradesService.getStationDirections` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/retrogrades/retrogrades.service.ts:393` |
| `OrbitalEventsService.detectLunarCycle` | 3 | `MonthlyLunarCycleService.detect`, `EphemerisService.getBodyEphemeris`, `MonthlyLunarCycleService.detectApsides` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/orbital-events.service.ts:39` |
| `ProgressiveService.tagSpanBoundaries` | 3 | `ProgressiveService.map(…)`, `ProgressiveService.map(…)`, `ProgressiveService.filter(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/progressive.service.ts:228` |
| `ProgressiveService.filter(…)` | 3 | `ProgressiveService.isInstant`, `ProgressiveService.hasAnyTag`, `ProgressiveService.some(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/progressive.service.ts:238` |
| `MinorAspectsService.detectBodyPairAspect` | 3 | `MinorAspectsEventService.getLongitudesWindowForBody`, `MinorAspectsService.detectPhaseFromWindows`, `MinorAspectsService.buildMinorAspectEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/minor-aspects/minor-aspects.service.ts:64` |
| `MinorAspectsComposerService.extractAspectComponents` | 3 | `MinorAspectsComposerService.filter(…)`, `MinorAspectsComposerService.find(…)`, `MinorAspectsComposerService.castAspectComponentsToTypes` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/minor-aspects/modules/minor-aspects-composer/minor-aspects-composer.service.ts:145` |
| `CompoundShapesService.placeNextPosition` | 3 | `CompoundShapesService.placementKey`, `CompoundShapesService.candidatesFor`, `CompoundShapesService.holdsUpTo` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/compound-shapes/compound-shapes.service.ts:113` |
| `CompoundShapesService.detect` | 3 | `AspectGraphService.unionAspectBodies`, `CompoundShapesService.buildAdjacency`, `CompoundShapesService.flatMap(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/compound-shapes/compound-shapes.service.ts:150` |
| `QuadrupleAspectsBaseService.getQuadrupleAspectEvent` | 3 | `EphemerisConstantsService.bodyDisplayName`, `QuadrupleAspectsBaseService.buildQuadrupleAspectDescription`, `QuadrupleAspectsBaseService.makeQuadrupleAspectTags` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quadruple-aspects/modules/quadruple-aspects-base/quadruple-aspects-base.service.ts:306` |
| `QuadrupleAspectsComposerService.collectProgressiveEventsFromGroup` | 3 | `QuadrupleAspectsBaseService.makeProgressiveGroupKey`, `ProgressiveUtilitiesService.pairCompoundBoundaries`, `QuadrupleAspectsBaseService.buildProgressiveEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quadruple-aspects/modules/quadruple-aspects-composer/quadruple-aspects-composer.service.ts:113` |
| `QuadrupleAspectsComposerService.composeGrandCrosses` | 3 | `AspectGraphService.unionAspectBodies`, `QuadrupleAspectsBaseService.groupAspectsByType`, `QuadrupleAspectsComposerService.collectGrandCrossesForOpp1` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quadruple-aspects/modules/quadruple-aspects-composer/quadruple-aspects-composer.service.ts:140` |
| `QuadrupleAspectsService.detectProgressive` | 3 | `QuadrupleAspectsService.filter(…)`, `QuadrupleAspectsService.groupBy(…)`, `QuadrupleAspectsComposerService.collectProgressiveEventsFromGroup` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quadruple-aspects/quadruple-aspects.service.ts:73` |
| `QuintupleAspectsComposerService.findPentagramPattern` | 3 | `QuintupleAspectsComposerService.buildQuintileConnections`, `QuintupleAspectsComposerService.traversePentagramPath`, `QuintupleAspectsComposerService.countUniqueQuintilePairs` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quintuple-aspects/quintuple-aspects-composer.service.ts:255` |
| `QuintupleAspectsComposerService.processPentagramCombinations` | 3 | `QuintupleAspectsComposerService.findPentagramPattern`, `AspectCalculationSupportService.determineCompoundPhaseFromSnapshots`, `QuintupleAspectsComposerService.buildPentagramEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quintuple-aspects/quintuple-aspects-composer.service.ts:349` |
| `QuintupleAspectsService.detectProgressive` | 3 | `QuintupleAspectsComposerService.groupQuintupleEventsByKey`, `ProgressiveUtilitiesService.pairCompoundBoundaries`, `QuintupleAspectsComposerService.buildProgressiveQuintupleEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quintuple-aspects/quintuple-aspects.service.ts:50` |
| `SextupleAspectsComposerService.buildAspectConnectionMaps` | 3 | `SextupleAspectsComposerService.map(…)`, `SextupleAspectsComposerService.map(…)`, `SextupleAspectsComposerService.addConnection` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/sextuple-aspects/sextuple-aspects-composer.service.ts:64` |
| `SextupleAspectsComposerService.findHexagramPattern` | 3 | `SextupleAspectsComposerService.buildAspectConnectionMaps`, `SextupleAspectsComposerService.findGrandTrinePairs`, `SextupleAspectsComposerService.findValidHexagonArrangement` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/sextuple-aspects/sextuple-aspects-composer.service.ts:268` |
| `SextupleAspectsService.processHexagramCombinations` | 3 | `SextupleAspectsComposerService.findHexagramPattern`, `AspectCalculationSupportService.determineCompoundPhaseFromSnapshots`, `SextupleAspectsComposerService.buildHexagramEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/sextuple-aspects/sextuple-aspects.service.ts:68` |
| `SextupleAspectsService.detectProgressive` | 3 | `SextupleAspectsComposerService.groupSextupleEventsByKey`, `ProgressiveUtilitiesService.pairCompoundBoundaries`, `SextupleAspectsComposerService.buildProgressiveSextupleEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/sextuple-aspects/sextuple-aspects.service.ts:134` |
| `TripleAspectsComposerService.buildTripleAspectEvent` | 3 | `EphemerisConstantsService.bodyDisplayName`, `TripleAspectsComposerService.buildTripleAspectDescription`, `TripleAspectsComposerService.buildTripleAspectTags` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/triple-aspects/modules/triple-aspects-composer/triple-aspects-composer.service.ts:271` |
| `TripleAspectsComposerService.getProgressiveGroupKey` | 3 | `TripleAspectsComposerService.map(…)`, `TripleAspectsComposerService.filter(…)`, `TripleAspectsComposerService.find(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/triple-aspects/modules/triple-aspects-composer/triple-aspects-composer.service.ts:347` |
| `TripleAspectsComposerService.pairProgressiveGroup` | 3 | `TripleAspectsComposerService.getProgressiveGroupKey`, `ProgressiveUtilitiesService.pairCompoundBoundaries`, `TripleAspectsComposerService.flatMap(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/triple-aspects/modules/triple-aspects-composer/triple-aspects-composer.service.ts:379` |
| `TripleAspectsDetectorService.checkGrandTrineTriplet` | 3 | `TripleAspectsDetectorService.isGrandTrine`, `AspectCalculationSupportService.determineCompoundPhaseFromSnapshots`, `TripleAspectsComposerService.buildTripleAspectEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/triple-aspects/modules/triple-aspects-detector/triple-aspects-detector.service.ts:43` |
| `TripleAspectsDetectorService.checkTSquareFocalBody` | 3 | `TripleAspectsDetectorService.isTSquare`, `AspectCalculationSupportService.determineCompoundPhaseFromSnapshots`, `TripleAspectsComposerService.buildTripleAspectEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/triple-aspects/modules/triple-aspects-detector/triple-aspects-detector.service.ts:93` |
| `TripleAspectsDetectorService.checkYodApexBody` | 3 | `TripleAspectsDetectorService.isYod`, `AspectCalculationSupportService.determineCompoundPhaseFromSnapshots`, `TripleAspectsComposerService.buildTripleAspectEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/triple-aspects/modules/triple-aspects-detector/triple-aspects-detector.service.ts:144` |
| `TripleAspectsService.detectProgressive` | 3 | `TripleAspectsService.filter(…)`, `TripleAspectsService.groupBy(…)`, `TripleAspectsComposerService.pairProgressiveGroup` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/triple-aspects/triple-aspects.service.ts:114` |
| `AnnualSolarCycleEdgesService.detectPointAt` | 3 | `AnnualSolarCycleService.getAnnualSolarCycleEvents`, `EphemerisService.getBodyEphemeris`, `EphemerisService.getCoordinateEphemerisByBody` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/annual-solar-cycle-edges/annual-solar-cycle-edges.service.ts:59` |
| `AnnualSolarCycleEdgesService.getSunLongitude` | 3 | `EphemerisService.getCoordinateFromEphemeris`, `EphemerisService.getBodyEphemeris`, `EphemerisService.getCoordinateEphemerisByBody` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/annual-solar-cycle-edges/annual-solar-cycle-edges.service.ts:88` |
| `DeclinationAspectsEdgesService.findBoundariesAt` | 3 | `DeclinationAspectsEdgesService.getDeclinationsAt`, `DeclinationAspectsService.getOrbMargin`, `DeclinationAspectsEdgesService.findBoundary` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/declination-aspects-edges/declination-aspects-edges.service.ts:52` |
| `DeclinationAspectsEdgesService.findBoundary` | 3 | `BoundarySearchService.getLimit`, `BoundarySearchService.find`, `DeclinationAspectsService.buildEvent` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/declination-aspects-edges/declination-aspects-edges.service.ts:76` |
| `EclipsesEdgesService.detectOver` | 3 | `EphemerisService.computeAllEphemerides`, `EclipsesService.detect`, `EphemerisService.getBodyEphemeris` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/eclipses-edges/eclipses-edges.service.ts:49` |
| `MonthlyLunarCycleEdgesService.detectPhaseAt` | 3 | `EphemerisService.getCoordinateEphemerisByBody`, `MonthlyLunarCycleService.detect`, `EphemerisService.getBodyEphemeris` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/monthly-lunar-cycle-edges/monthly-lunar-cycle-edges.service.ts:59` |
| `PhasesEdgesService.getSeparation` | 3 | `EphemerisService.getCoordinateEphemerisByBody`, `MathService.getAngularSeparation`, `PhasesEdgesService.position` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/phases-edges/phases-edges.service.ts:192` |
| `PhasesEdgesService.getVisibility` | 3 | `EphemerisService.getCoordinateEphemerisByBody`, `MathService.normalizeDegrees`, `PhasesEdgesService.longitude` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/phases-edges/phases-edges.service.ts:222` |
| `TwilightsEdgesService.getTwilightBand` | 3 | `EphemerisService.getAzimuthElevationFromEphemeris`, `TwilightsEdgesService.getSunHorizon`, `TwilightsEdgesService.filter(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/twilights-edges/twilights-edges.service.ts:66` |
| `MetricExpressionsService.buildMetricExpressionTrees` | 3 | `MetricExpressionsService.map(…)`, `MetricExpressionsService.flatMap(…)`, `MetricExpressionsService.toSorted(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/metric-expressions/metric-expressions.service.ts:293` |
| `SkyfieldRowsService.parseStarCatalog` | 3 | `SkyfieldRowsService.splitCsvLine`, `SkyfieldRowsService.map(…)`, `SkyfieldRowsService.flatMap(…)` | `projects/caelundas/caelundas-cli/src/modules/skyfield/modules/skyfield-rows/skyfield-rows.service.ts:346` |
| `SkyfieldRowsService.flatMap(…)` | 3 | `SkyfieldRowsService.splitCsvLine`, `SkyfieldRowsService.readCatalogStar`, `SkyfieldRowsService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/skyfield/modules/skyfield-rows/skyfield-rows.service.ts:357` |
| `SkyfieldRowsService.traceConstellationEdges` | 3 | `SkyfieldRowsService.map(…)`, `SkyfieldRowsService.toSorted(…)`, `SkyfieldRowsService.groupEdges` | `projects/caelundas/caelundas-cli/src/modules/skyfield/modules/skyfield-rows/skyfield-rows.service.ts:372` |
| `AspectsUtilitiesService.flatMap(…)` | 2 | `AspectsUtilitiesService.map(…)`, `AspectsUtilitiesService.filter(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/aspects-utilities.service.ts:94` |
| `AspectsUtilitiesService.isPerfective` | 2 | `AspectsUtilitiesService.isSignedOffsetSignChange`, `AspectsUtilitiesService.isPerfectiveByUnsignedAngle` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/aspects-utilities.service.ts:230` |
| `AspectsUtilitiesService.getActiveAspectBodies` | 2 | `AspectsUtilitiesService.map(…)`, `AspectsUtilitiesService.scanUniqueBodyPairs` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/aspects-utilities.service.ts:289` |
| `AspectsUtilitiesService.anonymous` | 2 | `AspectsUtilitiesService.computeAngles`, `AspectsUtilitiesService.getAspectPhase` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/aspects-utilities.service.ts:341` |
| `EphemerisDownloadService.assertEphemerisFilesPresent` | 2 | `EphemerisDownloadService.findMissingEphemerisFiles`, `EphemerisFilesMissingError.constructor` | `projects/caelundas/caelundas-cli/src/modules/ephemeris-download/ephemeris-download.service.ts:75` |
| `EphemerisCoordinateService.computeBodyCoordinates` | 2 | `EphemerisConstantsService.getSwissEphemerisConstantForBody`, `EphemerisConstantsService.assertSwissEphemerisResult` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:62` |
| `EphemerisCoordinateService.computeRegularCalculatedPointCoordinate` | 2 | `EphemerisConstantsService.assertSwissEphemerisResult`, `MathService.normalizeDegrees` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:196` |
| `EphemerisHorizonService.computeAzimuthElevationForMinute` | 2 | `EphemerisCoordinateService.getTopocentricBodyCoordinates`, `EphemerisHorizonService.computeSemidiameter` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-horizon/ephemeris-horizon.service.ts:70` |
| `EphemerisAggregationService.computeNonCalculatedPointBodyMinutes` | 2 | `EphemerisTimeService.generateMinutes`, `EphemerisAggregationService.processNonCalculatedPointBodyMinute` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-aggregation/ephemeris-aggregation.service.ts:52` |
| `EphemerisService.constructor` | 2 | `initializeSwissEphemeris`, `EphemerisDownloadService.resolveEphemerisDirectory` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:41` |
| `EphemerisService.getCoordinateEphemerisByBody` | 2 | `EphemerisService.getBodyCoordinateEphemeris`, `EphemerisAggregationService.entriesToRecord` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:257` |
| `EphemerisService.getLongitudesWindow` | 2 | `EphemerisService.getCoordinateFromEphemeris`, `EphemerisService.getTimestamp` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:417` |
| `AspectCalculationSupportService.getLongitudesWindowForBody` | 2 | `EphemerisService.getBodyEphemeris`, `EphemerisService.getLongitudesWindow` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/aspect-calculation-support/aspect-calculation-support.service.ts:89` |
| `MajorAspectEventService.buildMajorAspectEvent` | 2 | `MajorAspectEventService.getMajorAspect`, `MajorAspectEventService.assembleMajorAspectEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/major-aspects/modules/major-aspect-event/major-aspect-event.service.ts:119` |
| `ProgressiveUtilitiesService.boundariesFor` | 2 | `ProgressiveUtilitiesService.uniqBy(…)`, `ProgressiveUtilitiesService.filter(…)` | `projects/caelundas/caelundas-cli/src/modules/progressive-utilities/progressive-utilities.service.ts:77` |
| `TagMapService.map(…)` | 2 | `TagMapService.bodyPaths`, `TagMapService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/tag-paths/modules/tag-map/tag-map.service.ts:212` |
| `TagMapService.map(…)` | 2 | `EphemerisConstantsService.bodyDisplayName`, `TagMapService.bodyPaths` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/tag-paths/modules/tag-map/tag-map.service.ts:235` |
| `TagPathsService.mappedPaths` | 2 | `TagPathsService.flatMap(…)`, `TagPathsService.flatMap(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/tag-paths/tag-paths.service.ts:83` |
| `TagPathsService.seasonSpanPaths` | 2 | `TagPathsService.find(…)`, `TagPathsService.some(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/tag-paths/tag-paths.service.ts:102` |
| `flatMap(…)` | 2 | `family`, `noted` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/tags/modules/tag-metadata/tag-metadata-aspects.constants.ts:89` |
| `flatMap(…)` | 2 | `family`, `noted` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/tags/modules/tag-metadata/tag-metadata-aspects.constants.ts:119` |
| `TagMetadataService.flatMap(…)` | 2 | `TagMetadataService.fieldsOf`, `TagMetadataService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/tags/modules/tag-metadata/tag-metadata.service.ts:51` |
| `TagMetadataService.bodyNote` | 2 | `EphemerisConstantsService.bodyDisplayName`, `TagMetadataService.find(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/tags/modules/tag-metadata/tag-metadata.service.ts:74` |
| `TagMetadataService.bodyValues` | 2 | `TagMetadataService.map(…)`, `TagMetadataService.filter(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/tags/modules/tag-metadata/tag-metadata.service.ts:86` |
| `TagMetadataService.map(…)` | 2 | `EphemerisConstantsService.bodyDisplayName`, `TagMetadataService.bodyNote` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/tags/modules/tag-metadata/tag-metadata.service.ts:89` |
| `TagMetadataService.focalValues` | 2 | `TagMetadataService.map(…)`, `TagMetadataService.filter(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/tags/modules/tag-metadata/tag-metadata.service.ts:128` |
| `TagsService.claimSlug` | 2 | `tagSlug`, `TagPathsService.tagNodeKey` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/tags/tags.service.ts:43` |
| `CalendarEventsService.writeRows` | 2 | `CalendarEventsService.mapWrittenIds`, `CalendarEventsService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/calendar-events.service.ts:120` |
| `CalendarEventsService.transaction(…)` | 2 | `TagsService.resolve`, `TagMetadataService.knownTagPaths` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/calendar-events.service.ts:219` |
| `BoundarySearchService.clip` | 2 | `BoundarySearchService.getLimit`, `BoundarySearchService.bound` | `projects/caelundas/caelundas-cli/src/modules/boundary-search/boundary-search.service.ts:102` |
| `BoundarySearchService.find` | 2 | `BoundarySearchService.read`, `BoundarySearchService.narrow` | `projects/caelundas/caelundas-cli/src/modules/boundary-search/boundary-search.service.ts:124` |
| `BoundarySearchService.findBeyondLimit` | 2 | `BoundarySearchService.find`, `BoundarySearchService.getLimit` | `projects/caelundas/caelundas-cli/src/modules/boundary-search/boundary-search.service.ts:164` |
| `BoundarySearchService.withEdgeEvents` | 2 | `BoundarySearchService.map(…)`, `BoundarySearchService.filter(…)` | `projects/caelundas/caelundas-cli/src/modules/boundary-search/boundary-search.service.ts:234` |
| `AspectEdgesService.find(…)` | 2 | `AspectEdgesService.parseBoundary`, `AspectEdgesService.keyOf` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspect-edges/aspect-edges.service.ts:88` |
| `AspectEdgesService.completeGroup` | 2 | `AspectEdgesService.toSorted(…)`, `AspectEdgesService.flatMap(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspect-edges/aspect-edges.service.ts:159` |
| `AspectEdgesService.flatMap(…)` | 2 | `AspectEdgesService.findEdge`, `AspectEdgesService.buildBoundaryEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspect-edges/aspect-edges.service.ts:174` |
| `AspectEdgesService.getBodies` | 2 | `AspectEdgesService.filter(…)`, `AspectEdgesService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspect-edges/aspect-edges.service.ts:270` |
| `AspectEdgesService.longitude` | 2 | `EphemerisService.getCoordinateFromEphemeris`, `EphemerisService.getBodyEphemeris` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspect-edges/aspect-edges.service.ts:301` |
| `AspectEdgesService.groupBoundaries` | 2 | `AspectEdgesService.keyOf`, `AspectEdgesService.parseBoundary` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspect-edges/aspect-edges.service.ts:331` |
| `AspectsService.applyEventToMap` | 2 | `AspectsService.parseSimpleAspectEvent`, `AspectsService.makeKey` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/aspects.service.ts:62` |
| `AspectsService.completeCompounds` | 2 | `AspectsService.detectCompoundEdges`, `AspectEdgesService.findJoins` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/aspects.service.ts:82` |
| `AspectEventFormattingService.assembleSimpleAspectEvent` | 2 | `EphemerisConstantsService.bodyDisplayName`, `AspectEventFormattingService.resolveAspectPhaseDetails` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/aspect-event-formatting/aspect-event-formatting.service.ts:69` |
| `AspectEventFormattingService.buildProgressiveCompoundEvent` | 2 | `AspectEventFormattingService.spanTitle`, `AspectEventFormattingService.filter(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/aspect-event-formatting/aspect-event-formatting.service.ts:132` |
| `DeclinationAspectsService.constructor` | 2 | `DeclinationAspectsService.flatMap(…)`, `MathService.getCombinations` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/declination-aspects/declination-aspects.service.ts:35` |
| `DeclinationAspectsService.detect` | 2 | `DeclinationAspectsService.map(…)`, `DeclinationAspectsService.flatMap(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/declination-aspects/declination-aspects.service.ts:118` |
| `DeclinationAspectsService.getDeclinations` | 2 | `EphemerisCoordinateService.getTrueObliquity`, `DeclinationAspectsService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/declination-aspects/declination-aspects.service.ts:191` |
| `DailyCyclesService.getWindows` | 2 | `DailyCyclesBuilderService.getHorizonClearanceWindow`, `DailyCyclesBuilderService.getElevationWindow` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles.service.ts:108` |
| `DailyCyclesService.detect` | 2 | `DailyCyclesService.getDailySolarCycleEvents`, `DailyCyclesService.getDailyLunarCycleEvents` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles.service.ts:227` |
| `DailyCyclesService.flatMap(…)` | 2 | `DailyCyclesBuilderService.getMoonUpDurationEvent`, `DailyCyclesBuilderService.getMoonDownDurationEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles.service.ts:255` |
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
| `SignTransitsService.getSignAt` | 2 | `SignTransitsService.signOf`, `SignTransitsService.getZoneAt` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/modules/sign-transits/sign-transits.service.ts:137` |
| `IngressStaysService.buildDecanStay` | 2 | `IngressStaysService.pickZone`, `EphemerisConstantsService.bodyDisplayName` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/modules/ingress-stays/ingress-stays.service.ts:54` |
| `IngressStaysService.buildHalfStay` | 2 | `IngressStaysService.pickZone`, `EphemerisConstantsService.bodyDisplayName` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/modules/ingress-stays/ingress-stays.service.ts:79` |
| `IngressStaysService.map(…)` | 2 | `IngressStaysService.buildDecanStay`, `IngressStaysService.buildHalfStay` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/modules/ingress-stays/ingress-stays.service.ts:188` |
| `IngressesComposerService.buildPeakIngressEvent` | 2 | `IngressesComposerService.getSign`, `EphemerisConstantsService.bodyDisplayName` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/modules/ingresses-composer/ingresses-composer.service.ts:137` |
| `IngressesComposerService.buildProgressiveSpansForBody` | 2 | `IngressesComposerService.sortBy(…)`, `IngressesComposerService.getSignIngressDurationEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/modules/ingresses-composer/ingresses-composer.service.ts:178` |
| `IngressesComposerService.buildSignIngressEvent` | 2 | `IngressesComposerService.buildSignEntryEvent`, `IngressesComposerService.getSign` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/modules/ingresses-composer/ingresses-composer.service.ts:230` |
| `IngressesComposerService.resolveDecan` | 2 | `IngressesComposerService.getDecan`, `EphemerisConstantsService.isDecan` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/modules/ingresses-composer/ingresses-composer.service.ts:430` |
| `IngressesService.flatMap(…)` | 2 | `IngressesService.buildWindowSpansForBody`, `EphemerisConstantsService.bodyDisplayName` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/ingresses.service.ts:196` |
| `MonthlyLunarCycleService.getLunarPhases` | 2 | `MonthlyLunarCycleService.getElongationWindow`, `MonthlyLunarCycleService.filter(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/monthly-lunar-cycle/monthly-lunar-cycle.service.ts:176` |
| `MonthlyLunarCycleService.detect` | 2 | `MonthlyLunarCycleService.map(…)`, `MonthlyLunarCycleService.getLunarPhases` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/monthly-lunar-cycle/monthly-lunar-cycle.service.ts:271` |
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
| `MartianPhaseService.getMartianPhaseEvents` | 2 | `PhaseCalculationService.gatherPhaseParameters`, `MartianPhaseService.detectMartianPhases` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/phases/modules/martian-phase/martian-phase.service.ts:114` |
| `MercurianPhaseService.getMercurianPhaseProgressiveEvents` | 2 | `MercurianPhaseService.getMercurianMorningProgressiveEvents`, `MercurianPhaseService.getMercurianEveningProgressiveEvents` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/phases/modules/mercurian-phase/mercurian-phase.service.ts:222` |
| `VenusianPhaseService.getVenusianPhaseProgressiveEvents` | 2 | `VenusianPhaseService.getVenusianMorningProgressiveEvents`, `VenusianPhaseService.getVenusianEveningProgressiveEvents` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/phases/modules/venusian-phase/venusian-phase.service.ts:233` |
| `RetrogradesService.detectBodyStations` | 2 | `RetrogradesService.map(…)`, `RetrogradesService.getStationDirections` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/retrogrades/retrogrades.service.ts:67` |
| `RetrogradesService.getEdgeStations` | 2 | `RetrogradesService.findStation`, `RetrogradesService.flatMap(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/retrogrades/retrogrades.service.ts:142` |
| `RetrogradesService.beside` | 2 | `MathService.normalizeForComparison`, `RetrogradesService.longitudeAt` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/retrogrades/retrogrades.service.ts:250` |
| `RetrogradesService.isDirect` | 2 | `RetrogradesService.every(…)`, `RetrogradesService.every(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/retrogrades/retrogrades.service.ts:303` |
| `RetrogradesService.isRetrograde` | 2 | `RetrogradesService.every(…)`, `RetrogradesService.every(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/retrogrades/retrogrades.service.ts:333` |
| `RetrogradesService.detect` | 2 | `EphemerisService.getBodyEphemeris`, `RetrogradesService.detectBodyStations` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/retrogrades/retrogrades.service.ts:451` |
| `RetrogradesService.detectProgressive` | 2 | `RetrogradesService.filter(…)`, `RetrogradesService.flatMap(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/retrogrades/retrogrades.service.ts:475` |
| `TwilightsComposerService.pairAndBuild` | 2 | `ProgressiveUtilitiesService.pairProgressiveEvents`, `TwilightsComposerService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/modules/twilights-composer/twilights-composer.service.ts:113` |
| `TwilightsDetectorService.buildTwilightTransitionEvents` | 2 | `TwilightsDetectorService.buildDawnEvents`, `TwilightsDetectorService.buildDuskEvents` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/modules/twilights-detector/twilights-detector.service.ts:84` |
| `TwilightsService.detect` | 2 | `TwilightsDetectorService.getSunElevations`, `TwilightsDetectorService.buildTwilightTransitionEvents` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/twilights.service.ts:118` |
| `PerfectiveService.detectByDay` | 2 | `DatetimeService.generateDates`, `PerfectiveService.detectDayEvents` | `projects/caelundas/caelundas-cli/src/modules/perfective/perfective.service.ts:229` |
| `ProgressiveService.collectEdges` | 2 | `ProgressiveService.isInstant`, `ProgressiveService.hasAnyTag` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/progressive.service.ts:69` |
| `DetectEventsCommand.storeBoundaries` | 2 | `ProgressiveService.tagSpanBoundaries`, `DetectEventsCommand.storeInChunks` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/detect-events.command.ts:58` |
| `AspectGraphService.findBodiesWithAspectTo` | 2 | `AspectGraphService.map(…)`, `AspectGraphService.filter(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/aspect-graph/aspect-graph.service.ts:47` |
| `MinorAspectsService.buildMinorAspectEvent` | 2 | `MinorAspectsService.getMinorAspect`, `MinorAspectsEventService.assembleMinorAspectEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/minor-aspects/minor-aspects.service.ts:126` |
| `MinorAspectsComposerService.assembleMinorAspectEvent` | 2 | `EphemerisConstantsService.bodyDisplayName`, `MinorAspectsComposerService.resolvePhaseDetails` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/minor-aspects/modules/minor-aspects-composer/minor-aspects-composer.service.ts:56` |
| `MinorAspectsComposerService.buildGroupKey` | 2 | `MinorAspectsComposerService.filter(…)`, `MinorAspectsComposerService.find(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/minor-aspects/modules/minor-aspects-composer/minor-aspects-composer.service.ts:97` |
| `MinorAspectsComposerService.castAspectComponentsToTypes` | 2 | `AspectsUtilitiesService.isMinorAspectName`, `EphemerisConstantsService.isBody` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/minor-aspects/modules/minor-aspects-composer/minor-aspects-composer.service.ts:119` |
| `SpecialtyAspectsComposerService.extractAspectBodiesFromTags` | 2 | `SpecialtyAspectsComposerService.filter(…)`, `SpecialtyAspectsComposerService.find(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/specialty-aspects/modules/specialty-aspects-composer/specialty-aspects-composer.service.ts:87` |
| `SpecialtyAspectsComposerService.extractTypedAspectValues` | 2 | `AspectsUtilitiesService.isSpecialtyAspectName`, `EphemerisConstantsService.isBody` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/specialty-aspects/modules/specialty-aspects-composer/specialty-aspects-composer.service.ts:117` |
| `SpecialtyAspectsComposerService.getSpecialtyAspectProgressiveEvent` | 2 | `SpecialtyAspectsComposerService.extractAspectBodiesFromTags`, `SpecialtyAspectsComposerService.extractTypedAspectValues` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/specialty-aspects/modules/specialty-aspects-composer/specialty-aspects-composer.service.ts:161` |
| `SpecialtyAspectsComposerService.specialtyAspectGroupKey` | 2 | `SpecialtyAspectsComposerService.filter(…)`, `SpecialtyAspectsComposerService.find(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/specialty-aspects/modules/specialty-aspects-composer/specialty-aspects-composer.service.ts:228` |
| `SpecialtyAspectsService.detectBodyPairEvent` | 2 | `SpecialtyAspectsService.detectBodyPairLongitudes`, `SpecialtyAspectsService.buildSpecialtyAspectEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/specialty-aspects/specialty-aspects.service.ts:65` |
| `SpecialtyAspectsService.detectBodyPairLongitudes` | 2 | `SpecialtyAspectsEventService.getBodyLongitudesWindow`, `EphemerisService.getBodyEphemeris` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/specialty-aspects/specialty-aspects.service.ts:102` |
| `SpecialtyAspectsService.buildSpecialtyAspectEvent` | 2 | `SpecialtyAspectsService.getSpecialtyAspect`, `SpecialtyAspectsEventService.assembleSpecialtyAspectEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/specialty-aspects/specialty-aspects.service.ts:154` |
| `SpecialtyAspectsService.getLongitudesWindow` | 2 | `SpecialtyAspectsEventService.getBodyLongitudesWindow`, `EphemerisService.getBodyEphemeris` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/specialty-aspects/specialty-aspects.service.ts:211` |
| `CompoundShapesService.placementKey` | 2 | `CompoundShapesService.filter(…)`, `AspectGraphService.canonicalBodyOrder` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/compound-shapes/compound-shapes.service.ts:94` |
| `CompoundShapesService.flatMap(…)` | 2 | `CompoundShapesService.flatMap(…)`, `CompoundShapesService.placementsOf` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/compound-shapes/compound-shapes.service.ts:164` |
| `CompoundShapesService.flatMap(…)` | 2 | `AspectCalculationSupportService.determineCompoundPhaseFromSnapshots`, `AspectGraphService.canonicalBodyOrder` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/compound-shapes/compound-shapes.service.ts:165` |
| `CompoundShapesService.checkPatternExists` | 2 | `CompoundShapesService.holdsUpTo`, `CompoundShapesService.buildAdjacency` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/compound-shapes/compound-shapes.service.ts:168` |
| `CompoundShapesService.matchShape` | 2 | `CompoundShapesService.placementsOf`, `CompoundShapesService.buildAdjacency` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/compound-shapes/compound-shapes.service.ts:199` |
| `QuadrupleAspectsBaseService.buildProgressiveEvent` | 2 | `QuadrupleAspectsBaseService.filter(…)`, `AspectEventFormattingService.spanTitle` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quadruple-aspects/modules/quadruple-aspects-base/quadruple-aspects-base.service.ts:63` |
| `QuadrupleAspectsBaseService.findGrandTrines` | 2 | `QuadrupleAspectsBaseService.checkTrineTriple`, `AspectGraphService.canonicalBodyOrder` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quadruple-aspects/modules/quadruple-aspects-base/quadruple-aspects-base.service.ts:257` |
| `QuadrupleAspectsBaseService.makeProgressiveGroupKey` | 2 | `QuadrupleAspectsBaseService.filter(…)`, `QuadrupleAspectsBaseService.find(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quadruple-aspects/modules/quadruple-aspects-base/quadruple-aspects-base.service.ts:380` |
| `QuadrupleAspectsBaseService.verifyGrandCrossSquares` | 2 | `QuadrupleAspectsBaseService.filter(…)`, `QuadrupleAspectsBaseService.haveAspect` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quadruple-aspects/modules/quadruple-aspects-base/quadruple-aspects-base.service.ts:440` |
| `QuadrupleAspectsComposerService.collectKiteEventsForGrandTrine` | 2 | `QuadrupleAspectsComposerService.filter(…)`, `QuadrupleAspectsComposerService.tryBuildKite` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quadruple-aspects/modules/quadruple-aspects-composer/quadruple-aspects-composer.service.ts:76` |
| `QuadrupleAspectsComposerService.resolveGrandCrossEvent` | 2 | `AspectCalculationSupportService.determineCompoundPhaseFromSnapshots`, `QuadrupleAspectsBaseService.getQuadrupleAspectEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quadruple-aspects/modules/quadruple-aspects-composer/quadruple-aspects-composer.service.ts:231` |
| `QuadrupleAspectsComposerService.resolveKiteEvent` | 2 | `AspectCalculationSupportService.determineCompoundPhaseFromSnapshots`, `QuadrupleAspectsBaseService.getQuadrupleAspectEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quadruple-aspects/modules/quadruple-aspects-composer/quadruple-aspects-composer.service.ts:273` |
| `QuintupleAspectsComposerService.buildQuintupleEventFromParameters` | 2 | `QuintupleAspectsComposerService.buildQuintupleAspectSummary`, `QuintupleAspectsComposerService.buildQuintupleAspectTags` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quintuple-aspects/quintuple-aspects-composer.service.ts:158` |
| `QuintupleAspectsComposerService.countUniqueQuintilePairs` | 2 | `QuintupleAspectsComposerService.map(…)`, `QuintupleAspectsComposerService.filter(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quintuple-aspects/quintuple-aspects-composer.service.ts:231` |
| `QuintupleAspectsComposerService.groupQuintupleEventsByKey` | 2 | `QuintupleAspectsComposerService.filter(…)`, `QuintupleAspectsComposerService.groupBy(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quintuple-aspects/quintuple-aspects-composer.service.ts:326` |
| `QuintupleAspectsComposerService.groupBy(…)` | 2 | `QuintupleAspectsComposerService.filter(…)`, `QuintupleAspectsComposerService.find(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quintuple-aspects/quintuple-aspects-composer.service.ts:333` |
| `SextupleAspectsComposerService.buildSextupleEventFromParameters` | 2 | `SextupleAspectsComposerService.buildSextupleAspectSummary`, `SextupleAspectsComposerService.buildSextupleAspectTags` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/sextuple-aspects/sextuple-aspects-composer.service.ts:173` |
| `SextupleAspectsComposerService.findGrandTrinePairs` | 2 | `SextupleAspectsComposerService.getGrandTrineNeighbors`, `SextupleAspectsComposerService.forEach(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/sextuple-aspects/sextuple-aspects-composer.service.ts:241` |
| `SextupleAspectsComposerService.groupSextupleEventsByKey` | 2 | `SextupleAspectsComposerService.filter(…)`, `SextupleAspectsComposerService.groupBy(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/sextuple-aspects/sextuple-aspects-composer.service.ts:385` |
| `SextupleAspectsComposerService.groupBy(…)` | 2 | `SextupleAspectsComposerService.filter(…)`, `SextupleAspectsComposerService.find(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/sextuple-aspects/sextuple-aspects-composer.service.ts:392` |
| `SextupleAspectsService.pruneHexagramCandidates` | 2 | `SextupleAspectsService.map(…)`, `SextupleAspectsService.filter(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/sextuple-aspects/sextuple-aspects.service.ts:160` |
| `StelliumService.createStelliumEvent` | 2 | `StelliumService.map(…)`, `StelliumService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/stellium/stellium.service.ts:107` |
| `StelliumService.missingFrom` | 2 | `StelliumService.map(…)`, `StelliumService.filter(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/stellium/stellium.service.ts:233` |
| `StelliumService.stelliumGroupKey` | 2 | `StelliumService.filter(…)`, `StelliumService.find(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/stellium/stellium.service.ts:245` |
| `TripleAspectsComposerService.buildProgressiveEvent` | 2 | `TripleAspectsComposerService.buildProgressiveBodiesMeta`, `TripleAspectsComposerService.filter(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/triple-aspects/modules/triple-aspects-composer/triple-aspects-composer.service.ts:207` |
| `TripleAspectsComposerService.buildShapeEvents` | 2 | `TripleAspectsComposerService.filter(…)`, `TripleAspectsComposerService.buildTripleAspectEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/triple-aspects/modules/triple-aspects-composer/triple-aspects-composer.service.ts:244` |
| `TripleAspectsComposerService.flatMap(…)` | 2 | `TripleAspectsComposerService.find(…)`, `TripleAspectsComposerService.buildProgressiveEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/triple-aspects/modules/triple-aspects-composer/triple-aspects-composer.service.ts:389` |
| `TripleAspectsService.findBodiesWithAspectTo` | 2 | `TripleAspectsService.map(…)`, `TripleAspectsService.filter(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/triple-aspects/triple-aspects.service.ts:38` |
| `AnnualSolarCycleEdgesService.detectApsisAt` | 2 | `AnnualSolarCycleService.getSolarApsisEvents`, `AnnualSolarCycleEdgesService.getSunDistance` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/annual-solar-cycle-edges/annual-solar-cycle-edges.service.ts:51` |
| `AnnualSolarCycleEdgesService.getSunDistance` | 2 | `EphemerisService.getBodyEphemeris`, `EphemerisService.getDistanceEphemerisByBody` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/annual-solar-cycle-edges/annual-solar-cycle-edges.service.ts:75` |
| `AnnualSolarCycleEdgesService.findEdgeEvents` | 2 | `AnnualSolarCycleEdgesService.flatMap(…)`, `BoundarySearchService.findEdgeEvents` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/annual-solar-cycle-edges/annual-solar-cycle-edges.service.ts:110` |
| `AnnualSolarCycleEdgesService.stateAt` | 2 | `EphemerisService.getDistanceSpeedFromEphemeris`, `AnnualSolarCycleEdgesService.getSunDistance` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/annual-solar-cycle-edges/annual-solar-cycle-edges.service.ts:134` |
| `DailyCyclesEdgesService.getMoonHorizon` | 2 | `EphemerisService.getBodyEphemeris`, `EphemerisService.getAzimuthElevationEphemerisByBody` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/daily-cycles-edges/daily-cycles-edges.service.ts:47` |
| `DailyCyclesEdgesService.detectAt` | 2 | `DailyCyclesService.getDailyLunarCycleEvents`, `DailyCyclesEdgesService.getMoonHorizon` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/daily-cycles-edges/daily-cycles-edges.service.ts:71` |
| `DailyCyclesEdgesService.stateAt` | 2 | `DailyCyclesBuilderService.getHorizonClearanceWindow`, `DailyCyclesEdgesService.getMoonHorizon` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/daily-cycles-edges/daily-cycles-edges.service.ts:78` |
| `DeclinationAspectsEdgesService.measure` | 2 | `DeclinationAspectsService.getOrbMargin`, `DeclinationAspectsEdgesService.getDeclinationsAt` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/declination-aspects-edges/declination-aspects-edges.service.ts:94` |
| `DeclinationAspectsEdgesService.getDeclinationsAt` | 2 | `DeclinationAspectsService.getDeclinations`, `EphemerisService.getCoordinateEphemerisByBody` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/declination-aspects-edges/declination-aspects-edges.service.ts:112` |
| `MonthlyLunarCycleEdgesService.detectApsisAt` | 2 | `MonthlyLunarCycleEdgesService.getMoonDistance`, `MonthlyLunarCycleService.detectApsides` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/monthly-lunar-cycle-edges/monthly-lunar-cycle-edges.service.ts:49` |
| `MonthlyLunarCycleEdgesService.getElongation` | 2 | `EphemerisService.getCoordinateEphemerisByBody`, `MonthlyLunarCycleEdgesService.longitude` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/monthly-lunar-cycle-edges/monthly-lunar-cycle-edges.service.ts:84` |
| `MonthlyLunarCycleEdgesService.longitude` | 2 | `EphemerisService.getCoordinateFromEphemeris`, `EphemerisService.getBodyEphemeris` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/monthly-lunar-cycle-edges/monthly-lunar-cycle-edges.service.ts:92` |
| `MonthlyLunarCycleEdgesService.getMoonDistance` | 2 | `EphemerisService.getBodyEphemeris`, `EphemerisService.getDistanceEphemerisByBody` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/monthly-lunar-cycle-edges/monthly-lunar-cycle-edges.service.ts:106` |
| `MonthlyLunarCycleEdgesService.stateAt` | 2 | `EphemerisService.getDistanceSpeedFromEphemeris`, `MonthlyLunarCycleEdgesService.getMoonDistance` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/monthly-lunar-cycle-edges/monthly-lunar-cycle-edges.service.ts:135` |
| `PhasesEdgesService.position` | 2 | `EphemerisService.getCoordinateFromEphemeris`, `EphemerisService.getBodyEphemeris` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/phases-edges/phases-edges.service.ts:199` |
| `PhasesEdgesService.longitude` | 2 | `EphemerisService.getCoordinateFromEphemeris`, `EphemerisService.getBodyEphemeris` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/phases-edges/phases-edges.service.ts:229` |
| `PhasesEdgesService.flatMap(…)` | 2 | `BoundarySearchService.findEdgeEvents`, `PhasesEdgesService.flatMap(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/phases-edges/phases-edges.service.ts:254` |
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
| `EphemerisConstantsService.map(…)` | 1 | `EphemerisConstantsService.bodyDisplayName` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-constants/ephemeris-constants.service.ts:43` |
| `EphemerisConstantsService.assertSwissEphemerisResult` | 1 | `EphemerisUnavailableError.constructor` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-constants/ephemeris-constants.service.ts:63` |
| `MathService.getAngle` | 1 | `MathService.normalizeDegrees` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/math/math.service.ts:63` |
| `MathService.getCombinations` | 1 | `MathService.combine` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/math/math.service.ts:99` |
| `MathService.getPrecessedEclipticPosition` | 1 | `MathService.normalizeDegrees` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/math/math.service.ts:148` |
| `map(…)` | 1 | `filter(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/aspects.constants.ts:240` |
| `filter(…)` | 1 | `isTrackedTier` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/aspects.constants.ts:244` |
| `AspectsUtilitiesService.listTrackedPairs` | 1 | `AspectsUtilitiesService.flatMap(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/aspects-utilities.service.ts:89` |
| `AspectsUtilitiesService.filter(…)` | 1 | `AspectsUtilitiesService.isTrackedAspectPair` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/aspects-utilities.service.ts:97` |
| `AspectsUtilitiesService.scanUniqueBodyPairs` | 1 | `AspectsUtilitiesService.listTrackedPairs` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/aspects-utilities.service.ts:109` |
| `AspectsUtilitiesService.scanUniqueBodyPairsAtMinute` | 1 | `AspectsUtilitiesService.scanUniqueBodyPairs` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/aspects-utilities.service.ts:129` |
| `AspectsUtilitiesService.computeAngles` | 1 | `MathService.getAngle` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/aspects-utilities.service.ts:161` |
| `AspectsUtilitiesService.getAspectPhase` | 1 | `AspectsUtilitiesService.isPerfective` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/aspects-utilities.service.ts:190` |
| `AspectsUtilitiesService.getSignedOffset` | 1 | `MathService.normalizeDegrees` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/aspects-utilities.service.ts:216` |
| `AspectsUtilitiesService.isSignedOffsetSignChange` | 1 | `AspectsUtilitiesService.getSignedOffset` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/aspects-utilities.service.ts:262` |
| `AspectsUtilitiesService.getValue` | 1 | `AspectsUtilitiesService.find(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/aspects-utilities.service.ts:316` |
| `AspectsUtilitiesService.find(…)` | 1 | `AspectsUtilitiesService.every(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/aspects-utilities.service.ts:320` |
| `AspectsUtilitiesService.every(…)` | 1 | `AspectsUtilitiesService.isAspect` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/aspects-utilities.service.ts:321` |
| `AspectsUtilitiesService.getOrbMargin` | 1 | `MathService.getAngle` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/aspects-utilities.service.ts:357` |
| `AspectsUtilitiesService.isAspect` | 1 | `MathService.getAngle` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/aspects-utilities.service.ts:371` |
| `EphemerisDownloadService.findMissingEphemerisFiles` | 1 | `EphemerisDownloadService.filter(…)` | `projects/caelundas/caelundas-cli/src/modules/ephemeris-download/ephemeris-download.service.ts:114` |
| `EphemerisDownloadService.filter(…)` | 1 | `EphemerisDownloadService.isEphemerisFilePresent` | `projects/caelundas/caelundas-cli/src/modules/ephemeris-download/ephemeris-download.service.ts:116` |
| `EphemerisCoordinateService.computeDeepSkyCoordinate` | 1 | `MathService.getPrecessedEclipticPosition` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:120` |
| `EphemerisCoordinateService.computeLunarPerigeeCoordinate` | 1 | `MathService.normalizeDegrees` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:133` |
| `EphemerisCoordinateService.computeOrbitalPointCoordinate` | 1 | `MathService.normalizeDegrees` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:156` |
| `EphemerisCoordinateService.computeBodyCoordinate` | 1 | `EphemerisCoordinateService.getBodyCoordinatesWithDistance` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:234` |
| `EphemerisCoordinateService.getBodyCoordinatesWithDistance` | 1 | `EphemerisCoordinateService.computeBodyCoordinates` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:298` |
| `EphemerisCoordinateService.getTopocentricBodyCoordinates` | 1 | `EphemerisCoordinateService.computeBodyCoordinates` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:314` |
| `EphemerisCoordinateService.getTrueObliquity` | 1 | `EphemerisTimeService.dateToJulianDays` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service.ts:335` |
| `EphemerisPhenomenaService.computePhenoForBodyMinute` | 1 | `EphemerisConstantsService.assertSwissEphemerisResult` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-phenomena/ephemeris-phenomena.service.ts:87` |
| `EphemerisPhenomenaService.computePhenoForMinute` | 1 | `EphemerisPhenomenaService.computePhenoForBodyMinute` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-phenomena/ephemeris-phenomena.service.ts:124` |
| `EphemerisAggregationService.entriesToEphemerides` | 1 | `EphemerisAggregationService.entriesToRecord` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/modules/ephemeris-aggregation/ephemeris-aggregation.service.ts:241` |
| `EphemerisService.getTimestamp` | 1 | `EphemerisTimeService.toEphemerisTimestamp` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:144` |
| `EphemerisService.getEphemerides` | 1 | `EphemerisService.computeAllEphemerides` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:351` |
| `EphemerisService.verifyFiles` | 1 | `EphemerisDownloadService.assertEphemerisFilesPresent` | `projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.service.ts:481` |
| `AspectCalculationSupportService.determineCompoundPhaseFromSnapshots` | 1 | `AspectCalculationSupportService.filterByBodies` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/aspect-calculation-support/aspect-calculation-support.service.ts:47` |
| `AspectCalculationSupportService.filterByBodies` | 1 | `AspectCalculationSupportService.filter(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/aspect-calculation-support/aspect-calculation-support.service.ts:62` |
| `ProgressiveAspectService.map(…)` | 1 | `EphemerisConstantsService.bodyDisplayName` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/progressive-aspect/progressive-aspect.service.ts:47` |
| `ProgressiveAspectService.buildSimpleAspectFamilyProgressiveEvents` | 1 | `ProgressiveAspectService.buildProgressiveAspectEvents` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/progressive-aspect/progressive-aspect.service.ts:141` |
| `ProgressiveAspectService.createSimpleAspectProgressiveEvent` | 1 | `ProgressiveAspectService.extractTypedAspectParts` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/progressive-aspect/progressive-aspect.service.ts:181` |
| `ProgressiveAspectService.map(…)` | 1 | `EphemerisConstantsService.bodyDisplayName` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/progressive-aspect/progressive-aspect.service.ts:244` |
| `ProgressiveAspectService.extractTypedAspectPartsOrThrow` | 1 | `ProgressiveAspectService.extractTypedAspectParts` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/progressive-aspect/progressive-aspect.service.ts:286` |
| `MajorAspectEventService.assembleMajorAspectEvent` | 1 | `MajorAspectEventService.buildAspectEventParts` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/major-aspects/modules/major-aspect-event/major-aspect-event.service.ts:50` |
| `MajorAspectEventService.buildAspectEventParts` | 1 | `EphemerisConstantsService.bodyDisplayName` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/major-aspects/modules/major-aspect-event/major-aspect-event.service.ts:80` |
| `MajorAspectEventService.getMajorAspect` | 1 | `AspectsUtilitiesService.isAspect` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/major-aspects/modules/major-aspect-event/major-aspect-event.service.ts:154` |
| `ProgressiveUtilitiesService.pairInStartOrder` | 1 | `ProgressiveUtilitiesService.byStart` | `projects/caelundas/caelundas-cli/src/modules/progressive-utilities/progressive-utilities.service.ts:33` |
| `ProgressiveUtilitiesService.pairProgressiveEvents` | 1 | `ProgressiveUtilitiesService.pairInStartOrder` | `projects/caelundas/caelundas-cli/src/modules/progressive-utilities/progressive-utilities.service.ts:96` |
| `MajorAspectProgressiveService.getAspectGroupKey` | 1 | `ProgressiveAspectService.buildAspectGroupKeyFromTags` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/major-aspects/modules/major-aspect-progressive/major-aspect-progressive.service.ts:39` |
| `MajorAspectProgressiveService.getMajorAspectProgressiveEvent` | 1 | `ProgressiveAspectService.createSimpleAspectProgressiveEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/major-aspects/modules/major-aspect-progressive/major-aspect-progressive.service.ts:50` |
| `MajorAspectProgressiveService.isAspect` | 1 | `AspectsUtilitiesService.isMajorAspectName` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/major-aspects/modules/major-aspect-progressive/major-aspect-progressive.service.ts:60` |
| `MajorAspectProgressiveService.isBody` | 1 | `EphemerisConstantsService.isBody` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/major-aspects/modules/major-aspect-progressive/major-aspect-progressive.service.ts:62` |
| `MajorAspectProgressiveService.castAspectPartsToTypes` | 1 | `ProgressiveAspectService.extractTypedAspectPartsOrThrow` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/major-aspects/modules/major-aspect-progressive/major-aspect-progressive.service.ts:72` |
| `MajorAspectProgressiveService.isAspect` | 1 | `AspectsUtilitiesService.isMajorAspectName` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/major-aspects/modules/major-aspect-progressive/major-aspect-progressive.service.ts:83` |
| `MajorAspectProgressiveService.isBody` | 1 | `EphemerisConstantsService.isBody` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/major-aspects/modules/major-aspect-progressive/major-aspect-progressive.service.ts:85` |
| `MajorAspectProgressiveService.detectProgressive` | 1 | `ProgressiveAspectService.buildSimpleAspectFamilyProgressiveEvents` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/major-aspects/modules/major-aspect-progressive/major-aspect-progressive.service.ts:100` |
| `MajorAspectProgressiveService.getAspectGroupKey` | 1 | `MajorAspectProgressiveService.getAspectGroupKey` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/major-aspects/modules/major-aspect-progressive/major-aspect-progressive.service.ts:105` |
| `MajorAspectProgressiveService.getProgressiveEvent` | 1 | `MajorAspectProgressiveService.getMajorAspectProgressiveEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/major-aspects/modules/major-aspect-progressive/major-aspect-progressive.service.ts:106` |
| `MajorAspectProgressiveService.pairProgressiveEvents` | 1 | `ProgressiveUtilitiesService.pairProgressiveEvents` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/major-aspects/modules/major-aspect-progressive/major-aspect-progressive.service.ts:108` |
| `MajorAspectProgressiveService.processAspectGroup` | 1 | `ProgressiveAspectService.buildSimpleAspectFamilyProgressiveEvents` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/major-aspects/modules/major-aspect-progressive/major-aspect-progressive.service.ts:122` |
| `MajorAspectProgressiveService.getProgressiveEvent` | 1 | `MajorAspectProgressiveService.getMajorAspectProgressiveEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/major-aspects/modules/major-aspect-progressive/major-aspect-progressive.service.ts:132` |
| `MajorAspectProgressiveService.pairProgressiveEvents` | 1 | `ProgressiveUtilitiesService.pairProgressiveEvents` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/major-aspects/modules/major-aspect-progressive/major-aspect-progressive.service.ts:134` |
| `MajorAspectsService.constructor` | 1 | `AspectsUtilitiesService.getIsAspect` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/major-aspects/major-aspects.service.ts:40` |
| `MajorAspectsService.detectPhaseFromWindows` | 1 | `AspectsUtilitiesService.detectPhaseFromWindows` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/major-aspects/major-aspects.service.ts:101` |
| `MajorAspectsService.getLongitudesWindowForBody` | 1 | `AspectCalculationSupportService.getLongitudesWindowForBody` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/major-aspects/major-aspects.service.ts:115` |
| `MajorAspectsService.buildMajorAspectEvent` | 1 | `MajorAspectEventService.buildMajorAspectEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/major-aspects/major-aspects.service.ts:131` |
| `MajorAspectsService.detect` | 1 | `AspectsUtilitiesService.scanUniqueBodyPairsAtMinute` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/major-aspects/major-aspects.service.ts:145` |
| `MajorAspectsService.detect` | 1 | `MajorAspectsService.detectAspectForBodyPair` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/major-aspects/major-aspects.service.ts:153` |
| `MajorAspectsService.detectActive` | 1 | `AspectsUtilitiesService.getActiveAspectBodies` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/major-aspects/major-aspects.service.ts:163` |
| `MajorAspectsService.getLongitudesWindow` | 1 | `MajorAspectsService.getLongitudesWindowForBody` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/major-aspects/major-aspects.service.ts:168` |
| `MajorAspectsService.detectProgressive` | 1 | `MajorAspectProgressiveService.detectProgressive` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/major-aspects/major-aspects.service.ts:180` |
| `MajorAspectsService.getMajorAspect` | 1 | `MajorAspectEventService.getMajorAspect` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/major-aspects/major-aspects.service.ts:187` |
| `eventType` | 1 | `map(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/tag-paths/modules/tag-map/tag-map.utilities.ts:6` |
| `named` | 1 | `map(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/tag-paths/modules/tag-map/tag-map.utilities.ts:18` |
| `none` | 1 | `map(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/tag-paths/modules/tag-map/tag-map.utilities.ts:26` |
| `renamed` | 1 | `map(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/tag-paths/modules/tag-map/tag-map.utilities.ts:33` |
| `TagMapService.flatMap(…)` | 1 | `TagMapService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/tag-paths/modules/tag-map/tag-map.service.ts:135` |
| `TagMapService.map(…)` | 1 | `TagMapService.natureAndHarmonic` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/tag-paths/modules/tag-map/tag-map.service.ts:156` |
| `TagMapService.buildLunarPhaseTagMap` | 1 | `TagMapService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/tag-paths/modules/tag-map/tag-map.service.ts:168` |
| `TagMapService.buildPlanetaryCycleTagMaps` | 1 | `TagMapService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/tag-paths/modules/tag-map/tag-map.service.ts:181` |
| `TagMapService.map(…)` | 1 | `TagMapService.signPaths` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/tag-paths/modules/tag-map/tag-map.service.ts:241` |
| `TagMapService.map(…)` | 1 | `EphemerisConstantsService.bodyDisplayName` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/tag-paths/modules/tag-map/tag-map.service.ts:247` |
| `TagMapService.map(…)` | 1 | `TagMapService.aspectValues` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/tag-paths/modules/tag-map/tag-map.service.ts:279` |
| `TagMapService.map(…)` | 1 | `TagMapService.yearEvent` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/tag-paths/modules/tag-map/tag-map.service.ts:311` |
| `TagMapService.map(…)` | 1 | `TagMapService.yearEvent` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/tag-paths/modules/tag-map/tag-map.service.ts:312` |
| `TagMapService.map(…)` | 1 | `TagMapService.yearEvent` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/tag-paths/modules/tag-map/tag-map.service.ts:315` |
| `TagMapService.mapValues(…)` | 1 | `TagMapService.yearEvent` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/tag-paths/modules/tag-map/tag-map.service.ts:321` |
| `TagMapService.bodyPaths` | 1 | `EphemerisConstantsService.bodyDisplayName` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/tag-paths/modules/tag-map/tag-map.service.ts:356` |
| `TagPathsService.map(…)` | 1 | `EphemerisConstantsService.bodyFromDisplayName` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/tag-paths/tag-paths.service.ts:37` |
| `TagPathsService.find(…)` | 1 | `EphemerisConstantsService.isSign` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/tag-paths/tag-paths.service.ts:43` |
| `TagPathsService.ingressPaths` | 1 | `TagPathsService.dignityPaths` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/tag-paths/tag-paths.service.ts:65` |
| `TagPathsService.flatMap(…)` | 1 | `TagPathsService.flatMap(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/tag-paths/tag-paths.service.ts:92` |
| `TagPathsService.timePaths` | 1 | `TagPathsService.findLast(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/tag-paths/tag-paths.service.ts:120` |
| `TagPathsService.uniqBy(…)` | 1 | `TagPathsService.tagPathKey` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/tag-paths/tag-paths.service.ts:158` |
| `TagPathsService.sortBy(…)` | 1 | `TagPathsService.tagPathKey` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/tag-paths/tag-paths.service.ts:160` |
| `family` | 1 | `map(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/tags/modules/tag-metadata/tag-metadata.utilities.ts:15` |
| `noted` | 1 | `map(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/tags/modules/tag-metadata/tag-metadata.utilities.ts:38` |
| `rows` | 1 | `map(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/tags/modules/tag-metadata/tag-metadata.utilities.ts:50` |
| `TagMetadataService.map(…)` | 1 | `TagMetadataService.fieldsOf` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/tags/modules/tag-metadata/tag-metadata.service.ts:53` |
| `TagMetadataService.map(…)` | 1 | `EphemerisConstantsService.bodyDisplayName` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/tags/modules/tag-metadata/tag-metadata.service.ts:131` |
| `TagMetadataService.knownTagPaths` | 1 | `TagMetadataService.flatMap(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/tags/modules/tag-metadata/tag-metadata.service.ts:145` |
| `TagMetadataService.flatMap(…)` | 1 | `TagMetadataService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/tags/modules/tag-metadata/tag-metadata.service.ts:146` |
| `tagSlugPath` | 1 | `map(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/tags/tags.utilities.ts:25` |
| `map(…)` | 1 | `tagSlug` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/tags/tags.utilities.ts:26` |
| `TagsService.readTree` | 1 | `TagPathsService.tagNodeKey` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/tags/tags.service.ts:103` |
| `TagsService.syncFields` | 1 | `TagMetadataService.tagFields` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/tags/tags.service.ts:169` |
| `CalendarEventsService.toRow` | 1 | `CalendarEventsService.formatCoordinate` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/calendar-events.service.ts:101` |
| `CalendarEventsService.map(…)` | 1 | `CalendarEventsService.calendarEventKey` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/calendar-events.service.ts:142` |
| `CalendarEventsService.calendarEventKey` | 1 | `CalendarEventsService.instantKey` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/calendar-events.service.ts:155` |
| `CalendarEventsService.mapWrittenIds` | 1 | `CalendarEventsService.calendarEventKey` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/calendar-events.service.ts:175` |
| `CalendarEventsService.refreshTagTrees` | 1 | `DatabaseService.refreshViews` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/calendar-events.service.ts:211` |
| `CalendarEventsService.seedKnownTags` | 1 | `CalendarEventsService.transaction(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/calendar-events.service.ts:218` |
| `CalendarEventsService.toTagLinks` | 1 | `TagPathsService.tagPathKey` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/calendar-events.service.ts:239` |
| `CalendarEventsService.map(…)` | 1 | `CalendarEventsService.toRow` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/calendar-events.service.ts:317` |
| `BoundarySearchService.detectBoundary` | 1 | `BoundarySearchService.find(…)` | `projects/caelundas/caelundas-cli/src/modules/boundary-search/boundary-search.service.ts:45` |
| `BoundarySearchService.findEdgeEvents` | 1 | `BoundarySearchService.flatMap(…)` | `projects/caelundas/caelundas-cli/src/modules/boundary-search/boundary-search.service.ts:181` |
| `BoundarySearchService.map(…)` | 1 | `BoundarySearchService.eventKey` | `projects/caelundas/caelundas-cli/src/modules/boundary-search/boundary-search.service.ts:238` |
| `BoundarySearchService.filter(…)` | 1 | `BoundarySearchService.eventKey` | `projects/caelundas/caelundas-cli/src/modules/boundary-search/boundary-search.service.ts:242` |
| `AspectEdgesService.find(…)` | 1 | `AspectEdgesService.every(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspect-edges/aspect-edges.service.ts:136` |
| `AspectEdgesService.every(…)` | 1 | `AspectsUtilitiesService.isAspect` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspect-edges/aspect-edges.service.ts:138` |
| `AspectEdgesService.leapMinutes` | 1 | `BoundarySearchService.getLeapMinutes` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspect-edges/aspect-edges.service.ts:207` |
| `AspectEdgesService.measure` | 1 | `AspectEdgesService.getOrbMarginAt` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspect-edges/aspect-edges.service.ts:210` |
| `AspectEdgesService.map(…)` | 1 | `AspectEdgesService.getRelativeSpeed` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspect-edges/aspect-edges.service.ts:240` |
| `AspectEdgesService.leapMinutes` | 1 | `BoundarySearchService.getLeapMinutes` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspect-edges/aspect-edges.service.ts:246` |
| `AspectEdgesService.measure` | 1 | `AspectEdgesService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspect-edges/aspect-edges.service.ts:249` |
| `AspectEdgesService.map(…)` | 1 | `AspectEdgesService.getOrbMarginAt` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspect-edges/aspect-edges.service.ts:251` |
| `AspectEdgesService.map(…)` | 1 | `EphemerisConstantsService.bodyFromDisplayName` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspect-edges/aspect-edges.service.ts:272` |
| `AspectEdgesService.getEphemerisAround` | 1 | `EphemerisService.getCoordinateEphemerisByBody` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspect-edges/aspect-edges.service.ts:280` |
| `AspectEdgesService.find(…)` | 1 | `AspectsUtilitiesService.isAspectName` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspect-edges/aspect-edges.service.ts:382` |
| `AspectEdgesService.flatMap(…)` | 1 | `AspectEdgesService.completeGroup` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspect-edges/aspect-edges.service.ts:422` |
| `AspectEdgesService.flatMap(…)` | 1 | `AspectEdgesService.completeGroup` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspect-edges/aspect-edges.service.ts:464` |
| `CompositeAspectsService.isUnchanged` | 1 | `CompositeAspectsService.every(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/composite-aspects.service.ts:52` |
| `CompositeAspectsService.keepCompoundAspects` | 1 | `CompositeAspectsService.filter(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/composite-aspects.service.ts:64` |
| `CompositeAspectsService.filter(…)` | 1 | `CompositeAspectsService.every(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/composite-aspects.service.ts:65` |
| `CompositeAspectsService.detectProgressive` | 1 | `CompositeAspectsService.flatMap(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/composite-aspects.service.ts:105` |
| `AspectsService.extractEventBodies` | 1 | `AspectsService.flatMap(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/aspects.service.ts:157` |
| `AspectsService.flatMap(…)` | 1 | `AspectsService.filter(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/aspects.service.ts:161` |
| `AspectsService.find(…)` | 1 | `AspectsUtilitiesService.isAspectName` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/aspects.service.ts:189` |
| `AspectsService.map(…)` | 1 | `AspectsService.makeKey` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/aspects.service.ts:209` |
| `AspectsService.seed` | 1 | `AspectsService.flatMap(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/aspects.service.ts:302` |
| `DeclinationAspectsService.buildEvent` | 1 | `AspectEventFormattingService.assembleSimpleAspectEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/declination-aspects/declination-aspects.service.ts:96` |
| `DeclinationAspectsService.map(…)` | 1 | `DeclinationAspectsService.getDeclinations` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/declination-aspects/declination-aspects.service.ts:123` |
| `DeclinationAspectsService.flatMap(…)` | 1 | `DeclinationAspectsService.flatMap(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/declination-aspects/declination-aspects.service.ts:134` |
| `DeclinationAspectsService.detectProgressive` | 1 | `ProgressiveAspectService.buildSimpleAspectFamilyProgressiveEvents` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/declination-aspects/declination-aspects.service.ts:156` |
| `DeclinationAspectsService.getAspectGroupKey` | 1 | `ProgressiveAspectService.buildAspectGroupKeyFromTags` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/declination-aspects/declination-aspects.service.ts:161` |
| `DeclinationAspectsService.getProgressiveEvent` | 1 | `ProgressiveAspectService.createSimpleAspectProgressiveEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/declination-aspects/declination-aspects.service.ts:167` |
| `DeclinationAspectsService.isBody` | 1 | `EphemerisConstantsService.isBody` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/declination-aspects/declination-aspects.service.ts:176` |
| `DeclinationAspectsService.pairProgressiveEvents` | 1 | `ProgressiveUtilitiesService.pairProgressiveEvents` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/declination-aspects/declination-aspects.service.ts:179` |
| `DeclinationAspectsService.coordinate` | 1 | `EphemerisService.getCoordinateFromEphemeris` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/declination-aspects/declination-aspects.service.ts:206` |
| `DeclinationAspectsService.getOrbMargin` | 1 | `DeclinationAspectsService.getOffset` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/declination-aspects/declination-aspects.service.ts:225` |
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
| `DailyCyclesService.buildLunarNadirEvent` | 1 | `DailyCyclesBuilderService.buildLunarNadirEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles.service.ts:171` |
| `DailyCyclesService.buildLunarZenithEvent` | 1 | `DailyCyclesBuilderService.buildLunarZenithEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles.service.ts:178` |
| `DailyCyclesService.buildMoonriseEvent` | 1 | `DailyCyclesBuilderService.buildMoonriseEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles.service.ts:185` |
| `DailyCyclesService.buildMoonsetEvent` | 1 | `DailyCyclesBuilderService.buildMoonsetEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles.service.ts:192` |
| `DailyCyclesService.buildSolarNadirEvent` | 1 | `DailyCyclesBuilderService.buildSolarNadirEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles.service.ts:199` |
| `DailyCyclesService.buildSolarZenithEvent` | 1 | `DailyCyclesBuilderService.buildSolarZenithEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles.service.ts:206` |
| `DailyCyclesService.buildSunriseEvent` | 1 | `DailyCyclesBuilderService.buildSunriseEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles.service.ts:213` |
| `DailyCyclesService.buildSunsetEvent` | 1 | `DailyCyclesBuilderService.buildSunsetEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/daily-cycles/daily-cycles.service.ts:220` |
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
| `EclipsesService.buildLunarEclipseEvent` | 1 | `EclipseEventService.buildLunarEclipseEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/eclipses.service.ts:48` |
| `EclipsesService.buildSolarEclipseEvent` | 1 | `EclipseEventService.buildSolarEclipseEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/eclipses.service.ts:60` |
| `EclipsesService.detectProgressive` | 1 | `EclipseEventService.detectProgressive` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/eclipses/eclipses.service.ts:128` |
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
| `flatMap(…)` | 1 | `map(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/ingresses.constants.ts:52` |
| `flatMap(…)` | 1 | `map(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/ingresses.constants.ts:57` |
| `SignTransitsService.leapMinutes` | 1 | `BoundarySearchService.getLeapMinutes` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/modules/sign-transits/sign-transits.service.ts:63` |
| `SignTransitsService.measure` | 1 | `SignTransitsService.getLongitudeAt` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/modules/sign-transits/sign-transits.service.ts:72` |
| `SignTransitsService.getExit` | 1 | `SignTransitsService.getZoneExit` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/modules/sign-transits/sign-transits.service.ts:108` |
| `SignTransitsService.getZoneAt` | 1 | `SignTransitsService.getLongitudeAt` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/modules/sign-transits/sign-transits.service.ts:145` |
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
| `IngressesService.getSign` | 1 | `IngressesService.find(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/ingresses.service.ts:78` |
| `IngressesService.buildDecanIngressEvent` | 1 | `IngressesComposerService.buildDecanIngressEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/ingresses.service.ts:122` |
| `IngressesService.buildPeakIngressEvent` | 1 | `IngressesComposerService.buildPeakIngressEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/ingresses.service.ts:134` |
| `IngressesService.buildSignIngressEvent` | 1 | `IngressesComposerService.buildSignIngressEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/ingresses.service.ts:147` |
| `IngressesService.flatMap(…)` | 1 | `IngressesComposerService.buildProgressiveSpansForBody` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/ingresses/ingresses.service.ts:190` |
| `LunarApsidesService.buildApsisEvent` | 1 | `CalendarService.buildInstantEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/monthly-lunar-cycle/modules/lunar-apsides/lunar-apsides.service.ts:40` |
| `LunarApsidesService.isApsis` | 1 | `LunarApsidesService.isCrossingAt` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/monthly-lunar-cycle/modules/lunar-apsides/lunar-apsides.service.ts:75` |
| `MonthlyLunarCycleService.getElongation` | 1 | `EphemerisService.getCoordinateFromEphemeris` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/monthly-lunar-cycle/monthly-lunar-cycle.service.ts:141` |
| `MonthlyLunarCycleService.getElongationWindow` | 1 | `MonthlyLunarCycleService.getElongation` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/monthly-lunar-cycle/monthly-lunar-cycle.service.ts:158` |
| `MonthlyLunarCycleService.filter(…)` | 1 | `MonthlyLunarCycleService.isElongationReached` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/monthly-lunar-cycle/monthly-lunar-cycle.service.ts:178` |
| `MonthlyLunarCycleService.getMonthlyLunarCycleProgressiveEvent` | 1 | `MonthlyLunarCycleService.extractLunarPhaseFromTags` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/monthly-lunar-cycle/monthly-lunar-cycle.service.ts:189` |
| `MonthlyLunarCycleService.isElongationReached` | 1 | `MonthlyLunarCycleService.offset` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/monthly-lunar-cycle/monthly-lunar-cycle.service.ts:219` |
| `MonthlyLunarCycleService.buildMonthlyLunarCycleEvent` | 1 | `CalendarService.buildInstantEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/monthly-lunar-cycle/monthly-lunar-cycle.service.ts:241` |
| `MonthlyLunarCycleService.map(…)` | 1 | `MonthlyLunarCycleService.buildMonthlyLunarCycleEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/monthly-lunar-cycle/monthly-lunar-cycle.service.ts:273` |
| `MonthlyLunarCycleService.detectApsides` | 1 | `LunarApsidesService.detect` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/monthly-lunar-cycle/monthly-lunar-cycle.service.ts:283` |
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
| `MartianPhaseService.buildMartianPhaseEvent` | 1 | `PhaseCalculationService.formatTimeZoneIso` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/phases/modules/martian-phase/martian-phase.service.ts:81` |
| `MercurianPhaseService.buildMercurianPhaseEvent` | 1 | `PhaseCalculationService.formatTimeZoneIso` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/phases/modules/mercurian-phase/mercurian-phase.service.ts:131` |
| `MercurianPhaseService.map(…)` | 1 | `MercurianPhaseService.getMercuryEveningVisibilityDurationEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/phases/modules/mercurian-phase/mercurian-phase.service.ts:172` |
| `MercurianPhaseService.map(…)` | 1 | `MercurianPhaseService.getMercuryMorningVisibilityDurationEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/phases/modules/mercurian-phase/mercurian-phase.service.ts:188` |
| `VenusianPhaseService.buildVenusianPhaseEvent` | 1 | `PhaseCalculationService.formatTimeZoneIso` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/phases/modules/venusian-phase/venusian-phase.service.ts:126` |
| `VenusianPhaseService.map(…)` | 1 | `VenusianPhaseService.getVenusEveningVisibilityDurationEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/phases/modules/venusian-phase/venusian-phase.service.ts:183` |
| `VenusianPhaseService.map(…)` | 1 | `VenusianPhaseService.getVenusMorningVisibilityDurationEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/phases/modules/venusian-phase/venusian-phase.service.ts:199` |
| `PhasesService.byPlanet` | 1 | `PhasesService.filter(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/phases/phases.service.ts:121` |
| `PhasesService.getMartianPhaseEvents` | 1 | `MartianPhaseService.getMartianPhaseEvents` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/phases/phases.service.ts:145` |
| `PhasesService.getMercurianPhaseEvents` | 1 | `MercurianPhaseService.getMercurianPhaseEvents` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/phases/phases.service.ts:154` |
| `PhasesService.getVenusianPhaseEvents` | 1 | `VenusianPhaseService.getVenusianPhaseEvents` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/orbital-events/modules/phases/phases.service.ts:163` |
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
| `TwilightsBuilderService.buildAstronomicalDawnEvent` | 1 | `TwilightsBuilderService.buildTransitionEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/modules/twilights-builder/twilights-builder.service.ts:58` |
| `TwilightsBuilderService.buildAstronomicalDuskEvent` | 1 | `TwilightsBuilderService.buildTransitionEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/modules/twilights-builder/twilights-builder.service.ts:65` |
| `TwilightsBuilderService.buildCivilDawnEvent` | 1 | `TwilightsBuilderService.buildTransitionEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/modules/twilights-builder/twilights-builder.service.ts:72` |
| `TwilightsBuilderService.buildCivilDuskEvent` | 1 | `TwilightsBuilderService.buildTransitionEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/modules/twilights-builder/twilights-builder.service.ts:79` |
| `TwilightsBuilderService.buildNauticalDawnEvent` | 1 | `TwilightsBuilderService.buildTransitionEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/modules/twilights-builder/twilights-builder.service.ts:86` |
| `TwilightsBuilderService.buildNauticalDuskEvent` | 1 | `TwilightsBuilderService.buildTransitionEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/modules/twilights-builder/twilights-builder.service.ts:93` |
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
| `TwilightsService.buildAstronomicalDawnEvent` | 1 | `TwilightsBuilderService.buildAstronomicalDawnEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/twilights.service.ts:61` |
| `TwilightsService.buildAstronomicalDuskEvent` | 1 | `TwilightsBuilderService.buildAstronomicalDuskEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/twilights.service.ts:71` |
| `TwilightsService.buildCivilDawnEvent` | 1 | `TwilightsBuilderService.buildCivilDawnEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/twilights.service.ts:81` |
| `TwilightsService.buildCivilDuskEvent` | 1 | `TwilightsBuilderService.buildCivilDuskEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/twilights.service.ts:91` |
| `TwilightsService.buildNauticalDawnEvent` | 1 | `TwilightsBuilderService.buildNauticalDawnEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/twilights.service.ts:101` |
| `TwilightsService.buildNauticalDuskEvent` | 1 | `TwilightsBuilderService.buildNauticalDuskEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/twilights.service.ts:111` |
| `TwilightsService.getEventsByTag` | 1 | `TwilightsService.filter(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/twilights.service.ts:147` |
| `TwilightsService.builder` | 1 | `TwilightsBuilderService.getNightDurationEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/twilights/twilights.service.ts:171` |
| `PerfectiveService.detect` | 1 | `PerfectiveService.detectByDay` | `projects/caelundas/caelundas-cli/src/modules/perfective/perfective.service.ts:218` |
| `PerfectiveService.filter(…)` | 1 | `PerfectiveService.some(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/perfective.service.ts:267` |
| `PerfectiveService.filter(…)` | 1 | `PerfectiveService.some(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/perfective.service.ts:270` |
| `PerfectiveService.filter(…)` | 1 | `PerfectiveService.some(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/perfective.service.ts:273` |
| `PerfectiveService.filter(…)` | 1 | `PerfectiveService.some(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/perfective.service.ts:286` |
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
| `AspectGraphService.haveAspect` | 1 | `AspectGraphService.some(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/aspect-graph/aspect-graph.service.ts:82` |
| `AspectGraphService.map(…)` | 1 | `AspectGraphService.edgeKey` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/aspect-graph/aspect-graph.service.ts:108` |
| `AspectGraphService.map(…)` | 1 | `AspectGraphService.edgeKey` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/aspect-graph/aspect-graph.service.ts:111` |
| `AspectGraphService.filter(…)` | 1 | `AspectGraphService.edgeKey` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/aspect-graph/aspect-graph.service.ts:115` |
| `AspectGraphService.filter(…)` | 1 | `AspectGraphService.edgeKey` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/aspect-graph/aspect-graph.service.ts:118` |
| `AspectGraphService.filter(…)` | 1 | `AspectGraphService.some(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/aspect-graph/aspect-graph.service.ts:122` |
| `AspectGraphService.unionAspectBodies` | 1 | `AspectGraphService.edgeKey` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/aspect-graph/aspect-graph.service.ts:134` |
| `MinorAspectsEventService.assembleMinorAspectEvent` | 1 | `AspectEventFormattingService.assembleSimpleAspectEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/minor-aspects/modules/minor-aspects-event/minor-aspects-event.service.ts:46` |
| `MinorAspectsEventService.getLongitudesWindowForBody` | 1 | `AspectCalculationSupportService.getLongitudesWindowForBody` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/minor-aspects/modules/minor-aspects-event/minor-aspects-event.service.ts:71` |
| `MinorAspectsEventService.getMinorAspect` | 1 | `AspectEventFormattingService.findFirstMatchingAspect` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/minor-aspects/modules/minor-aspects-event/minor-aspects-event.service.ts:84` |
| `MinorAspectsEventService.isMatchingAspect` | 1 | `AspectsUtilitiesService.isAspect` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/minor-aspects/modules/minor-aspects-event/minor-aspects-event.service.ts:92` |
| `MinorAspectsProgressiveService.buildGroupKey` | 1 | `ProgressiveAspectService.buildAspectGroupKeyFromTags` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/minor-aspects/modules/minor-aspects-progressive/minor-aspects-progressive.service.ts:41` |
| `MinorAspectsProgressiveService.castAspectComponentsToTypes` | 1 | `ProgressiveAspectService.extractTypedAspectPartsOrThrow` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/minor-aspects/modules/minor-aspects-progressive/minor-aspects-progressive.service.ts:52` |
| `MinorAspectsProgressiveService.isAspect` | 1 | `AspectsUtilitiesService.isMinorAspectName` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/minor-aspects/modules/minor-aspects-progressive/minor-aspects-progressive.service.ts:63` |
| `MinorAspectsProgressiveService.isBody` | 1 | `EphemerisConstantsService.isBody` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/minor-aspects/modules/minor-aspects-progressive/minor-aspects-progressive.service.ts:65` |
| `MinorAspectsProgressiveService.detectProgressive` | 1 | `ProgressiveAspectService.buildSimpleAspectFamilyProgressiveEvents` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/minor-aspects/modules/minor-aspects-progressive/minor-aspects-progressive.service.ts:80` |
| `MinorAspectsProgressiveService.getAspectGroupKey` | 1 | `MinorAspectsProgressiveService.buildGroupKey` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/minor-aspects/modules/minor-aspects-progressive/minor-aspects-progressive.service.ts:85` |
| `MinorAspectsProgressiveService.getProgressiveEvent` | 1 | `MinorAspectsProgressiveService.getMinorAspectProgressiveEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/minor-aspects/modules/minor-aspects-progressive/minor-aspects-progressive.service.ts:86` |
| `MinorAspectsProgressiveService.pairProgressiveEvents` | 1 | `ProgressiveUtilitiesService.pairProgressiveEvents` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/minor-aspects/modules/minor-aspects-progressive/minor-aspects-progressive.service.ts:88` |
| `MinorAspectsProgressiveService.getMinorAspectProgressiveEvent` | 1 | `ProgressiveAspectService.createSimpleAspectProgressiveEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/minor-aspects/modules/minor-aspects-progressive/minor-aspects-progressive.service.ts:102` |
| `MinorAspectsProgressiveService.isAspect` | 1 | `AspectsUtilitiesService.isMinorAspectName` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/minor-aspects/modules/minor-aspects-progressive/minor-aspects-progressive.service.ts:112` |
| `MinorAspectsProgressiveService.isBody` | 1 | `EphemerisConstantsService.isBody` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/minor-aspects/modules/minor-aspects-progressive/minor-aspects-progressive.service.ts:114` |
| `MinorAspectsProgressiveService.processAspectGroup` | 1 | `ProgressiveAspectService.buildSimpleAspectFamilyProgressiveEvents` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/minor-aspects/modules/minor-aspects-progressive/minor-aspects-progressive.service.ts:122` |
| `MinorAspectsProgressiveService.getProgressiveEvent` | 1 | `MinorAspectsProgressiveService.getMinorAspectProgressiveEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/minor-aspects/modules/minor-aspects-progressive/minor-aspects-progressive.service.ts:132` |
| `MinorAspectsProgressiveService.pairProgressiveEvents` | 1 | `ProgressiveUtilitiesService.pairProgressiveEvents` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/minor-aspects/modules/minor-aspects-progressive/minor-aspects-progressive.service.ts:134` |
| `MinorAspectsService.constructor` | 1 | `AspectsUtilitiesService.getIsAspect` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/minor-aspects/minor-aspects.service.ts:41` |
| `MinorAspectsService.detectPhaseFromWindows` | 1 | `AspectsUtilitiesService.detectPhaseFromWindows` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/minor-aspects/minor-aspects.service.ts:109` |
| `MinorAspectsService.detect` | 1 | `AspectsUtilitiesService.scanUniqueBodyPairsAtMinute` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/minor-aspects/minor-aspects.service.ts:160` |
| `MinorAspectsService.detect` | 1 | `MinorAspectsService.detectBodyPairAspect` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/minor-aspects/minor-aspects.service.ts:168` |
| `MinorAspectsService.detectActive` | 1 | `AspectsUtilitiesService.getActiveAspectBodies` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/minor-aspects/minor-aspects.service.ts:177` |
| `MinorAspectsService.getLongitudesWindow` | 1 | `MinorAspectsEventService.getLongitudesWindowForBody` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/minor-aspects/minor-aspects.service.ts:182` |
| `MinorAspectsService.detectProgressive` | 1 | `MinorAspectsProgressiveService.detectProgressive` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/minor-aspects/minor-aspects.service.ts:195` |
| `MinorAspectsService.getMinorAspect` | 1 | `MinorAspectsEventService.getMinorAspect` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/minor-aspects/minor-aspects.service.ts:203` |
| `MinorAspectsComposerService.filter(…)` | 1 | `MinorAspectsComposerService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/minor-aspects/modules/minor-aspects-composer/minor-aspects-composer.service.ts:99` |
| `MinorAspectsComposerService.map(…)` | 1 | `EphemerisConstantsService.bodyDisplayName` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/minor-aspects/modules/minor-aspects-composer/minor-aspects-composer.service.ts:101` |
| `MinorAspectsComposerService.find(…)` | 1 | `MinorAspectsComposerService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/minor-aspects/modules/minor-aspects-composer/minor-aspects-composer.service.ts:107` |
| `MinorAspectsComposerService.filter(…)` | 1 | `MinorAspectsComposerService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/minor-aspects/modules/minor-aspects-composer/minor-aspects-composer.service.ts:147` |
| `MinorAspectsComposerService.map(…)` | 1 | `EphemerisConstantsService.bodyDisplayName` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/minor-aspects/modules/minor-aspects-composer/minor-aspects-composer.service.ts:149` |
| `MinorAspectsComposerService.find(…)` | 1 | `MinorAspectsComposerService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/minor-aspects/modules/minor-aspects-composer/minor-aspects-composer.service.ts:153` |
| `MinorAspectsComposerService.getLongitudesWindowForBody` | 1 | `AspectCalculationSupportService.getLongitudesWindowForBody` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/minor-aspects/modules/minor-aspects-composer/minor-aspects-composer.service.ts:179` |
| `MinorAspectsComposerService.getMinorAspectProgressiveEvent` | 1 | `MinorAspectsComposerService.extractAspectComponents` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/minor-aspects/modules/minor-aspects-composer/minor-aspects-composer.service.ts:192` |
| `MinorAspectsComposerService.map(…)` | 1 | `MinorAspectsComposerService.getMinorAspectProgressiveEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/minor-aspects/modules/minor-aspects-composer/minor-aspects-composer.service.ts:237` |
| `SpecialtyAspectsComposerService.filter(…)` | 1 | `SpecialtyAspectsComposerService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/specialty-aspects/modules/specialty-aspects-composer/specialty-aspects-composer.service.ts:93` |
| `SpecialtyAspectsComposerService.map(…)` | 1 | `EphemerisConstantsService.bodyDisplayName` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/specialty-aspects/modules/specialty-aspects-composer/specialty-aspects-composer.service.ts:95` |
| `SpecialtyAspectsComposerService.find(…)` | 1 | `SpecialtyAspectsComposerService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/specialty-aspects/modules/specialty-aspects-composer/specialty-aspects-composer.service.ts:99` |
| `SpecialtyAspectsComposerService.getBodyLongitudesWindow` | 1 | `EphemerisService.getLongitudesWindow` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/specialty-aspects/modules/specialty-aspects-composer/specialty-aspects-composer.service.ts:143` |
| `SpecialtyAspectsComposerService.filter(…)` | 1 | `SpecialtyAspectsComposerService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/specialty-aspects/modules/specialty-aspects-composer/specialty-aspects-composer.service.ts:230` |
| `SpecialtyAspectsComposerService.map(…)` | 1 | `EphemerisConstantsService.bodyDisplayName` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/specialty-aspects/modules/specialty-aspects-composer/specialty-aspects-composer.service.ts:232` |
| `SpecialtyAspectsComposerService.find(…)` | 1 | `SpecialtyAspectsComposerService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/specialty-aspects/modules/specialty-aspects-composer/specialty-aspects-composer.service.ts:236` |
| `SpecialtyAspectsEventService.assembleSpecialtyAspectEvent` | 1 | `AspectEventFormattingService.assembleSimpleAspectEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/specialty-aspects/modules/specialty-aspects-event/specialty-aspects-event.service.ts:46` |
| `SpecialtyAspectsEventService.getBodyLongitudesWindow` | 1 | `EphemerisService.getLongitudesWindow` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/specialty-aspects/modules/specialty-aspects-event/specialty-aspects-event.service.ts:71` |
| `SpecialtyAspectsEventService.getSpecialtyAspect` | 1 | `AspectEventFormattingService.findFirstMatchingAspect` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/specialty-aspects/modules/specialty-aspects-event/specialty-aspects-event.service.ts:89` |
| `SpecialtyAspectsEventService.isMatchingAspect` | 1 | `AspectsUtilitiesService.isAspect` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/specialty-aspects/modules/specialty-aspects-event/specialty-aspects-event.service.ts:97` |
| `SpecialtyAspectsProgressiveService.detectProgressive` | 1 | `ProgressiveAspectService.buildSimpleAspectFamilyProgressiveEvents` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/specialty-aspects/modules/specialty-aspects-progressive/specialty-aspects-progressive.service.ts:41` |
| `SpecialtyAspectsProgressiveService.getAspectGroupKey` | 1 | `SpecialtyAspectsProgressiveService.specialtyAspectGroupKey` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/specialty-aspects/modules/specialty-aspects-progressive/specialty-aspects-progressive.service.ts:46` |
| `SpecialtyAspectsProgressiveService.getProgressiveEvent` | 1 | `SpecialtyAspectsProgressiveService.getSpecialtyAspectProgressiveEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/specialty-aspects/modules/specialty-aspects-progressive/specialty-aspects-progressive.service.ts:47` |
| `SpecialtyAspectsProgressiveService.pairProgressiveEvents` | 1 | `ProgressiveUtilitiesService.pairProgressiveEvents` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/specialty-aspects/modules/specialty-aspects-progressive/specialty-aspects-progressive.service.ts:49` |
| `SpecialtyAspectsProgressiveService.extractTypedAspectValues` | 1 | `ProgressiveAspectService.extractTypedAspectPartsOrThrow` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/specialty-aspects/modules/specialty-aspects-progressive/specialty-aspects-progressive.service.ts:63` |
| `SpecialtyAspectsProgressiveService.isAspect` | 1 | `AspectsUtilitiesService.isSpecialtyAspectName` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/specialty-aspects/modules/specialty-aspects-progressive/specialty-aspects-progressive.service.ts:74` |
| `SpecialtyAspectsProgressiveService.isBody` | 1 | `EphemerisConstantsService.isBody` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/specialty-aspects/modules/specialty-aspects-progressive/specialty-aspects-progressive.service.ts:76` |
| `SpecialtyAspectsProgressiveService.getSpecialtyAspectProgressiveEvent` | 1 | `ProgressiveAspectService.createSimpleAspectProgressiveEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/specialty-aspects/modules/specialty-aspects-progressive/specialty-aspects-progressive.service.ts:91` |
| `SpecialtyAspectsProgressiveService.isAspect` | 1 | `AspectsUtilitiesService.isSpecialtyAspectName` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/specialty-aspects/modules/specialty-aspects-progressive/specialty-aspects-progressive.service.ts:101` |
| `SpecialtyAspectsProgressiveService.isBody` | 1 | `EphemerisConstantsService.isBody` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/specialty-aspects/modules/specialty-aspects-progressive/specialty-aspects-progressive.service.ts:103` |
| `SpecialtyAspectsProgressiveService.processAspectGroup` | 1 | `ProgressiveAspectService.buildSimpleAspectFamilyProgressiveEvents` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/specialty-aspects/modules/specialty-aspects-progressive/specialty-aspects-progressive.service.ts:111` |
| `SpecialtyAspectsProgressiveService.getProgressiveEvent` | 1 | `SpecialtyAspectsProgressiveService.getSpecialtyAspectProgressiveEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/specialty-aspects/modules/specialty-aspects-progressive/specialty-aspects-progressive.service.ts:121` |
| `SpecialtyAspectsProgressiveService.pairProgressiveEvents` | 1 | `ProgressiveUtilitiesService.pairProgressiveEvents` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/specialty-aspects/modules/specialty-aspects-progressive/specialty-aspects-progressive.service.ts:123` |
| `SpecialtyAspectsProgressiveService.specialtyAspectGroupKey` | 1 | `ProgressiveAspectService.buildAspectGroupKeyFromTags` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/specialty-aspects/modules/specialty-aspects-progressive/specialty-aspects-progressive.service.ts:137` |
| `SpecialtyAspectsService.constructor` | 1 | `AspectsUtilitiesService.getIsAspect` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/specialty-aspects/specialty-aspects.service.ts:42` |
| `SpecialtyAspectsService.detect` | 1 | `AspectsUtilitiesService.scanUniqueBodyPairsAtMinute` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/specialty-aspects/specialty-aspects.service.ts:190` |
| `SpecialtyAspectsService.detect` | 1 | `SpecialtyAspectsService.detectBodyPairEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/specialty-aspects/specialty-aspects.service.ts:198` |
| `SpecialtyAspectsService.detectActive` | 1 | `AspectsUtilitiesService.getActiveAspectBodies` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/specialty-aspects/specialty-aspects.service.ts:206` |
| `SpecialtyAspectsService.detectProgressive` | 1 | `SpecialtyAspectsProgressiveService.detectProgressive` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/specialty-aspects/specialty-aspects.service.ts:227` |
| `SpecialtyAspectsService.getSpecialtyAspect` | 1 | `SpecialtyAspectsEventService.getSpecialtyAspect` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/specialty-aspects/specialty-aspects.service.ts:235` |
| `CompoundShapesService.buildAdjacency` | 1 | `CompoundShapesService.link` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/compound-shapes/compound-shapes.service.ts:35` |
| `CompoundShapesService.holdsUpTo` | 1 | `CompoundShapesService.every(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/compound-shapes/compound-shapes.service.ts:77` |
| `CompoundShapesService.placementsOf` | 1 | `CompoundShapesService.placeNextPosition` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/compound-shapes/compound-shapes.service.ts:103` |
| `QuadrupleAspectsBaseService.buildQuadrupleAspectDescription` | 1 | `EphemerisConstantsService.bodyDisplayName` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quadruple-aspects/modules/quadruple-aspects-base/quadruple-aspects-base.service.ts:85` |
| `QuadrupleAspectsBaseService.buildShapeEvents` | 1 | `QuadrupleAspectsBaseService.getQuadrupleAspectEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quadruple-aspects/modules/quadruple-aspects-base/quadruple-aspects-base.service.ts:99` |
| `QuadrupleAspectsBaseService.checkKitePattern` | 1 | `QuadrupleAspectsBaseService.haveAspect` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quadruple-aspects/modules/quadruple-aspects-base/quadruple-aspects-base.service.ts:161` |
| `QuadrupleAspectsBaseService.checkTrineTriple` | 1 | `QuadrupleAspectsBaseService.haveAspect` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quadruple-aspects/modules/quadruple-aspects-base/quadruple-aspects-base.service.ts:212` |
| `QuadrupleAspectsBaseService.groupAspectsByType` | 1 | `AspectGraphService.groupAspectsByType` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quadruple-aspects/modules/quadruple-aspects-base/quadruple-aspects-base.service.ts:361` |
| `QuadrupleAspectsBaseService.haveAspect` | 1 | `AspectGraphService.haveAspect` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quadruple-aspects/modules/quadruple-aspects-base/quadruple-aspects-base.service.ts:368` |
| `QuadrupleAspectsBaseService.filter(…)` | 1 | `QuadrupleAspectsBaseService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quadruple-aspects/modules/quadruple-aspects-base/quadruple-aspects-base.service.ts:382` |
| `QuadrupleAspectsBaseService.map(…)` | 1 | `EphemerisConstantsService.bodyDisplayName` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quadruple-aspects/modules/quadruple-aspects-base/quadruple-aspects-base.service.ts:384` |
| `QuadrupleAspectsBaseService.makeQuadrupleAspectTags` | 1 | `EphemerisConstantsService.bodyDisplayName` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quadruple-aspects/modules/quadruple-aspects-base/quadruple-aspects-base.service.ts:399` |
| `QuadrupleAspectsComposerService.collectGrandCrossesForOpp1` | 1 | `QuadrupleAspectsComposerService.tryBuildGrandCross` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quadruple-aspects/modules/quadruple-aspects-composer/quadruple-aspects-composer.service.ts:38` |
| `QuadrupleAspectsComposerService.checkPatternExists` | 1 | `QuadrupleAspectsBaseService.checkGrandCrossPattern` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quadruple-aspects/modules/quadruple-aspects-composer/quadruple-aspects-composer.service.ts:242` |
| `QuadrupleAspectsComposerService.checkPatternExists` | 1 | `QuadrupleAspectsBaseService.checkKitePattern` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quadruple-aspects/modules/quadruple-aspects-composer/quadruple-aspects-composer.service.ts:295` |
| `QuadrupleAspectsService.flatMap(…)` | 1 | `QuadrupleAspectsBaseService.buildShapeEvents` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quadruple-aspects/quadruple-aspects.service.ts:64` |
| `QuadrupleAspectsService.groupBy(…)` | 1 | `QuadrupleAspectsBaseService.makeProgressiveGroupKey` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quadruple-aspects/quadruple-aspects.service.ts:80` |
| `QuadrupleAspectsService.getOtherBody` | 1 | `QuadrupleAspectsBaseService.getOtherBody` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quadruple-aspects/quadruple-aspects.service.ts:98` |
| `QuintupleAspectsComposerService.buildPentagramEvent` | 1 | `QuintupleAspectsComposerService.getQuintupleAspectEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quintuple-aspects/quintuple-aspects-composer.service.ts:55` |
| `QuintupleAspectsComposerService.buildProgressiveQuintupleEvent` | 1 | `AspectEventFormattingService.buildProgressiveCompoundEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quintuple-aspects/quintuple-aspects-composer.service.ts:85` |
| `QuintupleAspectsComposerService.map(…)` | 1 | `EphemerisConstantsService.bodyDisplayName` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quintuple-aspects/quintuple-aspects-composer.service.ts:300` |
| `QuintupleAspectsComposerService.groupAspectsByType` | 1 | `AspectGraphService.groupAspectsByType` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quintuple-aspects/quintuple-aspects-composer.service.ts:319` |
| `QuintupleAspectsComposerService.filter(…)` | 1 | `QuintupleAspectsComposerService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quintuple-aspects/quintuple-aspects-composer.service.ts:334` |
| `QuintupleAspectsComposerService.map(…)` | 1 | `EphemerisConstantsService.bodyDisplayName` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quintuple-aspects/quintuple-aspects-composer.service.ts:336` |
| `QuintupleAspectsComposerService.checkPatternExists` | 1 | `QuintupleAspectsComposerService.findPentagramPattern` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quintuple-aspects/quintuple-aspects-composer.service.ts:372` |
| `QuintupleAspectsComposerService.traversePentagramPath` | 1 | `QuintupleAspectsComposerService.find(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quintuple-aspects/quintuple-aspects-composer.service.ts:393` |
| `QuintupleAspectsService.detect` | 1 | `QuintupleAspectsComposerService.composePentagrams` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/quintuple-aspects/quintuple-aspects.service.ts:34` |
| `SextupleAspectsComposerService.buildHexagramEvent` | 1 | `SextupleAspectsComposerService.getSextupleAspectEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/sextuple-aspects/sextuple-aspects-composer.service.ts:95` |
| `SextupleAspectsComposerService.buildProgressiveSextupleEvent` | 1 | `AspectEventFormattingService.buildProgressiveCompoundEvent` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/sextuple-aspects/sextuple-aspects-composer.service.ts:127` |
| `SextupleAspectsComposerService.findValidHexagonArrangement` | 1 | `SextupleAspectsComposerService.tryHexagonArrangement` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/sextuple-aspects/sextuple-aspects-composer.service.ts:291` |
| `SextupleAspectsComposerService.getGrandTrineNeighbors` | 1 | `SextupleAspectsComposerService.isValidGrandTrine` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/sextuple-aspects/sextuple-aspects-composer.service.ts:318` |
| `SextupleAspectsComposerService.map(…)` | 1 | `EphemerisConstantsService.bodyDisplayName` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/sextuple-aspects/sextuple-aspects-composer.service.ts:359` |
| `SextupleAspectsComposerService.groupAspectsByType` | 1 | `AspectGraphService.groupAspectsByType` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/sextuple-aspects/sextuple-aspects-composer.service.ts:378` |
| `SextupleAspectsComposerService.filter(…)` | 1 | `SextupleAspectsComposerService.map(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/sextuple-aspects/sextuple-aspects-composer.service.ts:393` |
| `SextupleAspectsComposerService.map(…)` | 1 | `EphemerisConstantsService.bodyDisplayName` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/sextuple-aspects/sextuple-aspects-composer.service.ts:395` |
| `SextupleAspectsComposerService.tryHexagonArrangement` | 1 | `SextupleAspectsComposerService.tryArrangementForPair` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/sextuple-aspects/sextuple-aspects-composer.service.ts:459` |
| `SextupleAspectsService.checkPatternExists` | 1 | `SextupleAspectsComposerService.findHexagramPattern` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/sextuple-aspects/sextuple-aspects.service.ts:92` |
| `SextupleAspectsService.detect` | 1 | `SextupleAspectsService.composeHexagrams` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/sextuple-aspects/sextuple-aspects.service.ts:118` |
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
| `TripleAspectsDetectorService.checkPatternExists` | 1 | `TripleAspectsDetectorService.isGrandTrine` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/triple-aspects/modules/triple-aspects-detector/triple-aspects-detector.service.ts:68` |
| `TripleAspectsDetectorService.checkPatternExists` | 1 | `TripleAspectsDetectorService.isTSquare` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/triple-aspects/modules/triple-aspects-detector/triple-aspects-detector.service.ts:118` |
| `TripleAspectsDetectorService.checkPatternExists` | 1 | `TripleAspectsDetectorService.isYod` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/triple-aspects/modules/triple-aspects-detector/triple-aspects-detector.service.ts:169` |
| `TripleAspectsDetectorService.groupAspectsByType` | 1 | `AspectGraphService.groupAspectsByType` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/triple-aspects/modules/triple-aspects-detector/triple-aspects-detector.service.ts:223` |
| `TripleAspectsDetectorService.isGrandTrine` | 1 | `TripleAspectsComposerService.haveAspect` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/triple-aspects/modules/triple-aspects-detector/triple-aspects-detector.service.ts:232` |
| `TripleAspectsDetectorService.isTSquare` | 1 | `TripleAspectsComposerService.haveAspect` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/triple-aspects/modules/triple-aspects-detector/triple-aspects-detector.service.ts:264` |
| `TripleAspectsDetectorService.isYod` | 1 | `TripleAspectsComposerService.haveAspect` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/triple-aspects/modules/triple-aspects-detector/triple-aspects-detector.service.ts:296` |
| `TripleAspectsService.haveAspect` | 1 | `TripleAspectsService.some(…)` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/triple-aspects/triple-aspects.service.ts:57` |
| `TripleAspectsService.flatMap(…)` | 1 | `TripleAspectsComposerService.buildShapeEvents` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/triple-aspects/triple-aspects.service.ts:105` |
| `TripleAspectsService.groupBy(…)` | 1 | `TripleAspectsComposerService.getProgressiveGroupKey` | `projects/caelundas/caelundas-cli/src/modules/perfective/modules/aspects/modules/composite-aspects/modules/triple-aspects/triple-aspects.service.ts:118` |
| `AnnualSolarCycleEdgesService.flatMap(…)` | 1 | `BoundarySearchService.findEdgeEvents` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/annual-solar-cycle-edges/annual-solar-cycle-edges.service.ts:121` |
| `AnnualSolarCycleEdgesService.detectAt` | 1 | `AnnualSolarCycleEdgesService.detectPointAt` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/annual-solar-cycle-edges/annual-solar-cycle-edges.service.ts:123` |
| `AnnualSolarCycleEdgesService.stateAt` | 1 | `AnnualSolarCycleEdgesService.getSunLongitude` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/annual-solar-cycle-edges/annual-solar-cycle-edges.service.ts:124` |
| `AnnualSolarCycleEdgesService.detectAt` | 1 | `AnnualSolarCycleEdgesService.detectApsisAt` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/annual-solar-cycle-edges/annual-solar-cycle-edges.service.ts:133` |
| `DailyCyclesEdgesService.findEdgeEvents` | 1 | `BoundarySearchService.findEdgeEvents` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/daily-cycles-edges/daily-cycles-edges.service.ts:69` |
| `DeclinationAspectsEdgesService.leapMinutes` | 1 | `BoundarySearchService.getLeapMinutes` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/declination-aspects-edges/declination-aspects-edges.service.ts:91` |
| `DeclinationAspectsEdgesService.findEdgeEvents` | 1 | `DeclinationAspectsEdgesService.findBoundariesAt` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/declination-aspects-edges/declination-aspects-edges.service.ts:132` |
| `EclipsesEdgesService.filter(…)` | 1 | `EclipsesEdgesService.isUnderway` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/eclipses-edges/eclipses-edges.service.ts:150` |
| `EclipsesEdgesService.flatMap(…)` | 1 | `EclipsesEdgesService.detectOver` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/eclipses-edges/eclipses-edges.service.ts:151` |
| `EclipsesEdgesService.map(…)` | 1 | `BoundarySearchService.clip` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/eclipses-edges/eclipses-edges.service.ts:162` |
| `MonthlyLunarCycleEdgesService.findEdgeEvents` | 1 | `BoundarySearchService.findEdgeEvents` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/monthly-lunar-cycle-edges/monthly-lunar-cycle-edges.service.ts:124` |
| `MonthlyLunarCycleEdgesService.detectAt` | 1 | `MonthlyLunarCycleEdgesService.detectPhaseAt` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/monthly-lunar-cycle-edges/monthly-lunar-cycle-edges.service.ts:127` |
| `MonthlyLunarCycleEdgesService.stateAt` | 1 | `MonthlyLunarCycleEdgesService.getElongation` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/monthly-lunar-cycle-edges/monthly-lunar-cycle-edges.service.ts:128` |
| `MonthlyLunarCycleEdgesService.detectAt` | 1 | `MonthlyLunarCycleEdgesService.detectApsisAt` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/monthly-lunar-cycle-edges/monthly-lunar-cycle-edges.service.ts:134` |
| `PhasesEdgesService.search` | 1 | `BoundarySearchService.findBeyondLimit` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/phases-edges/phases-edges.service.ts:133` |
| `PhasesEdgesService.isInside` | 1 | `PhasesEdgesService.getVisibility` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/phases-edges/phases-edges.service.ts:137` |
| `PhasesEdgesService.find(…)` | 1 | `PhasesEdgesService.some(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/phases-edges/phases-edges.service.ts:154` |
| `PhasesEdgesService.findPeak` | 1 | `PhasesEdgesService.getSeparation` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/phases-edges/phases-edges.service.ts:169` |
| `PhasesEdgesService.findEdgeEvents` | 1 | `PhasesEdgesService.flatMap(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/phases-edges/phases-edges.service.ts:253` |
| `PhasesEdgesService.detectAt` | 1 | `PhasesEdgesService.detectAt` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/phases-edges/phases-edges.service.ts:256` |
| `PhasesEdgesService.isBoundary` | 1 | `PhasesEdgesService.some(…)` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/phases-edges/phases-edges.service.ts:257` |
| `PhasesEdgesService.stateAt` | 1 | `PhasesEdgesService.getVisibility` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/phases-edges/phases-edges.service.ts:261` |
| `PhasesEdgesService.flatMap(…)` | 1 | `PhasesEdgesService.findElongation` | `projects/caelundas/caelundas-cli/src/modules/calendar-events/modules/detect-events/modules/progressive/modules/phases-edges/phases-edges.service.ts:266` |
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
