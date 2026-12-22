// 🔐 Private Constants

// 🔑 Public Constants

/** Days in a Julian century. */
export const DAYS_PER_CENTURY = 36_525;

/** Minutes in one day. */
export const MINUTES_PER_DAY = 1440;

/** Radians in one degree. */
export const RADIANS_PER_DEGREE = Math.PI / 180;

/** Radians in one arcsecond. */
export const RADIANS_PER_ARCSECOND = RADIANS_PER_DEGREE / 3600;

/** The Julian Day of the J2000.0 epoch, from which precession is counted. */
export const JULIAN_DAY_J2000 = 2_451_545;

/** The mean obliquity of the ecliptic at J2000.0, in degrees. */
export const OBLIQUITY_J2000_DEGREES = 23.439_291_1;
