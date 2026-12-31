import { describe, expect, it } from 'vitest';
import { committed, gesture } from './motion';

describe('touch motion', () => {
  it('distinguishes a flick from a deliberate short pull', () => {
    const quick = gesture(0, 0, 0)(0, 45, 30);
    const slow = gesture(0, 0, 0)(0, 45, 180);
    expect(committed(quick.dy, quick.vy, 100)).toBe(true);
    expect(committed(slow.dy, slow.vy, 100)).toBe(false);
    expect(committed(10, 20, 100)).toBe(false);
  });

  it('lets a pause or a direction change cancel momentum', () => {
    const track = gesture(0, 0, 0);
    track(0, 50, 30);
    expect(track(0, 50, 175).vy).toBe(0);
    track(0, 170, 260);
    const up = track(0, 110, 300);
    expect(committed(up.dy, up.vy, 100)).toBe(false);
    expect(committed(145, 0, 100)).toBe(true);
  });

  it('measures gallery swipes independently of vertical motion', () => {
    const move = gesture(200, 300, 0);
    const { dx, dy, vx, vy } = move(160, 304, 30);
    expect(committed(-dx, -vx, 65)).toBe(true);
    expect(committed(dy, vy, 95)).toBe(false);
    expect(move(160, 304, 30).vx).toBe(vx);
  });
});
