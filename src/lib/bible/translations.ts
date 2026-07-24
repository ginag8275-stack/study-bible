// ============================================================================
// Translation Provider Architecture
// Central registry of all Bible translations available in Super Saint Study Bible.
// Each provider declares its source, license, availability, and API requirements.
// ============================================================================

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type TranslationSource = 'local' | 'database' | 'api';
export type TranslationLicense =
  | 'public_domain'
  | 'copyrighted'
  | 'open_source';
export type ProviderType =
  | 'public-domain'
  | 'navpress'
  | 'messianic-jewish'
  | 'generic-db';

export interface TranslationProvider {
  /** Unique identifier (e.g. "kjv") */
  id: string;
  /** Full display name (e.g. "King James Version") */
  name: string;
  /** Short abbreviation (e.g. "KJV") */
  abbreviation: string;
  /** Where the text is sourced from */
  source: TranslationSource;
  /** License classification */
  license: TranslationLicense;
  /** Human-readable attribution / copyright text */
  attribution: string;
  /** Whether this translation is currently available in the app */
  isAvailable: boolean;
  /** Whether an external API key is required to access this translation */
  requiresApiKey: boolean;
  /** The provider type, used for routing API requests */
  providerType: ProviderType;
  /** Optional description for UI tooltips */
  description?: string;
  /** ISO 639-3 language code (e.g. "eng") */
  language: string;
}

// ---------------------------------------------------------------------------
// Provider Registry
// ---------------------------------------------------------------------------

export const TRANSLATION_PROVIDERS: TranslationProvider[] = [
  {
    id: 'kjv',
    name: 'King James Version',
    abbreviation: 'KJV',
    source: 'local',
    license: 'public_domain',
    attribution:
      'The King James Version (KJV) of the Holy Bible. Public domain.',
    isAvailable: true,
    requiresApiKey: false,
    providerType: 'public-domain',
    description:
      'The classic 1611 English translation, one of the most influential books in the English language.',
    language: 'eng',
  },
  {
    id: 'web',
    name: 'World English Bible',
    abbreviation: 'WEB',
    source: 'database',
    license: 'public_domain',
    attribution:
      'The World English Bible (WEB). Public domain. Updated 2000 edition.',
    isAvailable: false,
    requiresApiKey: false,
    providerType: 'public-domain',
    description:
      'A modern English translation in the public domain, available when the database is connected.',
    language: 'eng',
  },
  {
    id: 'asv',
    name: 'American Standard Version',
    abbreviation: 'ASV',
    source: 'database',
    license: 'public_domain',
    attribution:
      'The American Standard Version (ASV) of the Holy Bible. Public domain.',
    isAvailable: false,
    requiresApiKey: false,
    providerType: 'public-domain',
    description:
      'A historically significant literal translation (1901), widely respected for its accuracy.',
    language: 'eng',
  },
  {
    id: 'msg',
    name: 'The Message',
    abbreviation: 'MSG',
    source: 'api',
    license: 'copyrighted',
    attribution:
      'The Message (MSG). Copyright © 1993, 2002, 2018 by Eugene H. Peterson. Used by permission of NavPress. All rights reserved.',
    isAvailable: false,
    requiresApiKey: true,
    providerType: 'navpress',
    description:
      'A contemporary paraphrase by Eugene Peterson — requires NavPress API access and license.',
    language: 'eng',
  },
  {
    id: 'cjb',
    name: 'Complete Jewish Bible',
    abbreviation: 'CJB',
    source: 'api',
    license: 'copyrighted',
    attribution:
      'Complete Jewish Bible (CJB). Copyright © 1998 by David H. Stern. All rights reserved. Used by permission of Messianic Jewish Publishers.',
    isAvailable: false,
    requiresApiKey: true,
    providerType: 'messianic-jewish',
    description:
      'A translation by David H. Stern connecting the Tanakh and B\'rit Hadashah — requires API license.',
    language: 'eng',
  },
];

// ---------------------------------------------------------------------------
// Helper Functions
// ---------------------------------------------------------------------------

/**
 * Get a single translation provider by its ID.
 * Returns undefined if no provider matches.
 */
export function getTranslation(
  id: string
): TranslationProvider | undefined {
  return TRANSLATION_PROVIDERS.find((t) => t.id === id);
}

/**
 * Get all translations that are currently available for use.
 */
export function getAvailableTranslations(): TranslationProvider[] {
  return TRANSLATION_PROVIDERS.filter((t) => t.isAvailable);
}

/**
 * Get a formatted attribution string for a given translation ID.
 * Falls back to the abbreviation if no provider is found.
 */
export function getTranslationAttribution(id: string): string {
  const provider = getTranslation(id);
  if (!provider) return id.toUpperCase();
  return provider.attribution;
}

/**
 * Get the display label for a translation, including a
 * license indicator for copyrighted translations.
 */
export function getTranslationLabel(id: string): string {
  const provider = getTranslation(id);
  if (!provider) return id.toUpperCase();
  if (provider.requiresApiKey) {
    return `${provider.name} — requires license`;
  }
  if (!provider.isAvailable) {
    return `${provider.name} — requires database`;
  }
  return provider.name;
}

/**
 * Check whether a specific translation is available for comparison.
 */
export function isTranslationAvailable(id: string): boolean {
  const provider = getTranslation(id);
  return provider?.isAvailable ?? false;
}

/**
 * Return all provider IDs that are available for comparison right now.
 */
export function getAvailableTranslationIds(): string[] {
  return getAvailableTranslations().map((t) => t.id);
}

/**
 * Default primary and secondary translations for the comparison view.
 */
export const DEFAULT_PRIMARY = 'kjv';
export const DEFAULT_SECONDARY = 'web';
