/*
 * Copyright (C) 2026 Keenin Krehbiel
 *
 * THIS FILE WAS WRITTEN ENTIRELY BY ARTIFICIAL INTELLIGENCE (Grok, xAI).
 * No human authored this source code.
 *
 * SPDX-License-Identifier: GPL-2.0-only
 *
 * This program is free software; you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation; version 2 of the License.
 */

import { localeFor, t } from './i18n.js';
import { SECONDS_PER_DAY, wrapSeconds } from './solar-engine.js';

const numberFormats = new Map();
const dateFormats = new Map();
const partFormats = new Map();

function languageOf(language) {
  return language === 'es' ? 'es' : 'en';
}

function localeOf(language, locale) {
  return locale || localeFor(languageOf(language));
}

/** Half-up (half away from zero), no grouping, active locale digits. */
export function formatFixed(value, digits, { signed = false, language = 'en', locale } = {}) {
  const resolved = localeOf(language, locale);
  const key = `${resolved}:${digits}:${signed ? 1 : 0}`;
  let format = numberFormats.get(key);
  if (!format) {
    format = new Intl.NumberFormat(resolved, {
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
      useGrouping: false,
      roundingMode: 'halfExpand',
      signDisplay: signed ? 'always' : 'auto',
    });
    numberFormats.set(key, format);
  }
  return format.format(value);
}

function roundAwayFromZero(seconds) {
  const absRounded = Math.floor(Math.abs(seconds) + 0.5);
  return seconds < 0 ? -absRounded : absRounded;
}

function absHms(rounded) {
  const remaining = Math.abs(rounded);
  return {
    hours: Math.floor(remaining / 3600),
    minutes: Math.floor((remaining % 3600) / 60),
    secs: remaining % 60,
  };
}

function pad2(value, language = 'en', locale) {
  const digits = formatFixed(value, 0, { language, locale });
  return value < 10 ? `${formatFixed(0, 0, { language, locale })}${digits}` : digits;
}

export function formatSignedMinSec(seconds, language = 'en', locale) {
  const rounded = roundAwayFromZero(seconds);
  const { hours, minutes, secs } = absHms(rounded);
  const sign = rounded < 0 ? '-' : '+';
  const secText = pad2(secs, language, locale);
  if (hours > 0) {
    return `${sign}${t('durationHMinSec', {
      hours: formatFixed(hours, 0, { language, locale }),
      minutes: formatFixed(minutes, 0, { language, locale }),
      seconds: secText,
    }, language)}`;
  }
  return `${sign}${t('durationMinSec', {
    minutes: formatFixed(minutes, 0, { language, locale }),
    seconds: secText,
  }, language)}`;
}

export function formatUnsignedMinSec(seconds, language = 'en', locale) {
  const { hours, minutes, secs } = absHms(roundAwayFromZero(seconds));
  const secText = pad2(secs, language, locale);
  if (hours > 0) {
    return t('durationHMinSec', {
      hours: formatFixed(hours, 0, { language, locale }),
      minutes: formatFixed(minutes, 0, { language, locale }),
      seconds: secText,
    }, language);
  }
  if (minutes > 0) {
    return t('durationMinSec', {
      minutes: formatFixed(minutes, 0, { language, locale }),
      seconds: secText,
    }, language);
  }
  return t('durationSec', { seconds: formatFixed(secs, 0, { language, locale }) }, language);
}

/** Length of the solar day over the 24-hour movement window: 86400 + offset. */
export function formatSolarDayLength(offsetSeconds, language = 'en', locale) {
  const total = roundAwayFromZero(SECONDS_PER_DAY + offsetSeconds);
  const sign = total < 0 ? '−' : '';
  const { hours, minutes, secs } = absHms(total);
  const duration = t('solarDayHms', {
    sign,
    hours: formatFixed(hours, 0, { language, locale }),
    minutes: pad2(minutes, language, locale),
    seconds: pad2(secs, language, locale),
  }, language);
  return t('solarDay', { duration }, language);
}

const MINUTES_PER_DAY = SECONDS_PER_DAY / 60;

function formatHoursMinutes(totalMinutes, language = 'en', locale) {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (minutes === 0 && (hours === 0 || hours === 24)) {
    return t('hoursOnly', { hours: formatFixed(hours, 0, { language, locale }) }, language);
  }
  return t('hoursMinutes', {
    hours: formatFixed(hours, 0, { language, locale }),
    minutes: pad2(minutes, language, locale),
  }, language);
}

/** Today's daylight and darkness, rounded so the two parts add to 24h. */
export function daylightDarknessText(data, language = 'en', locale) {
  if (data == null || data.daylightSeconds == null) return '';
  const polarDay = t('daylightDarkness', {
    daylight: t('hoursOnly', { hours: formatFixed(24, 0, { language, locale }) }, language),
    darkness: t('hoursOnly', { hours: formatFixed(0, 0, { language, locale }) }, language),
  }, language);
  const polarNight = t('daylightDarkness', {
    daylight: t('hoursOnly', { hours: formatFixed(0, 0, { language, locale }) }, language),
    darkness: t('hoursOnly', { hours: formatFixed(24, 0, { language, locale }) }, language),
  }, language);
  if (data.isPolarDay) return polarDay;
  if (data.isPolarNight) return polarNight;
  const daylightMinutes = Math.round(data.daylightSeconds / 60);
  if (daylightMinutes >= MINUTES_PER_DAY) return polarDay;
  if (daylightMinutes <= 0) return polarNight;
  const darknessMinutes = MINUTES_PER_DAY - daylightMinutes;
  return t('daylightDarkness', {
    daylight: formatHoursMinutes(daylightMinutes, language, locale),
    darkness: formatHoursMinutes(darknessMinutes, language, locale),
  }, language);
}

/** Change in daylight versus the same place 24 hours earlier. Empty when it rounds to zero. */
export function formatDaylightChange(deltaSeconds, language = 'en', locale) {
  const rounded = roundAwayFromZero(deltaSeconds);
  if (rounded === 0) return '';
  const sign = rounded < 0 ? '−' : '+';
  const abs = Math.abs(rounded);
  const hours = Math.floor(abs / 3600);
  const minutes = Math.floor((abs % 3600) / 60);
  const secs = abs % 60;
  let delta;
  if (hours > 0) {
    delta = t('compactHms', {
      sign,
      hours: formatFixed(hours, 0, { language, locale }),
      minutes: formatFixed(minutes, 0, { language, locale }),
      seconds: pad2(secs, language, locale),
    }, language);
  } else if (minutes > 0) {
    delta = t('compactMs', {
      sign,
      minutes: formatFixed(minutes, 0, { language, locale }),
      seconds: pad2(secs, language, locale),
    }, language);
  } else {
    delta = t('compactS', {
      sign,
      seconds: formatFixed(secs, 0, { language, locale }),
    }, language);
  }
  return t('vsYesterday', { delta }, language);
}

function decimalSeparator(language = 'en', locale) {
  const resolved = localeOf(language, locale);
  let format = partFormats.get(resolved);
  if (!format) {
    format = new Intl.NumberFormat(resolved, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    partFormats.set(resolved, format);
  }
  return format.formatToParts(1.1).find((part) => part.type === 'decimal')?.value ?? '.';
}

export function formatHms(seconds, tenths, language = 'en', locale) {
  const wrapped = wrapSeconds(seconds);
  const totalTenths = clampInt(Math.trunc(wrapped * 10), 0, 863_999);
  const h = Math.floor(totalTenths / 36_000);
  const m = Math.floor(totalTenths / 600) % 60;
  const s = Math.floor(totalTenths / 10) % 60;
  const tenth = totalTenths % 10;
  const clock = `${pad2(h, language, locale)}:${pad2(m, language, locale)}:${pad2(s, language, locale)}`;
  return tenths ? `${clock}${decimalSeparator(language, locale)}${formatFixed(tenth, 0, { language, locale })}` : clock;
}

export function civilOffsetMessage(diffSeconds, language = 'en', locale) {
  if (Math.abs(diffSeconds) < 0.5) return t('civilMatches', {}, language);
  const amount = formatUnsignedMinSec(Math.abs(diffSeconds), language, locale);
  if (diffSeconds > 0) return t('civilAhead', { amount }, language);
  return t('civilBehind', { amount }, language);
}

export function formatLatitude(latitude, language = 'en', locale) {
  const hemisphere = latitude >= 0 ? t('hemisphereN', {}, language) : t('hemisphereS', {}, language);
  return `${formatFixed(Math.abs(latitude), 4, { language, locale })}°${hemisphere}`;
}

export function formatLongitude(longitude, language = 'en', locale) {
  const hemisphere = longitude >= 0 ? t('hemisphereE', {}, language) : t('hemisphereW', {}, language);
  return `${formatFixed(Math.abs(longitude), 4, { language, locale })}°${hemisphere}`;
}

export function formatCoordinatePair(latitude, longitude, language = 'en', locale) {
  return `${formatLatitude(latitude, language, locale)}  ${formatLongitude(longitude, language, locale)}`;
}

export function civilClock(utcMillis, timeZone, language = 'en', locale) {
  const date = new Date(utcMillis);
  const parts = zonedParts(date, timeZone, language, locale);
  const ms = date.getUTCMilliseconds();
  const text = `${parts.hour}:${parts.minute}:${parts.second}${decimalSeparator(language, locale)}${formatFixed(Math.floor(ms / 100), 0, { language, locale })}`;
  const localSeconds = Number(parts.hour) * 3600 +
    Number(parts.minute) * 60 +
    Number(parts.second) +
    ms / 1000;
  return { text, localSeconds };
}

export function formatLocalHm(utcMillis, timeZone, language = 'en', locale) {
  const parts = zonedParts(new Date(utcMillis), timeZone, language, locale);
  return `${parts.hour}:${parts.minute}`;
}

export function sunTimesText(data, timeZone, language = 'en', locale) {
  const noon = formatLocalHm(data.solarNoonUtcMillis, timeZone, language, locale);
  if (data.isPolarDay) return t('sunUpAllDay', { noon }, language);
  if (data.isPolarNight) return t('sunDownAllDay', {}, language);
  if (data.sunriseUtcMillis != null && data.sunsetUtcMillis != null) {
    const rise = formatLocalHm(data.sunriseUtcMillis, timeZone, language, locale);
    const set = formatLocalHm(data.sunsetUtcMillis, timeZone, language, locale);
    return t('riseNoonSet', { rise, noon, set }, language);
  }
  return t('noonOnly', { noon }, language);
}

export function formatDate(utcMillis, timeZone, language = 'en', locale) {
  return calendarFormat(language, locale, timeZone, {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date(utcMillis));
}

export function formatWeekday(utcMillis, timeZone, language = 'en', locale) {
  return calendarFormat(language, locale, timeZone, { weekday: 'long' }).format(new Date(utcMillis));
}

export function formatMonth(utcMillis, timeZone, language = 'en', locale) {
  return calendarFormat(language, locale, timeZone, { month: 'long' }).format(new Date(utcMillis));
}

function calendarFormat(language, locale, timeZone, options) {
  const resolved = localeOf(language, locale);
  const key = `${resolved}:${timeZone || ''}:${JSON.stringify(options)}`;
  let format = dateFormats.get(key);
  if (!format) {
    const next = { ...options };
    if (timeZone) next.timeZone = timeZone;
    format = new Intl.DateTimeFormat(resolved, next);
    dateFormats.set(key, format);
  }
  return format;
}

function zonedParts(date, timeZone, language = 'en', locale) {
  const resolved = localeOf(language, locale);
  const key = `${resolved}:${timeZone || ''}`;
  let format = dateFormats.get(key);
  if (!format) {
    const options = {
      hourCycle: 'h23',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    };
    if (timeZone) options.timeZone = timeZone;
    format = new Intl.DateTimeFormat(resolved, options);
    dateFormats.set(key, format);
  }
  const parts = format.formatToParts(date);
  const map = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  let hour = map.hour === '24' ? '00' : map.hour;
  hour = pad2(Number(hour), language, locale);
  return {
    hour,
    minute: pad2(Number(map.minute), language, locale),
    second: pad2(Number(map.second), language, locale),
  };
}

function clampInt(value, min, max) {
  return Math.min(max, Math.max(min, value));
}
