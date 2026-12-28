import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import Link from 'next/link';
import { CheckCircle2, ExternalLink, ChevronDown, ArrowRight } from 'lucide-react';

import {
  getComparisons,
  getComparison,
  getToolBySlug,
  saasToSlug,
  formatStars,
  formatDate,
  displayLicense,
  getSiteUrl,
  type Software,
} from '@/lib/software';

export async function generateStaticParams() {
  return getComparisons().map(c => ({ slug: c.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const c = getComparison(params.slug);
  if (!c) return { title: 'Not Found' };
  const a = getToolBySlug(c.a)!;
  const b = getToolBySlug(c.b)!;
  const year = new Date().getFullYear();
  const title = `${a.name} vs ${b.name} (${year}): Which Should You Self-Host?`;
  const description = c.intro.slice(0, 158);
  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: 'article',
      url: `/compare/${c.slug}`,
      siteName: 'OpenSourceHub',
      locale: 'en_US',
      images: [{ url: '/opengraph-image', width: 1200, height: 630, alt: `${a.name} vs ${b.name}` }],
    },
    twitter: { card: 'summary_large_image', images: ['/opengraph-image'] },
    alternates: { canonical: `/compare/${c.slug}` },
  };
}

function Row({ label, a, b }: { label: string; a: string; b: string }) {
  return (
    <tr className="border-b border-slate-700/50 last:border-0">
      <th scope="row" className="text-left text-slate-400 font-medium py-3 pr-4 text-sm">{label}</th>
      <td className="py-3 pr-4 text-white text-sm">{a}</td>
      <td className="py-3 text-white text-sm">{b}</td>
    </tr>
  );
}

function ChooseList({ tool, reasons }: { tool: Software; reasons: string[] }) {
  return (
    <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-6">
      <h3 className="text-white font-bold text-lg mb-4">Choose {tool.name} if...</h3>
      <ul className="space-y-3">
        {reasons.map(r => (
          <li key={r} className="flex gap-3 text-slate-300 text-sm leading-relaxed">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{r}</span>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap gap-3 mt-5 text-sm">
        <Link href={`/tool/${tool.slug}`} className="text-emerald-400 hover:text-emerald-300 font-medium">
          More about {tool.name}
        </Link>
        <a href={tool.github_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-slate-400 hover:text-slate-200">
          GitHub <ExternalLink className="w-3 h-3" aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}

export default function ComparePage({ params }: { params: { slug: string } }) {
  const c = getComparison(params.slug);
  if (!c) notFound();
  const a = getToolBySlug(c.a)!;
  const b = getToolBySlug(c.b)!;
  const siteUrl = getSiteUrl();
  const others = getComparisons().filter(o => o.slug !== c.slug && [o.a, o.b].some(x => x === c.a || x === c.b));

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${siteUrl}/` },
          { '@type': 'ListItem', position: 2, name: 'Comparisons', item: `${siteUrl}/compare` },
          { '@type': 'ListItem', position: 3, name: `${a.name} vs ${b.name}`, item: `${siteUrl}/compare/${c.slug}` },
        ],
      },
      {
        '@type': 'FAQPage',
        mainEntity: c.faqs.map(f => ({
          '@type': 'Question',
          name: f.question,
          acceptedAnswer: { '@type': 'Answer', text: f.answer },
        })),
      },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="min-h-screen bg-slate-950">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm text-slate-400 mb-8">
            <Link href="/" className="hover:text-slate-200 transition-colors">Home</Link>
            <span aria-hidden="true">/</span>
            <Link href="/compare" className="hover:text-slate-200 transition-colors">Comparisons</Link>
            <span aria-hidden="true">/</span>
            <span className="text-slate-300">{a.name} vs {b.name}</span>
          </nav>

          <header className="mb-10">
            <h1 className="text-4xl sm:text-5xl font-extrabold text-white leading-tight mb-5">
              {a.name} vs {b.name}
            </h1>
            <p className="text-lg text-slate-300 max-w-3xl leading-relaxed">{c.intro}</p>
          </header>

          <section className="mb-12" aria-labelledby="table-heading">
            <h2 id="table-heading" className="text-2xl font-bold text-white mb-4">Side by side</h2>
            <div className="overflow-x-auto bg-slate-800/40 border border-slate-700/50 rounded-xl px-5">
              <table className="w-full">
                <caption className="sr-only">{a.name} compared with {b.name}</caption>
                <thead>
                  <tr className="border-b border-slate-700/50">
                    <th scope="col" className="py-3 pr-4"><span className="sr-only">Feature</span></th>
                    <th scope="col" className="text-left py-3 pr-4 text-emerald-400">{a.name}</th>
                    <th scope="col" className="text-left py-3 text-emerald-400">{b.name}</th>
                  </tr>
                </thead>
                <tbody>
                  <Row label="Alternative to" a={a.saas_alternative} b={b.saas_alternative} />
                  <Row label="GitHub stars" a={formatStars(a.stars)} b={formatStars(b.stars)} />
                  <Row label="Language" a={a.language || 'Not listed'} b={b.language || 'Not listed'} />
                  <Row label="License" a={displayLicense(a.license) || 'Not detected'} b={displayLicense(b.license) || 'Not detected'} />
                  <Row label="Docker" a={a.has_docker ? 'Yes' : 'Not detected'} b={b.has_docker ? 'Yes' : 'Not detected'} />
                  <Row label="Last updated" a={a.last_updated ? formatDate(a.last_updated) : 'Unknown'} b={b.last_updated ? formatDate(b.last_updated) : 'Unknown'} />
                </tbody>
              </table>
            </div>
            <p className="text-xs text-slate-500 mt-3">GitHub data refreshes weekly. Always read each project&apos;s license before you deploy.</p>
          </section>

          <section className="mb-12 grid grid-cols-1 md:grid-cols-2 gap-4" aria-label="Which to choose">
            <ChooseList tool={a} reasons={c.choose_a} />
            <ChooseList tool={b} reasons={c.choose_b} />
          </section>

          <section className="mb-12" aria-labelledby="verdict-heading">
            <h2 id="verdict-heading" className="text-2xl font-bold text-white mb-3">Our take</h2>
            <p className="text-slate-300 leading-relaxed max-w-3xl">{c.verdict}</p>
          </section>

          <section className="mb-12" aria-labelledby="faq-heading">
            <h2 id="faq-heading" className="text-2xl font-bold text-white mb-6">{a.name} vs {b.name}: FAQ</h2>
            <div className="space-y-3">
              {c.faqs.map(f => (
                <details key={f.question} className="group rounded-xl border border-slate-700/50 bg-slate-800/40 p-5">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-white [&::-webkit-details-marker]:hidden">
                    <span>{f.question}</span>
                    <ChevronDown className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-open:rotate-180" aria-hidden="true" />
                  </summary>
                  <p className="mt-3 text-slate-400 leading-relaxed">{f.answer}</p>
                </details>
              ))}
            </div>
          </section>

          <section aria-labelledby="more-heading">
            <h2 id="more-heading" className="text-2xl font-bold text-white mb-4">Keep exploring</h2>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[a.saas_alternative, b.saas_alternative].filter((v, i, arr) => v && arr.indexOf(v) === i).map(saas => (
                <li key={saas}>
                  <Link href={`/alternative/${saasToSlug(saas)}`} className="flex items-center justify-between bg-slate-800/50 border border-slate-700/50 hover:border-emerald-500/40 rounded-xl p-4 text-white font-semibold transition-colors">
                    All {saas} alternatives <ArrowRight className="w-4 h-4 text-slate-400" aria-hidden="true" />
                  </Link>
                </li>
              ))}
              {others.map(o => {
                const oa = getToolBySlug(o.a)!;
                const ob = getToolBySlug(o.b)!;
                return (
                  <li key={o.slug}>
                    <Link href={`/compare/${o.slug}`} className="flex items-center justify-between bg-slate-800/50 border border-slate-700/50 hover:border-emerald-500/40 rounded-xl p-4 text-white font-semibold transition-colors">
                      {oa.name} vs {ob.name} <ArrowRight className="w-4 h-4 text-slate-400" aria-hidden="true" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        </div>
      </div>
    </>
  );
}
