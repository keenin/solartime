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

export const LANGUAGE_CHOICES = ['auto', 'en', 'es'];

export const STRINGS = {
  en: {
    appName: 'Solar Time',
    metaDescription: 'Apparent solar time, the equation of time, and sunrise, sunset, daylight, and darkness for where you are.',
    settings: 'Settings',
    closeSettings: 'Close settings',
    polarWarning: 'Polar zone — east-west rate dampened',
    permissionBanner: 'Location permission needed — tap to allow, or enter coordinates',
    civilTime: 'Civil time',
    apparentSolarTime: 'Apparent solar time',
    solarTimeUnavailable: 'Solar time unavailable',
    solarDayLength: 'Solar day length',
    waitingGps: 'Waiting for GPS…',
    latitude: 'Latitude',
    longitude: 'Longitude',
    useLocation: 'Use location',
    setLocation: 'Set location',
    language: 'Language',
    languageAuto: 'Auto (device language)',
    languageEnglish: 'English',
    languageSpanish: 'Español',
    textSize: 'Text size',
    small: 'Small',
    default: 'Default',
    large: 'Large',
    extraLarge: 'Extra large',
    showEngineRate: 'Show engine rate',
    settingsNote: 'Coordinates, text size, language, and the 24-hour movement history stay on this device.',
    noscript: 'Solar Time needs JavaScript to run the clock. Nothing is sent to a server.',
    webVersion: 'Web version {version}',
    invalidLocation: 'Enter latitude −90 to 90 and longitude −180 to 180',
    locationBlocked: 'Location permission is blocked for this site. Enter coordinates, or allow location and try again.',
    engineWaiting: 'Engine: waiting',
    locationNeeded: 'Location permission needed — tap to allow, or enter coordinates',
    locationUnavailable: 'Location unavailable — enter coordinates',
    solarVelocity: 'Solar velocity {value}x',
    equationOfTime: 'Equation of time {value} min',
    engineStatus: 'Engine: {ui} Hz · GPS {gps} Hz',
    apparentSolarTimeAria: 'Apparent solar time {time}',
    sunAltitude: 'Sun altitude {value} degrees',
    manualLocation: 'Manual {pair}',
    lastKnownStale: 'Last known (stale) {pair}',
    lastKnownStaleAccuracy: 'Last known (stale) {pair}  ±{accuracy} m',
    accuracySuffix: '{pair}  ±{accuracy} m',
    civilMatches: 'Civil time matches the sun',
    civilAhead: 'Civil time is {amount} ahead of the sun',
    civilBehind: 'Civil time is {amount} behind the sun',
    solarDay: 'Solar day {duration}',
    daylightDarkness: 'Daylight {daylight} · Darkness {darkness}',
    hoursOnly: '{hours}h',
    hoursMinutes: '{hours}h {minutes}m',
    vsYesterday: '{delta} vs yesterday',
    sunUpAllDay: 'Sun up all day · Noon {noon}',
    sunDownAllDay: 'Sun down all day',
    riseNoonSet: 'Rise {rise}    Noon {noon}    Set {set}',
    noonOnly: 'Noon {noon}',
    hemisphereN: 'N',
    hemisphereS: 'S',
    hemisphereE: 'E',
    hemisphereW: 'W',
    compactHms: '{sign}{hours}h {minutes}m {seconds}s',
    compactMs: '{sign}{minutes}m {seconds}s',
    compactS: '{sign}{seconds}s',
    solarDayHms: '{sign}{hours}h {minutes}m {seconds}s',
    durationHMinSec: '{hours} h {minutes} min {seconds} sec',
    durationMinSec: '{minutes} min {seconds} sec',
    durationSec: '{seconds} sec',
  },
  es: {
    appName: 'Hora solar',
    metaDescription: 'Hora solar aparente, la ecuación del tiempo, y la salida, la puesta, la luz del día y la oscuridad donde estás.',
    settings: 'Ajustes',
    closeSettings: 'Cerrar ajustes',
    polarWarning: 'Zona polar. Se reduce el movimiento este-oeste',
    permissionBanner: 'Se necesita permiso de ubicación. Toca para permitir, o escribe coordenadas',
    civilTime: 'Hora civil',
    apparentSolarTime: 'Hora solar aparente',
    solarTimeUnavailable: 'Hora solar no disponible',
    solarDayLength: 'Duración del día solar',
    waitingGps: 'Esperando el GPS…',
    latitude: 'Latitud',
    longitude: 'Longitud',
    useLocation: 'Usar ubicación',
    setLocation: 'Fijar ubicación',
    language: 'Idioma',
    languageAuto: 'Auto (idioma del dispositivo)',
    languageEnglish: 'English',
    languageSpanish: 'Español',
    textSize: 'Tamaño del texto',
    small: 'Pequeño',
    default: 'Predeterminado',
    large: 'Grande',
    extraLarge: 'Extra grande',
    showEngineRate: 'Mostrar tasa del motor',
    settingsNote: 'Las coordenadas, el tamaño del texto, el idioma y el historial de 24 horas se quedan en este dispositivo.',
    noscript: 'Hora solar necesita JavaScript para el reloj. No se envía nada a un servidor.',
    webVersion: 'Versión web {version}',
    invalidLocation: 'Escribe latitud de −90 a 90 y longitud de −180 a 180',
    locationBlocked: 'El permiso de ubicación está bloqueado en este sitio. Escribe coordenadas, o permite la ubicación e inténtalo de nuevo.',
    engineWaiting: 'Motor: en espera',
    locationNeeded: 'Se necesita permiso de ubicación. Toca para permitir, o escribe coordenadas',
    locationUnavailable: 'Ubicación no disponible. Escribe coordenadas',
    solarVelocity: 'Velocidad solar {value}x',
    equationOfTime: 'Ecuación del tiempo {value} min',
    engineStatus: 'Motor: {ui} Hz · GPS {gps} Hz',
    apparentSolarTimeAria: 'Hora solar aparente {time}',
    sunAltitude: 'Altura del sol {value} grados',
    manualLocation: 'Manual {pair}',
    lastKnownStale: 'Última conocida (antigua) {pair}',
    lastKnownStaleAccuracy: 'Última conocida (antigua) {pair}  ±{accuracy} m',
    accuracySuffix: '{pair}  ±{accuracy} m',
    civilMatches: 'La hora civil coincide con el sol',
    civilAhead: 'La hora civil va {amount} adelante del sol',
    civilBehind: 'La hora civil va {amount} atrás del sol',
    solarDay: 'Día solar {duration}',
    daylightDarkness: 'Luz del día {daylight}\u00a0· Oscuridad\u00a0{darkness}',
    hoursOnly: '{hours}\u00a0h',
    hoursMinutes: '{hours}\u00a0h {minutes}\u00a0min',
    vsYesterday: '{delta} respecto a ayer',
    sunUpAllDay: 'Sol arriba todo el día · Mediodía\u00a0{noon}',
    sunDownAllDay: 'Sol abajo todo el día',
    riseNoonSet: 'Salida\u00a0{rise}  Mediodía\u00a0{noon}  Puesta\u00a0{set}',
    noonOnly: 'Mediodía\u00a0{noon}',
    hemisphereN: 'N',
    hemisphereS: 'S',
    hemisphereE: 'E',
    hemisphereW: 'O',
    compactHms: '{sign}{hours}\u00a0h {minutes}\u00a0min {seconds}\u00a0s',
    compactMs: '{sign}{minutes}\u00a0min {seconds}\u00a0s',
    compactS: '{sign}{seconds}\u00a0s',
    solarDayHms: '{sign}{hours}\u00a0h {minutes}\u00a0min {seconds}\u00a0s',
    durationHMinSec: '{hours}\u00a0h {minutes}\u00a0min {seconds}\u00a0s',
    durationMinSec: '{minutes}\u00a0min {seconds}\u00a0s',
    durationSec: '{seconds}\u00a0s',
  },
};

let activeLanguage = 'en';

export function normalizeLanguageChoice(value) {
  return LANGUAGE_CHOICES.includes(value) ? value : 'auto';
}

/** Auto uses Spanish when the device language starts with es. */
export function resolveLanguage(choice, deviceLanguage = '') {
  const normalized = normalizeLanguageChoice(choice);
  if (normalized === 'en' || normalized === 'es') return normalized;
  return String(deviceLanguage).toLowerCase().startsWith('es') ? 'es' : 'en';
}

export function localeFor(language) {
  return language === 'es' ? 'es-419' : 'en-US';
}

export function applyLanguageChoice(choice, deviceLanguage = '') {
  activeLanguage = resolveLanguage(choice, deviceLanguage);
  return activeLanguage;
}

export function activeLanguageCode() {
  return activeLanguage;
}

export function activeLocale() {
  return localeFor(activeLanguage);
}

export function t(key, vars = {}, language = activeLanguage) {
  const table = STRINGS[language] || STRINGS.en;
  const template = table[key] ?? STRINGS.en[key] ?? key;
  return template.replace(/\{(\w+)\}/g, (_, name) => (vars[name] == null ? '' : String(vars[name])));
}
