/*
 * Copyright (C) 2026 Keenin Krehbiel
 * Written entirely by Grok (xAI). SPDX-License-Identifier: GPL-2.0-only
 */

import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  daylightDarknessText,
  formatDate,
  formatDaylightChange,
  formatMonth,
  formatSolarDayLength,
  formatUnsignedMinSec,
  formatWeekday,
} from '../src/format.js';
import {
  applyLanguageChoice,
  resolveLanguage,
  STRINGS,
  t,
} from '../src/i18n.js';
import { SolarDayTotal } from '../src/solar-day-total.js';
import { SolarEngine } from '../src/solar-engine.js';
import { renderView } from '../src/present.js';
import { loadSettings, normalizeSettings, saveSettings } from '../src/storage.js';

test('every English key has a Spanish key and the reverse', () => {
  const english = Object.keys(STRINGS.en).sort();
  const spanish = Object.keys(STRINGS.es).sort();
  assert.deepEqual(spanish, english);
  for (const key of english) {
    assert.equal(typeof STRINGS.en[key], 'string', key);
    assert.equal(typeof STRINGS.es[key], 'string', key);
    assert.notEqual(STRINGS.en[key], '', key);
    assert.notEqual(STRINGS.es[key], '', key);
  }
});

test('Auto picks Spanish for es device languages and English otherwise', () => {
  assert.equal(resolveLanguage('auto', 'es'), 'es');
  assert.equal(resolveLanguage('auto', 'es-MX'), 'es');
  assert.equal(resolveLanguage('auto', 'es-419'), 'es');
  assert.equal(resolveLanguage('auto', 'ES-ar'), 'es');
  assert.equal(resolveLanguage('auto', 'en-US'), 'en');
  assert.equal(resolveLanguage('auto', 'fr-FR'), 'en');
  assert.equal(resolveLanguage('auto', ''), 'en');
  assert.equal(resolveLanguage('en', 'es-MX'), 'en');
  assert.equal(resolveLanguage('es', 'en-US'), 'es');
  assert.equal(resolveLanguage('nope', 'es-MX'), 'es');
});

test('the saved language choice persists with the other settings', () => {
  const storage = memoryStorage();
  saveSettings({
    textScale: 'large',
    mode: 'manual',
    manualLat: '0',
    manualLon: '0',
    showDebug: true,
    language: 'es',
  }, storage);
  assert.deepEqual(loadSettings(storage), {
    textScale: 'large',
    mode: 'manual',
    manualLat: '0',
    manualLon: '0',
    showDebug: true,
    language: 'es',
  });

  storage.setItem('solartime.settings', JSON.stringify({
    textScale: 'small',
    mode: 'manual',
    manualLat: '10',
    manualLon: '20',
    showDebug: false,
  }));
  const upgraded = loadSettings(storage);
  assert.equal(upgraded.language, 'auto');
  assert.equal(upgraded.textScale, 'small');
  assert.equal(upgraded.manualLat, '10');
  assert.equal(upgraded.manualLon, '20');
  assert.equal(normalizeSettings({ language: 'auto' }).language, 'auto');
  assert.equal(normalizeSettings({ language: 'de' }).language, 'auto');
});

test('Spanish durations and dates use the Spanish locale', () => {
  assert.equal(formatSolarDayLength(3 * 60 + 15, 'es'), 'Día solar 24\u00a0h 03\u00a0min 15\u00a0s');
  assert.equal(formatSolarDayLength(0, 'es'), 'Día solar 24\u00a0h 00\u00a0min 00\u00a0s');
  assert.equal(
    daylightDarknessText({
      isPolarDay: false,
      isPolarNight: false,
      daylightSeconds: 12 * 3600 + 7 * 60,
    }, 'es'),
    'Luz del día 12\u00a0h 07\u00a0min\u00a0· Oscuridad\u00a011\u00a0h 53\u00a0min',
  );
  assert.equal(
    daylightDarknessText({ isPolarDay: true, daylightSeconds: 86400 }, 'es'),
    'Luz del día 24\u00a0h\u00a0· Oscuridad\u00a00\u00a0h',
  );
  assert.equal(formatDaylightChange(-(2 * 60 + 10), 'es'), '−2\u00a0min 10\u00a0s respecto a ayer');
  assert.equal(formatUnsignedMinSec(7 * 60 + 52, 'es'), '7\u00a0min 52\u00a0s');

  const noon = Date.UTC(2024, 2, 20, 12, 0, 0);
  assert.equal(formatWeekday(noon, 'UTC', 'es'), 'miércoles');
  assert.equal(formatMonth(noon, 'UTC', 'es'), 'marzo');
  assert.match(formatDate(noon, 'UTC', 'es'), /miércoles/);
  assert.match(formatDate(noon, 'UTC', 'es'), /marzo/);
  assert.match(formatDate(noon, 'UTC', 'es'), /2024/);
  assert.equal(formatWeekday(noon, 'UTC', 'en'), 'Wednesday');
  assert.equal(formatMonth(noon, 'UTC', 'en'), 'March');
});

test('Spanish render uses translated labels and west longitude', () => {
  const now = Date.UTC(2024, 2, 20, 12, 0, 0, 0);
  const view = renderView({
    now,
    location: {
      latitude: 0,
      longitude: -1,
      eastSpeedMps: 0,
      speedMps: 0,
      accuracyM: null,
      hasFix: true,
      source: 'manual',
    },
    permission: 'granted',
    dayTotal: new SolarDayTotal(),
    engine: new SolarEngine(),
    timeZone: 'UTC',
    language: 'es',
  });
  assert.equal(view.solarVelocityText.startsWith('Velocidad solar '), true);
  assert.equal(view.runningTotalText, 'Día solar 24\u00a0h 00\u00a0min 00\u00a0s');
  assert.match(view.sunTimesText, /Salida\u00a0/);
  assert.match(view.sunTimesText, /Mediodía\u00a0/);
  assert.match(view.sunTimesText, /Puesta\u00a0/);
  assert.match(view.eotText, /^Ecuación del tiempo /);
  assert.equal(view.locationText, 'Manual 0.0000°N  1.0000°O');
  assert.match(view.daylightText, /^Luz del día /);
  assert.match(view.civilOffsetText, /hora civil/);
  assert.equal(applyLanguageChoice('es', 'en-US'), 'es');
  assert.equal(t('settings', {}, 'es'), 'Ajustes');
  applyLanguageChoice('en', 'en-US');
});

function memoryStorage(initial = {}) {
  const data = new Map(Object.entries(initial));
  return {
    getItem(key) {
      return data.has(key) ? data.get(key) : null;
    },
    setItem(key, value) {
      data.set(key, String(value));
    },
    removeItem(key) {
      data.delete(key);
    },
  };
}
