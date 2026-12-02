import 'server-only';

/**
 * Live Google reviews for Kër Téranga, from the Google Places API (New).
 *
 * Setup (Netlify → Site configuration → Environment variables):
 *   GOOGLE_PLACES_API_KEY  — a Google Cloud key with "Places API (New)" enabled
 *   GOOGLE_PLACE_ID        — optional; when missing, the place is found by name
 *
 * Results are cached for 6 hours. With no key, everything returns null and the
 * site simply hides the Google rating and reviews (nothing is ever invented).
 * Google allows up to 5 reviews per request ("most relevant" order).
 */

export type GoogleReview = {
  author: string;
  authorUrl: string | null;
  photo: string | null;
  rating: number;
  text: string;
  translated: boolean;
  when: string;
  publishTime: string | null;
};

export type GoogleReviewsData = {
  rating: number;
  count: number;
  mapsUrl: string | null;
  reviews: GoogleReview[];
};

const API = 'https://places.googleapis.com/v1';
const SEARCH_QUERY = 'Kër Téranga, Mermoz, Dakar';
const REVALIDATE = 60 * 60 * 6;

async function findPlaceId(key: string): Promise<string | null> {
  const res = await fetch(`${API}/places:searchText`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Goog-Api-Key': key, 'X-Goog-FieldMask': 'places.id,places.displayName' },
    body: JSON.stringify({ textQuery: SEARCH_QUERY, regionCode: 'SN' }),
    next: { revalidate: 60 * 60 * 24 }
  });
  if (!res.ok) return null;
  const json = (await res.json()) as { places?: { id: string }[] };
  return json.places?.[0]?.id ?? null;
}

type ApiReview = {
  rating?: number;
  relativePublishTimeDescription?: string;
  publishTime?: string;
  text?: { text?: string; languageCode?: string };
  originalText?: { text?: string; languageCode?: string };
  authorAttribution?: { displayName?: string; uri?: string; photoUri?: string };
};

export async function getGoogleReviews(locale: 'fr' | 'en'): Promise<GoogleReviewsData | null> {
  const key = process.env.GOOGLE_PLACES_API_KEY?.trim();
  if (!key) return null;
  try {
    const placeId = process.env.GOOGLE_PLACE_ID?.trim() || (await findPlaceId(key));
    if (!placeId) return null;
    const res = await fetch(`${API}/places/${encodeURIComponent(placeId)}?languageCode=${locale}`, {
      headers: { 'X-Goog-Api-Key': key, 'X-Goog-FieldMask': 'rating,userRatingCount,reviews,googleMapsUri' },
      next: { revalidate: REVALIDATE }
    });
    if (!res.ok) {
      console.error('[google-reviews]', res.status, await res.text().catch(() => ''));
      return null;
    }
    const json = (await res.json()) as { rating?: number; userRatingCount?: number; googleMapsUri?: string; reviews?: ApiReview[] };
    if (!json.rating || !json.userRatingCount) return null;
    const reviews = (json.reviews ?? [])
      .map((r): GoogleReview => {
        const original = r.originalText?.text?.trim();
        const shown = r.text?.text?.trim() || original || '';
        const translated = Boolean(original && r.originalText?.languageCode && !r.originalText.languageCode.startsWith(locale));
        return {
          author: r.authorAttribution?.displayName ?? 'Google',
          authorUrl: r.authorAttribution?.uri ?? null,
          photo: r.authorAttribution?.photoUri ?? null,
          rating: r.rating ?? 0,
          text: shown,
          translated,
          when: r.relativePublishTimeDescription ?? '',
          publishTime: r.publishTime ?? null
        };
      })
      .filter((r) => r.text.length > 0);
    return { rating: json.rating, count: json.userRatingCount, mapsUrl: json.googleMapsUri ?? null, reviews };
  } catch (e) {
    console.error('[google-reviews]', e);
    return null;
  }
}
