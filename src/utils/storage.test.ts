import { describe, expect, it } from 'vitest';
import { parseStoredSelection, parseStoredTheme } from './storage';

describe('parseStoredSelection', () => {
  it('returns safe empty defaults for null, empty, or malformed JSON', () => {
    expect(parseStoredSelection(null)).toEqual({
      packageIds: [],
      paymentMode: 'penuh',
    });
    expect(parseStoredSelection('')).toEqual({
      packageIds: [],
      paymentMode: 'penuh',
    });
    expect(parseStoredSelection('{not-valid-json')).toEqual({
      packageIds: [],
      paymentMode: 'penuh',
    });
  });

  it('strictly filters tampered package IDs and invalid payment modes', () => {
    const tampered = JSON.stringify({
      packageIds: ['C', '<script>', 'Z', 123, 'A', 'A', null],
      paymentMode: 'free',
    });
    expect(parseStoredSelection(tampered)).toEqual({
      packageIds: ['A', 'C'],
      paymentMode: 'penuh',
    });
  });

  it('preserves valid ansuran selection and canonical package order', () => {
    const valid = JSON.stringify({
      packageIds: ['F', 'B'],
      paymentMode: 'ansuran',
    });
    expect(parseStoredSelection(valid)).toEqual({
      packageIds: ['B', 'F'],
      paymentMode: 'ansuran',
    });
  });

  it('rejects oversized storage payloads', () => {
    const oversized = JSON.stringify({
      packageIds: Array.from({ length: 200 }, () => 'A'),
      paymentMode: 'ansuran',
    });
    expect(parseStoredSelection(oversized)).toEqual({
      packageIds: [],
      paymentMode: 'penuh',
    });
  });
});

describe('parseStoredTheme', () => {
  it('allows only light or dark', () => {
    expect(parseStoredTheme('light')).toBe('light');
    expect(parseStoredTheme('dark')).toBe('dark');
    expect(parseStoredTheme('sepia')).toBeNull();
    expect(parseStoredTheme(null)).toBeNull();
  });
});
