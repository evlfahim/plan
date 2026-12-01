import { describe, it, expect } from 'vitest';
import { BUILT_IN_LEVELS, encodeLevelHash, decodeLevelHash, levelFromHash } from '../src/core/library.ts';
import { parseLevel } from '../src/core/level.ts';

describe('built-in library', () => {
  it('contains valid levels', () => {
    expect(BUILT_IN_LEVELS.length).toBeGreaterThanOrEqual(3);
    for (const lvl of BUILT_IN_LEVELS) {
      expect(() => parseLevel(JSON.stringify(lvl))).not.toThrow();
    }
  });
});

describe('URL hash sharing', () => {
  it('round-trips a level', () => {
    for (const lvl of BUILT_IN_LEVELS) {
      const decoded = decodeLevelHash(encodeLevelHash(lvl));
      expect(decoded.name).toBe(lvl.name);
      expect(decoded.width).toBe(lvl.width);
      expect(decoded.height).toBe(lvl.height);
      expect(decoded.start).toEqual(lvl.start);
      expect(decoded.end).toEqual(lvl.end);
      expect(decoded.gates.length).toBe(lvl.gates.length);
      expect(decoded.tides.length).toBe(lvl.tides.length);
    }
  });

  it('levelFromHash parses #level=... and returns null on garbage', () => {
    const lvl = BUILT_IN_LEVELS[0];
    const hash = '#level=' + encodeLevelHash(lvl);
    expect(levelFromHash(hash)?.name).toBe(lvl.name);
    expect(levelFromHash('#level=!!!notbase64!!!')).toBeNull();
    expect(levelFromHash('')).toBeNull();
  });
});
