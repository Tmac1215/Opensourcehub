import rawData from '../data/software.json';
import faqData from '../data/faqs.json';
import introData from '../data/intros.json';
import toolNoteData from '../data/tool-notes.json';
import comparisonData from '../data/comparisons.json';

// ── Types ─────────────────────────────────────────────────────────────────────

export interface Software {
  name: string;
  slug: string;
  description: string;
  github_url: string;
  stars: number;
  language: string;
  last_updated: string;
  license: string;
  saas_alternative: string;
  category: string;
  has_docker: boolean;
  topics: string[];
}

export interface Faq {
  question: string;
  answer: string;
}

interface SoftwareFile {
  generated_at: string;
  total: number;
  software: Software[];
}

// ── Core accessors ────────────────────────────────────────────────────────────

export function getAllSoftware(): Software[] {
  return (rawData as SoftwareFile).software;
}

export function getCategories(): { name: string; count: number }[] {
  const map = new Map<string, number>();
  for (const s of getAllSoftware()) {
    if (s.category) map.set(s.category, (map.get(s.category) ?? 0) + 1);
  }
  return Array.from(map.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);
}

export function getSaasAlternatives(): string[] {
  const set = new Set<string>();
  for (const s of getAllSoftware()) {
    if (s.saas_alternative) set.add(s.saas_alternative);
  }
  return Array.from(set).sort();
}

/** FAQs for an alternative page, from data/faqs.json (empty when none are defined). */
export function getFaqs(saas: string): Faq[] {
  const map = (faqData as { faqs: Record<string, Faq[]> }).faqs;
  return map[saas] ?? [];
}

/** Hand-written intro for an alternative page, from data/intros.json (empty string when none). */
export function getIntro(saas: string): string {
  const map = (introData as { intros: Record<string, string> }).intros;
  return map[saas] ?? '';
}

export function getGeneratedAt(): string {
  return (rawData as SoftwareFile).generated_at;
}

/** Number of distinct licenses in the data (ignores blank / NOASSERTION). */
export function getLicenseCount(): number {
  const set = new Set<string>();
  for (const s of getAllSoftware()) {
    if (s.license && s.license !== 'NOASSERTION') set.add(s.license);
  }
  return set.size;
}

/** Alternatives sorted by number of tools (most first), optionally only those with at least `minTools`. */
export function getSaasAlternativesByPopularity(minTools = 1): string[] {
  const counts = new Map<string, number>();
  for (const s of getAllSoftware()) {
    if (s.saas_alternative) counts.set(s.saas_alternative, (counts.get(s.saas_alternative) ?? 0) + 1);
  }
  return Array.from(counts.entries())
    .filter(([, n]) => n >= minTools)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([name]) => name);
}

/** GitHub reports 'NOASSERTION' when it cannot detect a license; show nothing in that case. */
export function displayLicense(license: string): string {
  return license && license !== 'NOASSERTION' ? license : '';
}

export function getPopularSoftware(limit = 24): Software[] {
  return [...getAllSoftware()]
    .sort((a, b) => b.stars - a.stars)
    .slice(0, limit);
}

export function getSoftwareBySaas(saas: string): Software[] {
  return getAllSoftware()
    .filter(s => s.saas_alternative === saas)
    .sort((a, b) => b.stars - a.stars);
}

export function getSoftwareByCategory(category: string): Software[] {
  return getAllSoftware()
    .filter(s => s.category === category)
    .sort((a, b) => b.stars - a.stars);
}

// ── Slug helpers ──────────────────────────────────────────────────────────────

export function saasToSlug(saas: string): string {
  return (
    saas
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '') + '-alternatives'
  );
}

export function slugToSaas(slug: string): string | null {
  const base = slug.replace(/-alternatives$/, '');
  return (
    getSaasAlternatives().find(saas => {
      const s = saas
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '');
      return s === base;
    }) ?? null
  );
}

// ── Formatters ────────────────────────────────────────────────────────────────

export function formatStars(n: number): string {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + 'M';
  if (n >= 1_000) return (n / 1_000).toFixed(1) + 'k';
  return n.toString();
}

export function formatDate(iso: string): string {
  if (!iso) return '';
  try {
    return new Intl.DateTimeFormat('en-US', { month: 'short', year: 'numeric' }).format(
      new Date(iso),
    );
  } catch {
    return iso;
  }
}

// ── SEO helpers ───────────────────────────────────────────────────────────────

export function getSiteUrl(): string {
  return process.env.NEXT_PUBLIC_SITE_URL ?? 'https://www.saasalternatives.online';
}

// ── Tool pages and comparisons ────────────────────────────────────────────────


export interface Comparison {
  slug: string;
  a: string;
  b: string;
  intro: string;
  choose_a: string[];
  choose_b: string[];
  verdict: string;
  faqs: Faq[];
}

export function getToolBySlug(slug: string): Software | undefined {
  return getAllSoftware().find(s => s.slug === slug);
}

/** Tools that get their own page: every tool matched to a SaaS product. */
export function getPageTools(): Software[] {
  return getAllSoftware().filter(s => Boolean(s.saas_alternative));
}

export function hasToolPage(s: Software): boolean {
  return getPageTools().some(t => t.slug === s.slug);
}

export function getToolNote(slug: string): string {
  return (toolNoteData as { notes: Record<string, string> }).notes[slug] ?? '';
}

/** Comparisons whose two tools both still exist in the data. */
export function getComparisons(): Comparison[] {
  const list = (comparisonData as { comparisons: Comparison[] }).comparisons;
  return list.filter(c => getToolBySlug(c.a) && getToolBySlug(c.b));
}

export function getComparison(slug: string): Comparison | undefined {
  return getComparisons().find(c => c.slug === slug);
}

export function getComparisonsForTool(slug: string): Comparison[] {
  return getComparisons().filter(c => c.a === slug || c.b === slug);
}

export function getComparisonsForSaas(saas: string): Comparison[] {
  return getComparisons().filter(c => {
    const a = getToolBySlug(c.a);
    const b = getToolBySlug(c.b);
    return a?.saas_alternative === saas || b?.saas_alternative === saas;
  });
}
