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

import { SECONDS_PER_DAY, SolarEngine, wrapSignedSeconds } from './solar-engine.js';
import {
  civilClock,
  civilOffsetMessage,
  daylightDarknessText,
  formatCoordinatePair,
  formatDaylightChange,
  formatFixed,
  formatHms,
  formatSolarDayLength,
  sunTimesText,
} from './format.js';
import { t } from './i18n.js';
import { gpsIntervalMillis } from './location-policy.js';
import { normalizeLastFix } from './storage.js';

export const UI_PERIOD_MS = 100;
export const PERSIST_INTERVAL_MS = 60_000;

const SOLAR_PLACEHOLDER = '--:--:--.-';

/**
 * Port of SolarViewModel.render. Recording the 24-hour window is part of
 * rendering, same as the Android view model.
 */
export function renderView({
  now,
  location,
  permission,
  providerUnavailable = false,
  showDebug = false,
  manualEditorOpen = false,
  dayTotal,
  engine = new SolarEngine(),
  timeZone,
  language = 'en',
  locale,
}) {
  const gpsAllowed = permission === 'granted';
  const status = locationStatus(location, permission, providerUnavailable, gpsAllowed);
  const trackGps = (permission === 'granted' || permission === 'prompt') &&
    location.source !== 'manual';
  const showManualEntry = location.source === 'manual' ||
    status === 'denied' ||
    status === 'unavailable' ||
    manualEditorOpen;
  const { text: regularTimeText, localSeconds } = civilClock(now, timeZone, language, locale);
  const interval = gpsIntervalMillis(location.speedMps);

  if (!location.hasFix) {
    return {
      regularTimeText,
      solarTimeText: SOLAR_PLACEHOLDER,
      solarVelocityText: '',
      runningTotalText: '',
      eotText: '',
      civilOffsetText: '',
      locationText: locationMessage(status, language),
      sunTimesText: '',
      daylightText: '',
      daylightChangeText: '',
      engineStatusText: t('engineWaiting', {}, language),
      showEngineStatus: showDebug,
      polar: false,
      locationStatus: status,
      showManualEntry,
      showPermissionBanner: status === 'denied' || status === 'need',
      showUseGps: showManualEntry && permission !== 'unsupported' && location.source !== 'gps',
      trackGps,
      gpsIntervalMillis: interval,
      sunAltitudeDeg: 0,
      solarTimeFraction: 0.5,
      sunriseFraction: null,
      sunsetFraction: null,
      polarDay: false,
      polarNight: false,
      solarClockContentDescription: t('solarTimeUnavailable', {}, language),
      sunArcContentDescription: '',
      showSunArc: false,
    };
  }

  const data = engine.calculate(location.latitude, location.longitude, location.eastSpeedMps, now);
  dayTotal.record(now, data.longitudeOffsetSeconds);
  const runningTotalSeconds = dayTotal.totalSeconds(now, data.longitudeOffsetSeconds);
  const solarText = formatHms(data.solarTimeSeconds, true, language, locale);

  return {
    regularTimeText,
    solarTimeText: solarText,
    solarVelocityText: t('solarVelocity', { value: formatFixed(data.solarVelocity, 5, { language, locale }) }, language),
    runningTotalText: formatSolarDayLength(runningTotalSeconds, language, locale),
    eotText: t('equationOfTime', { value: formatFixed(data.eotSeconds / 60, 1, { signed: true, language, locale }) }, language),
    civilOffsetText: civilOffsetMessage(wrapSignedSeconds(localSeconds - data.solarTimeSeconds), language, locale),
    locationText: locationFixText(location, language, locale),
    sunTimesText: sunTimesText(data, timeZone, language, locale),
    daylightText: daylightDarknessText(data, language, locale),
    daylightChangeText: daylightChangeVersusYesterday(engine, location, now, data, language, locale),
    engineStatusText: t('engineStatus', {
      ui: formatFixed(1000 / UI_PERIOD_MS, 0, { language, locale }),
      gps: formatFixed(1000 / interval, 1, { language, locale }),
    }, language),
    showEngineStatus: showDebug,
    polar: data.isPolarDampened,
    locationStatus: status,
    showManualEntry,
      showPermissionBanner: status === 'denied',
      showUseGps: showManualEntry && permission !== 'unsupported' && location.source !== 'gps',
    trackGps,
    gpsIntervalMillis: interval,
    sunAltitudeDeg: data.sunAltitudeDeg,
    solarTimeFraction: data.solarTimeSeconds / SECONDS_PER_DAY,
    sunriseFraction: data.sunriseSolarSeconds == null ? null : data.sunriseSolarSeconds / SECONDS_PER_DAY,
    sunsetFraction: data.sunsetSolarSeconds == null ? null : data.sunsetSolarSeconds / SECONDS_PER_DAY,
    polarDay: data.isPolarDay,
    polarNight: data.isPolarNight,
    solarClockContentDescription: t('apparentSolarTimeAria', { time: formatHms(data.solarTimeSeconds, false, language, locale) }, language),
    sunArcContentDescription: t('sunAltitude', { value: formatFixed(data.sunAltitudeDeg, 0, { language, locale }) }, language),
    showSunArc: status === 'gps' || status === 'manual' || status === 'stale',
  };
}

function daylightChangeVersusYesterday(engine, location, now, today, language, locale) {
  if (today.daylightSeconds == null) return '';
  const yesterday = engine.calculate(
    location.latitude,
    location.longitude,
    0,
    now - SECONDS_PER_DAY * 1000,
  );
  if (yesterday.daylightSeconds == null) return '';
  return formatDaylightChange(today.daylightSeconds - yesterday.daylightSeconds, language, locale);
}

function locationStatus(location, permission, providerUnavailable, gpsAllowed) {
  if (location.source === 'manual') return 'manual';
  if (!gpsAllowed && permission === 'denied') return 'denied';
  if (permission === 'unsupported') return 'unavailable';
  // A saved fix can paint before the permission query returns. Denied
  // and unsupported still fall through so the banner and manual entry stay.
  if (location.stale && location.hasFix) return 'stale';
  if (!gpsAllowed) return 'need';
  if (providerUnavailable && !location.hasFix) return 'unavailable';
  if (location.hasFix) return 'gps';
  return 'waiting';
}

function locationMessage(status, language) {
  if (status === 'need' || status === 'denied') {
    return t('locationNeeded', {}, language);
  }
  if (status === 'unavailable') return t('locationUnavailable', {}, language);
  if (status === 'waiting') return t('waitingGps', {}, language);
  return '';
}

function locationFixText(location, language, locale) {
  const pair = formatCoordinatePair(location.latitude, location.longitude, language, locale);
  if (location.source === 'manual') return t('manualLocation', { pair }, language);
  if (location.stale) {
    if (location.accuracyM != null) {
      return t('lastKnownStaleAccuracy', {
        pair,
        accuracy: formatFixed(location.accuracyM, 0, { language, locale }),
      }, language);
    }
    return t('lastKnownStale', { pair }, language);
  }
  if (location.accuracyM != null) {
    return t('accuracySuffix', {
      pair,
      accuracy: formatFixed(location.accuracyM, 0, { language, locale }),
    }, language);
  }
  return pair;
}

/** Saved GPS sample used until a fresh fix arrives. Speed is unknown, so it stays 0. */
export function locationFromSavedFix(saved) {
  const fix = normalizeLastFix(saved);
  if (!fix) return null;
  return {
    latitude: fix.latitude,
    longitude: fix.longitude,
    eastSpeedMps: 0,
    speedMps: 0,
    accuracyM: fix.accuracy,
    hasFix: true,
    source: 'gps',
    stale: true,
    coarse: false,
    timestamp: fix.timestamp,
  };
}

/**
 * Manual coordinates win. Otherwise the saved fix is the initial
 * location and the sample "Use location" can return to.
 */
export function chooseBootLocation({ manual = null, saved = null } = {}) {
  const savedLocation = locationFromSavedFix(saved);
  if (manual) return { location: manual, lastGps: savedLocation };
  if (savedLocation) return { location: savedLocation, lastGps: savedLocation };
  return { location: emptyLocation(), lastGps: null };
}

export function emptyLocation() {
  return {
    latitude: 0,
    longitude: 0,
    eastSpeedMps: 0,
    speedMps: 0,
    accuracyM: null,
    hasFix: false,
    source: 'none',
  };
}
