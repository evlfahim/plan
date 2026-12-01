// Built-in level library + URL-hash sharing.
import type { LevelData } from './level.ts';
import { parseLevel } from './level.ts';
import { createGearGate } from './gears.ts';
import { createTideTile } from './tides.ts';

export const BUILT_IN_LEVELS: LevelData[] = [
  {
    name: 'Demo',
    width: 12, height: 12, seed: 7,
    start: { x: 0, y: 0 }, end: { x: 11, y: 11 },
    gates: [createGearGate(5, 5, 4, { phase: 0, openFraction: 0.5 }), createGearGate(8, 8, 3, { phase: 1, openFraction: 0.5 })],
    tides: [createTideTile(3, 8, 5, { floodFraction: 0.5 }), createTideTile(9, 3, 4, { phase: 2, floodFraction: 0.5 })],
    par: 45,
  },
  {
    name: 'Tide Alley',
    width: 10, height: 10, seed: 21,
    start: { x: 0, y: 0 }, end: { x: 9, y: 9 },
    gates: [createGearGate(4, 4, 3, { openFraction: 0.5 })],
    tides: [createTideTile(5, 2, 4, { floodFraction: 0.5 }), createTideTile(2, 6, 6, { phase: 1, floodFraction: 0.6 })],
    par: 40,
  },
  {
    name: 'Gear Maze',
    width: 14, height: 14, seed: 99,
    start: { x: 0, y: 0 }, end: { x: 13, y: 13 },
    gates: [createGearGate(3, 7, 4, { openFraction: 0.5 }), createGearGate(10, 6, 5, { phase: 2, openFraction: 0.4 }), createGearGate(7, 10, 3, { phase: 1, openFraction: 0.5 })],
    tides: [createTideTile(6, 3, 5, { floodFraction: 0.5 }), createTideTile(11, 11, 4, { phase: 1, floodFraction: 0.5 })],
    par: 70,
  },
];

/** Encode a level as a URL-hash-safe string (base64url of JSON). */
export function encodeLevelHash(level: LevelData): string {
  const json = JSON.stringify(level);
  const b64 = btoa(unescape(encodeURIComponent(json)));
  return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/** Decode a URL-hash-safe string back into a validated LevelData. */
export function decodeLevelHash(hash: string): LevelData {
  let s = hash.trim();
  if (s.startsWith('#')) s = s.slice(1);
  if (s.startsWith('level=')) s = s.slice('level='.length);
  const b64 = s.replace(/-/g, '+').replace(/_/g, '/');
  const padded = b64 + '='.repeat((4 - (b64.length % 4)) % 4);
  const json = decodeURIComponent(escape(atob(padded)));
  return parseLevel(json);
}

/** Read a level from the current URL hash, or null if absent/invalid. */
export function levelFromHash(hash: string): LevelData | null {
  if (!hash || hash === '#') return null;
  try { return decodeLevelHash(hash); } catch { return null; }
}
