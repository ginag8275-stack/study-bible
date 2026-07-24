import { describe, it, expect } from 'vitest';
import {
  getTranslation,
  getAvailableTranslations,
  getTranslationAttribution,
  getTranslationLabel,
  isTranslationAvailable,
  getAvailableTranslationIds,
  TRANSLATION_PROVIDERS,
  DEFAULT_PRIMARY,
  DEFAULT_SECONDARY,
} from '@/lib/bible/translations';

// ---------------------------------------------------------------------------
// getTranslation
// ---------------------------------------------------------------------------
describe('getTranslation', () => {
  it('returns KJV provider by id', () => {
    const t = getTranslation('kjv');
    expect(t).toBeDefined();
    expect(t!.id).toBe('kjv');
    expect(t!.name).toBe('King James Version');
    expect(t!.abbreviation).toBe('KJV');
  });

  it('returns WEB provider by id', () => {
    const t = getTranslation('web');
    expect(t).toBeDefined();
    expect(t!.name).toBe('World English Bible');
  });

  it('returns MSG provider by id (even though not available)', () => {
    const t = getTranslation('msg');
    expect(t).toBeDefined();
    expect(t!.id).toBe('msg');
    expect(t!.isAvailable).toBe(false);
    expect(t!.requiresApiKey).toBe(true);
  });

  it('returns CJB provider by id', () => {
    const t = getTranslation('cjb');
    expect(t).toBeDefined();
    expect(t!.id).toBe('cjb');
    expect(t!.providerType).toBe('messianic-jewish');
  });

  it('returns ASV provider by id', () => {
    const t = getTranslation('asv');
    expect(t).toBeDefined();
    expect(t!.license).toBe('public_domain');
    expect(t!.isAvailable).toBe(false);
  });

  it('returns undefined for unknown id', () => {
    expect(getTranslation('xyz')).toBeUndefined();
  });
});

// ---------------------------------------------------------------------------
// getAvailableTranslations
// ---------------------------------------------------------------------------
describe('getAvailableTranslations', () => {
  it('returns only currently available translations', () => {
    const available = getAvailableTranslations();
    const allAvailable = available.every(t => t.isAvailable === true);
    expect(allAvailable).toBe(true);
  });

  it('KJV is in available translations', () => {
    const available = getAvailableTranslations();
    expect(available.some(t => t.id === 'kjv')).toBe(true);
  });

  it('WEB is NOT available (database required, not connected)', () => {
    const available = getAvailableTranslations();
    expect(available.some(t => t.id === 'web')).toBe(false);
  });

  it('MSG is NOT available (requires API key)', () => {
    const available = getAvailableTranslations();
    expect(available.some(t => t.id === 'msg')).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// getTranslationAttribution
// ---------------------------------------------------------------------------
describe('getTranslationAttribution', () => {
  it('returns KJV attribution', () => {
    const attr = getTranslationAttribution('kjv');
    expect(attr).toContain('King James Version');
    expect(attr).toContain('Public domain');
  });

  it('returns MSG attribution with copyright', () => {
    const attr = getTranslationAttribution('msg');
    expect(attr).toContain('The Message');
    expect(attr).toContain('Copyright');
    expect(attr).toContain('NavPress');
  });

  it('returns CJB attribution with copyright', () => {
    const attr = getTranslationAttribution('cjb');
    expect(attr).toContain('Complete Jewish Bible');
    expect(attr).toContain('Copyright');
    expect(attr).toContain('Messianic Jewish Publishers');
  });

  it('falls back to uppercased id for unknown translation', () => {
    expect(getTranslationAttribution('xyz')).toBe('XYZ');
  });
});

// ---------------------------------------------------------------------------
// getTranslationLabel
// ---------------------------------------------------------------------------
describe('getTranslationLabel', () => {
  it('returns plain name for available translation (KJV)', () => {
    expect(getTranslationLabel('kjv')).toBe('King James Version');
  });

  it('appends "requires database" for WEB (public domain but not available)', () => {
    const label = getTranslationLabel('web');
    expect(label).toContain('requires database');
  });

  it('appends "requires license" for MSG (copyrighted, needs API)', () => {
    const label = getTranslationLabel('msg');
    expect(label).toContain('requires license');
  });

  it('appends "requires license" for CJB', () => {
    const label = getTranslationLabel('cjb');
    expect(label).toContain('requires license');
  });

  it('falls back to uppercased id for unknown translation', () => {
    expect(getTranslationLabel('xyz')).toBe('XYZ');
  });
});

// ---------------------------------------------------------------------------
// isTranslationAvailable
// ---------------------------------------------------------------------------
describe('isTranslationAvailable', () => {
  it('returns true for KJV', () => {
    expect(isTranslationAvailable('kjv')).toBe(true);
  });

  it('returns false for WEB', () => {
    expect(isTranslationAvailable('web')).toBe(false);
  });

  it('returns false for MSG', () => {
    expect(isTranslationAvailable('msg')).toBe(false);
  });

  it('returns false for unknown id', () => {
    expect(isTranslationAvailable('xyz')).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// getAvailableTranslationIds
// ---------------------------------------------------------------------------
describe('getAvailableTranslationIds', () => {
  it('returns array of available translation IDs', () => {
    const ids = getAvailableTranslationIds();
    expect(ids).toContain('kjv');
    expect(ids).not.toContain('web');
    expect(ids).not.toContain('msg');
  });
});

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------
describe('TRANSLATION_PROVIDERS', () => {
  it('contains exactly 5 providers', () => {
    expect(TRANSLATION_PROVIDERS).toHaveLength(5);
  });

  it('all providers have required fields', () => {
    TRANSLATION_PROVIDERS.forEach(p => {
      expect(p).toHaveProperty('id');
      expect(p).toHaveProperty('name');
      expect(p).toHaveProperty('abbreviation');
      expect(p).toHaveProperty('source');
      expect(p).toHaveProperty('license');
      expect(p).toHaveProperty('attribution');
      expect(p).toHaveProperty('isAvailable');
      expect(p).toHaveProperty('requiresApiKey');
      expect(p).toHaveProperty('providerType');
      expect(p).toHaveProperty('language');
    });
  });

  it('all providers have valid language codes', () => {
    TRANSLATION_PROVIDERS.forEach(p => {
      expect(p.language).toBe('eng');
    });
  });

  it('all provider IDs are unique', () => {
    const ids = TRANSLATION_PROVIDERS.map(p => p.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('KJV is the only available translation', () => {
    const available = TRANSLATION_PROVIDERS.filter(p => p.isAvailable);
    expect(available).toHaveLength(1);
    expect(available[0].id).toBe('kjv');
  });
});

// ---------------------------------------------------------------------------
// Default constants
// ---------------------------------------------------------------------------
describe('DEFAULT_PRIMARY / DEFAULT_SECONDARY', () => {
  it('DEFAULT_PRIMARY is kjv', () => {
    expect(DEFAULT_PRIMARY).toBe('kjv');
  });

  it('DEFAULT_SECONDARY is web', () => {
    expect(DEFAULT_SECONDARY).toBe('web');
  });
});
