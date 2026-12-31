import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  parseStoredSelection,
  parseStoredTheme,
  loadSelection,
  saveSelection,
  forgetSelection,
  SELECTION_STORAGE_KEY,
  type StoredSelection,
} from './storage';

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

function mockStorage() {
  const data = new Map<string, string>();
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => data.set(key, value),
    removeItem: (key: string) => data.delete(key),
  };
}

describe('planner privacy', () => {
  const plan: StoredSelection = { packageIds: ['B'], paymentMode: 'ansuran' };
  const legacy = 'speqs-selection-v1';
  const key = SELECTION_STORAGE_KEY;

  beforeEach(() => {
    vi.stubGlobal('window', {
      localStorage: mockStorage(),
      sessionStorage: mockStorage(),
    });
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('keeps the plan in this tab unless explicitly remembered', () => {
    expect(saveSelection(plan, false)).toBe(true);
    expect(window.localStorage.getItem(key)).toBeNull();
    expect(loadSelection()).toEqual({ ...plan, remember: false });
    expect(saveSelection(plan, true)).toBe(true);
    expect(window.sessionStorage.getItem(key)).toBeNull();
    expect(loadSelection()).toEqual({ ...plan, remember: true });
    expect(forgetSelection()).toBe(true);
    expect(saveSelection(plan, false)).toBe(true);
    expect(window.localStorage.getItem(key)).toBeNull();
    expect(loadSelection()).toEqual({ ...plan, remember: false });
  });

  it('does not merge a private tab with a different saved plan', () => {
    saveSelection(plan, false);
    window.localStorage.setItem(
      key,
      JSON.stringify({ ...plan, packageIds: ['C'] }),
    );
    expect(loadSelection()).toEqual({ ...plan, remember: false });
    saveSelection({ packageIds: [], paymentMode: 'penuh' }, false);
    expect(window.localStorage.getItem(key)).not.toBeNull();
  });

  it('moves a legacy choice into this tab without persistent consent', () => {
    window.localStorage.setItem(legacy, JSON.stringify(plan));
    const { remember, ...previous } = loadSelection();
    expect(remember).toBe(false);
    expect(saveSelection(previous, remember)).toBe(true);
    expect(window.localStorage.getItem(legacy)).toBeNull();
    expect(window.localStorage.getItem(key)).toBeNull();
    expect(loadSelection()).toEqual({ ...plan, remember: false });
  });

  it.each([true, false])(
    'clears stored choices when empty, remember=%s',
    (remember) => {
      saveSelection(plan, remember);
      saveSelection({ packageIds: [], paymentMode: 'penuh' }, remember);
      expect(window.localStorage.getItem(key)).toBeNull();
      expect(window.sessionStorage.getItem(key)).toBeNull();
      expect(loadSelection().remember).toBe(false);
    },
  );

  it('reports denied storage without crashing the planner', () => {
    vi.stubGlobal('window', {
      get localStorage() {
        throw Error('blocked');
      },
      sessionStorage: mockStorage(),
    });
    expect(loadSelection().remember).toBe(false);
    expect(saveSelection(plan, true)).toBe(false);
    expect(forgetSelection()).toBe(false);
  });
});
