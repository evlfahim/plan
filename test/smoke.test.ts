import { describe, it, expect } from 'vitest';
import { CORE_VERSION, createLevel } from '../src/core/index.ts';

describe('core scaffold', () => {
  it('exposes a version', () => {
    expect(CORE_VERSION).toBe('0.1.0');
  });

  it('creates a level with start and end corners', () => {
    const level = createLevel('test', 5, 4);
    expect(level.start).toEqual({ x: 0, y: 0 });
    expect(level.end).toEqual({ x: 4, y: 3 });
  });
});
