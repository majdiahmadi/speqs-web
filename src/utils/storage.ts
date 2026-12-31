import { type PackageId, type PaymentMode } from '../data/speqsData';

export const THEME_STORAGE_KEY = 'speqs-theme';
export const SELECTION_STORAGE_KEY = 'speqs-selection-v2';
export const MAX_SEARCH_LENGTH = 120;

export type ThemeMode = 'light' | 'dark';

export interface StoredSelection {
  packageIds: PackageId[];
  paymentMode: PaymentMode;
  recordedIds?: PackageId[];
}

const ALLOWED_PACKAGES: readonly PackageId[] = ['A', 'B', 'C', 'D', 'E', 'F'];
const ALLOWED_PACKAGES_SET = new Set<string>(ALLOWED_PACKAGES);

export function parseStoredSelection(raw: string | null): StoredSelection {
  if (!raw || raw.length > 512) {
    return { packageIds: [], paymentMode: 'penuh' };
  }

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') {
      return { packageIds: [], paymentMode: 'penuh' };
    }

    const record = parsed as Record<string, unknown>;
    const rawIds = Array.isArray(record.packageIds) ? record.packageIds : [];
    const seen = new Set<PackageId>();
    const packageIds: PackageId[] = [];

    for (const item of rawIds) {
      if (typeof item === 'string' && ALLOWED_PACKAGES_SET.has(item)) {
        const id = item as PackageId;
        if (!seen.has(id)) {
          seen.add(id);
          packageIds.push(id);
        }
      }
    }

    packageIds.sort(
      (a, b) => ALLOWED_PACKAGES.indexOf(a) - ALLOWED_PACKAGES.indexOf(b),
    );

    const paymentMode: PaymentMode =
      record.paymentMode === 'ansuran' ? 'ansuran' : 'penuh';

    const saved = record.recordedIds;
    return {
      packageIds,
      paymentMode,
      ...(Array.isArray(saved)
        ? { recordedIds: packageIds.filter((id) => saved.includes(id)) }
        : {}),
    };
  } catch {
    return { packageIds: [], paymentMode: 'penuh' };
  }
}

// Previous releases kept a plan indefinitely without asking. Carry that
// plan into the current tab once, without opting the visitor into persistence.
const LEGACY_SELECTION_KEY = 'speqs-selection-v1';

export function loadSelection() {
  try {
    // A session-only plan stays private to its tab if another tab opts in.
    const tab = window.sessionStorage.getItem(SELECTION_STORAGE_KEY);
    if (tab !== null) return { ...parseStoredSelection(tab), remember: false };
    const saved = window.localStorage.getItem(SELECTION_STORAGE_KEY);
    const raw = saved ?? window.localStorage.getItem(LEGACY_SELECTION_KEY);
    return { ...parseStoredSelection(raw), remember: saved !== null };
  } catch {
    return { ...parseStoredSelection(null), remember: false };
  }
}

export function saveSelection(
  selection: StoredSelection,
  remember: boolean,
): boolean {
  try {
    const safe = parseStoredSelection(JSON.stringify(selection));
    const empty = !safe.packageIds.length && safe.paymentMode === 'penuh';
    const value = JSON.stringify(safe);
    if (remember && !empty) {
      window.localStorage.setItem(SELECTION_STORAGE_KEY, value);
      window.sessionStorage.removeItem(SELECTION_STORAGE_KEY);
    } else if (empty) {
      window.sessionStorage.removeItem(SELECTION_STORAGE_KEY);
      if (remember) window.localStorage.removeItem(SELECTION_STORAGE_KEY);
    } else {
      window.sessionStorage.setItem(SELECTION_STORAGE_KEY, value);
    }
    window.localStorage.removeItem(LEGACY_SELECTION_KEY);
    return true;
  } catch {
    return false;
  }
}

export function forgetSelection(): boolean {
  try {
    window.localStorage.removeItem(SELECTION_STORAGE_KEY);
    window.localStorage.removeItem(LEGACY_SELECTION_KEY);
    return true;
  } catch {
    return false;
  }
}

export function parseStoredTheme(raw: string | null): ThemeMode | null {
  if (raw === 'dark' || raw === 'light') return raw;
  return null;
}

export function loadTheme(): ThemeMode {
  try {
    if (typeof window === 'undefined') return 'light';
    const docTheme = parseStoredTheme(
      document.documentElement.dataset.theme ?? null,
    );
    if (docTheme) return docTheme;

    const stored = parseStoredTheme(
      window.localStorage.getItem(THEME_STORAGE_KEY),
    );
    if (stored) return stored;

    return window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light';
  } catch {
    return 'light';
  }
}

export function saveTheme(theme: ThemeMode): void {
  try {
    if (typeof window === 'undefined') return;
    const root = document.documentElement;
    root.classList.add('theme-switching');
    root.dataset.theme = theme;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', theme === 'dark' ? '#0e2330' : '#0d3043');
    }
    // Force style flush while transitions are suspended so theme flips in one frame.
    void root.offsetHeight;
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        root.classList.remove('theme-switching');
      });
    });
    if (window.localStorage) {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    }
  } catch {
    // Ignore denied storage; DOM attribute still applies for current session.
  }
}
