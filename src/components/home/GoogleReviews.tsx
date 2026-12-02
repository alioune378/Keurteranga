import { ArrowUpRight, PenLine, Star } from 'lucide-react';
import type { GoogleReviewsData } from '@/lib/google-reviews';
import { cn } from '@/lib/utils';

type Locale = 'fr' | 'en';

const copy = {
  fr: {
    tag: 'Avis Google',
    title: 'Ce qu’en disent nos invités',
    reviews: (n: number) => `${n} avis sur Google`,
    all: 'Voir tous les avis sur Google',
    write: 'Vous êtes venu·e ? Laissez un avis',
    translated: 'Traduit par Google',
    more: 'Lire la suite',
    source: 'Avis publiés sur Google, affichés tels quels.'
  },
  en: {
    tag: 'Google reviews',
    title: 'What our guests say',
    reviews: (n: number) => `${n} reviews on Google`,
    all: 'See all reviews on Google',
    write: 'Been with us? Leave a review',
    translated: 'Translated by Google',
    more: 'Read more',
    source: 'Reviews published on Google, shown as written.'
  }
};

export function Stars({ value, className }: { value: number; className?: string }) {
  return (
    <span className={cn('inline-flex gap-0.5', className)} aria-hidden="true">
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} className={cn('h-4 w-4', n <= Math.round(value) ? 'fill-saffron-400 text-saffron-400' : 'fill-transparent text-kola-200')} />
      ))}
    </span>
  );
}

/** Compact "★ 4,9 · 23 avis Google" badge — used in the hero. */
export function GoogleRatingBadge({ data, locale, className }: { data: GoogleReviewsData; locale: Locale; className?: string }) {
  const rating = data.rating.toLocaleString(locale === 'fr' ? 'fr-FR' : 'en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  return (
    <a
      href="#avis"
      className={cn('inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1.5 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/25', className)}
    >
      <Star className="h-4 w-4 fill-saffron-300 text-saffron-300" aria-hidden="true" />
      {rating}
      <span className="font-medium text-white/75">· {copy[locale].reviews(data.count)}</span>
    </a>
  );
}

export function GoogleReviews({ data, locale, writeUrl }: { data: GoogleReviewsData; locale: Locale; writeUrl: string | null }) {
  const c = copy[locale];
  const rating = data.rating.toLocaleString(locale === 'fr' ? 'fr-FR' : 'en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

  return (
    <section id="avis" className="scroll-mt-24 bg-sand-100/60 py-20 md:py-28" aria-labelledby="reviews-title">
      <div className="container">
        <div className="flex flex-wrap items-end justify-between gap-8">
          <div>
            <p className="eyebrow">{c.tag}</p>
            <h2 id="reviews-title" className="mt-2 text-display-lg">{c.title}</h2>
          </div>
          <div className="flex items-center gap-4 rounded-[1.5rem] bg-white px-5 py-4 shadow-soft">
            <span className="font-display text-5xl font-semibold leading-none text-kola-800">{rating}</span>
            <span>
              <Stars value={data.rating} />
              <span className="sr-only">{rating} / 5</span>
              <span className="mt-1 block text-sm text-ink-muted">{c.reviews(data.count)}</span>
            </span>
          </div>
        </div>

        {data.reviews.length > 0 && (
          <ul className="no-scrollbar -mx-5 mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-4 md:mx-0 md:grid md:grid-cols-2 md:overflow-visible md:px-0 lg:grid-cols-3">
            {data.reviews.map((r, i) => (
              <li key={r.author + i} className="flex w-[85%] shrink-0 snap-center flex-col rounded-[1.75rem] bg-white p-6 shadow-soft md:w-auto">
                <Stars value={r.rating} />
                <span className="sr-only">{r.rating} / 5</span>
                <details className="group mt-4 flex-1">
                  <summary className="cursor-pointer list-none [&::-webkit-details-marker]:hidden">
                    <blockquote className="line-clamp-6 text-[1.02rem] leading-relaxed text-ink group-open:line-clamp-none">“{r.text}”</blockquote>
                    {r.text.length > 280 && (
                      <span className="mt-2 inline-block text-sm font-semibold text-clay-500 group-open:hidden">{c.more}</span>
                    )}
                  </summary>
                </details>
                <div className="mt-5 flex items-center gap-3 border-t border-kola-100 pt-4">
                  {r.photo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={r.photo} alt="" width={36} height={36} referrerPolicy="no-referrer" loading="lazy" className="h-9 w-9 rounded-full object-cover" />
                  ) : (
                    <span aria-hidden="true" className="flex h-9 w-9 items-center justify-center rounded-full bg-kola-100 font-semibold text-kola-700">
                      {r.author.charAt(0)}
                    </span>
                  )}
                  <span className="min-w-0">
                    {r.authorUrl ? (
                      <a href={r.authorUrl} target="_blank" rel="noopener noreferrer" className="block truncate font-semibold text-kola-800 hover:underline">
                        {r.author}
                      </a>
                    ) : (
                      <span className="block truncate font-semibold text-kola-800">{r.author}</span>
                    )}
                    <span className="block text-xs text-ink-muted">
                      {r.when}
                      {r.translated && ` · ${c.translated}`}
                    </span>
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
          {data.mapsUrl && (
            <a href={data.mapsUrl} target="_blank" rel="noopener noreferrer" className="link-arrow">
              {c.all} <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
          )}
          {writeUrl && (
            <a href={writeUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-sm font-semibold text-ink-soft hover:text-clay-500">
              <PenLine className="h-4 w-4" aria-hidden="true" /> {c.write}
            </a>
          )}
        </div>
        <p className="mt-4 text-xs text-ink-muted">{c.source}</p>
      </div>
    </section>
  );
}
