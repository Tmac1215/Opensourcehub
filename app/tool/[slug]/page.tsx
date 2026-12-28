import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Star, ExternalLink, Shield, Server, Calendar, Code2, ArrowRight, Scale } from 'lucide-react';

import {
  getPageTools,
  getToolBySlug,
  getToolNote,
  getSoftwareBySaas,
  getComparisonsForTool,
  saasToSlug,
  formatStars,
  formatDate,
  displayLicense,
  getSiteUrl,
} from '@/lib/software';

export async function generateStaticParams() {
  return getPageTools().map(s => ({ slug: s.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const s = getToolBySlug(params.slug);
  if (!s) return { title: 'Not Found' };
  const note = getToolNote(s.slug);
  const description = (note || `${s.name}: a free, open-source, self-hosted alternative to ${s.saas_alternative}. ${s.description}`).slice(0, 158);
  return {
    title: `${s.name}: Open-Source ${s.saas_alternative} Alternative`,
    description,
    openGraph: {
      title: `${s.name}: Open-Source ${s.saas_alternative} Alternative`,
      description,
      type: 'article',
      url: `/tool/${s.slug}`,
      siteName: 'OpenSourceHub',
      locale: 'en_US',
      images: [{ url: '/opengraph-image', width: 1200, height: 630, alt: `${s.name}, an open-source ${s.saas_alternative} alternative` }],
    },
    twitter: { card: 'summary_large_image', images: ['/opengraph-image'] },
    alternates: { canonical: `/tool/${s.slug}` },
    robots: getSoftwareBySaas(s.saas_alternative).length < 2 ? { index: false, follow: true } : undefined,
  };
}

export default function ToolPage({ params }: { params: { slug: string } }) {
  const s = getToolBySlug(params.slug);
  if (!s || !s.saas_alternative) notFound();

  const note = getToolNote(s.slug);
  const saasSlug = saasToSlug(s.saas_alternative);
  const others = getSoftwareBySaas(s.saas_alternative).filter(t => t.slug !== s.slug);
  const comparisons = getComparisonsForTool(s.slug);
  const license = displayLicense(s.license);
  const siteUrl = getSiteUrl();

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${siteUrl}/` },
          { '@type': 'ListItem', position: 2, name: `${s.saas_alternative} Alternatives`, item: `${siteUrl}/alternative/${saasSlug}` },
          { '@type': 'ListItem', position: 3, name: s.name, item: `${siteUrl}/tool/${s.slug}` },
        ],
      },
      {
        '@type': 'SoftwareApplication',
        name: s.name,
        description: note || s.description || undefined,
        applicationCategory: s.category || 'BusinessApplication',
        operatingSystem: 'Linux, Docker',
        url: s.github_url,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        ...(license ? { license } : {}),
      },
    ],
  };

  const facts: { label: string; value: string; icon: JSX.Element }[] = [
    { label: 'GitHub stars', value: formatStars(s.stars), icon: <Star className="w-4 h-4 text-amber-400" aria-hidden="true" /> },
    { label: 'Language', value: s.language || 'Not listed', icon: <Code2 className="w-4 h-4 text-emerald-400" aria-hidden="true" /> },
    { label: 'License', value: license || 'Not detected', icon: <Shield className="w-4 h-4 text-emerald-400" aria-hidden="true" /> },
    { label: 'Docker', value: s.has_docker ? 'Yes' : 'Not detected', icon: <Server className="w-4 h-4 text-emerald-400" aria-hidden="true" /> },
    { label: 'Last updated', value: s.last_updated ? formatDate(s.last_updated) : 'Unknown', icon: <Calendar className="w-4 h-4 text-emerald-400" aria-hidden="true" /> },
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="min-h-screen bg-slate-950">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm text-slate-400 mb-8">
            <Link href="/" className="hover:text-slate-200 transition-colors">Home</Link>
            <span aria-hidden="true">/</span>
            <Link href={`/alternative/${saasSlug}`} className="hover:text-slate-200 transition-colors">{s.saas_alternative} Alternatives</Link>
            <span aria-hidden="true">/</span>
            <span className="text-slate-300">{s.name}</span>
          </nav>

          <header className="mb-10">
            <span className="inline-block text-xs font-medium text-emerald-400 mb-3">{s.category}</span>
            <h1 className="text-4xl sm:text-5xl font-extrabold text-white leading-tight mb-4">
              {s.name}: an open-source {s.saas_alternative} alternative
            </h1>
            <p className="text-lg text-slate-300 max-w-3xl leading-relaxed mb-4">
              {note || s.description}
            </p>
            {note && s.description && (
              <p className="text-sm text-slate-400 max-w-3xl mb-6">
                From the project: &ldquo;{s.description}&rdquo;
              </p>
            )}
            <div className="flex flex-wrap gap-3">
              <a
                href={s.github_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-5 py-3 rounded-xl transition-colors"
              >
                View {s.name} on GitHub <ExternalLink className="w-4 h-4" aria-hidden="true" />
              </a>
              <Link
                href={`/alternative/${saasSlug}`}
                className="inline-flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-white font-semibold px-5 py-3 rounded-xl border border-slate-700 transition-colors"
              >
                All {s.saas_alternative} alternatives <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </header>

          <section className="mb-12" aria-labelledby="facts-heading">
            <h2 id="facts-heading" className="text-2xl font-bold text-white mb-4">{s.name} at a glance</h2>
            <dl className="grid grid-cols-2 md:grid-cols-5 gap-3">
              {facts.map(f => (
                <div key={f.label} className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-4">
                  <dt className="flex items-center gap-2 text-xs text-slate-400 mb-1">{f.icon}{f.label}</dt>
                  <dd className="text-white font-semibold">{f.value}</dd>
                </div>
              ))}
            </dl>
            <p className="text-xs text-slate-500 mt-3">
              Stars, license and update date come from GitHub and refresh weekly. Stars show popularity, not quality.
            </p>
          </section>

          {comparisons.length > 0 && (
            <section className="mb-12" aria-labelledby="compare-heading">
              <h2 id="compare-heading" className="text-2xl font-bold text-white mb-4">Compare {s.name}</h2>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {comparisons.map(c => {
                  const a = getToolBySlug(c.a)!;
                  const b = getToolBySlug(c.b)!;
                  return (
                    <li key={c.slug}>
                      <Link
                        href={`/compare/${c.slug}`}
                        className="flex items-center justify-between gap-3 bg-slate-800/50 border border-slate-700/50 hover:border-emerald-500/40 rounded-xl p-4 transition-colors"
                      >
                        <span className="flex items-center gap-2 text-white font-semibold">
                          <Scale className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                          {a.name} vs {b.name}
                        </span>
                        <ArrowRight className="w-4 h-4 text-slate-400" aria-hidden="true" />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}

          {others.length > 0 && (
            <section aria-labelledby="others-heading">
              <h2 id="others-heading" className="text-2xl font-bold text-white mb-4">
                Other open-source {s.saas_alternative} alternatives
              </h2>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {others.map(t => (
                  <li key={t.slug}>
                    <Link
                      href={`/tool/${t.slug}`}
                      className="block bg-slate-800/50 border border-slate-700/50 hover:border-emerald-500/40 rounded-xl p-4 transition-colors"
                    >
                      <span className="flex items-center justify-between gap-2 mb-1">
                        <span className="text-white font-semibold">{t.name}</span>
                        <span className="flex items-center gap-1 text-xs text-amber-400">
                          <Star className="w-3 h-3 fill-current" aria-hidden="true" />{formatStars(t.stars)}
                        </span>
                      </span>
                      <span className="text-slate-400 text-sm line-clamp-2">{getToolNote(t.slug) || t.description}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    </>
  );
}
