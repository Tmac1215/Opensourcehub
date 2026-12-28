import type { Metadata } from 'next';
import Link from 'next/link';
import { Scale, ArrowRight } from 'lucide-react';
import { getComparisons, getToolBySlug } from '@/lib/software';

export const metadata: Metadata = {
  title: 'Open-Source Tool Comparisons: Head-to-Head Guides',
  description: 'Side-by-side comparisons of popular self-hosted, open-source tools, with who each one suits and which to pick.',
  alternates: { canonical: '/compare' },
  openGraph: {
    title: 'Open-Source Tool Comparisons',
    description: 'Side-by-side comparisons of popular self-hosted, open-source tools.',
    url: '/compare',
    siteName: 'OpenSourceHub',
    images: [{ url: '/opengraph-image', width: 1200, height: 630 }],
  },
};

export default function CompareIndex() {
  const items = getComparisons().map(c => {
    const a = getToolBySlug(c.a)!;
    const b = getToolBySlug(c.b)!;
    return { slug: c.slug, a, b, saas: a.saas_alternative };
  });
  const groups = new Map<string, typeof items>();
  for (const it of items) groups.set(it.saas, [...(groups.get(it.saas) ?? []), it]);
  const sorted = Array.from(groups.entries()).sort((x, y) => x[0].localeCompare(y[0]));

  return (
    <div className="min-h-screen bg-slate-950">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16">
        <h1 className="text-4xl sm:text-5xl font-extrabold text-white leading-tight mb-4">
          Open-Source Tool Comparisons
        </h1>
        <p className="text-lg text-slate-400 max-w-2xl mb-10">
          Picking between two self-hosted tools? These head-to-head guides cover what each one does well and who it suits.
        </p>
        <div className="space-y-8">
          {sorted.map(([saas, list]) => (
            <section key={saas}>
              <h2 className="text-xl font-bold text-white mb-3">{saas} alternatives</h2>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {list.map(it => (
                  <li key={it.slug}>
                    <Link href={`/compare/${it.slug}`} className="flex items-center justify-between gap-3 bg-slate-800/50 border border-slate-700/50 hover:border-emerald-500/40 rounded-xl p-4 transition-colors">
                      <span className="flex items-center gap-2 text-white font-semibold">
                        <Scale className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                        {it.a.name} vs {it.b.name}
                      </span>
                      <ArrowRight className="w-4 h-4 text-slate-400" aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
