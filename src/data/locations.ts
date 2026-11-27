import data from "./locations.json";

export type Country = {
  slug: string;
  country: string;
  tier: number;
  cities: string[];
};

export type LocalContext = {
  currency: string;
  languages: string;
  timezone: string;
  timeDifference: string;
  paymentMethods?: string[];
};

/** Swavent-style slugify: lowercase, diacritics stripped, [^a-z0-9]+ -> '-'. */
export function slugify(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export const LOCATIONS: Country[] = data.countries as Country[];
export const LOCAL_CONTEXTS: Record<string, LocalContext> = data.localContexts as Record<
  string,
  LocalContext
>;
export const PRIORITY_CITIES: { country: string; city: string }[] =
  data.priorityCities as { country: string; city: string }[];

export const SITE_URL = "https://example.com"; // TODO (before launch): real custom domain.

export function getLocation(countrySlug: string): Country | undefined {
  return LOCATIONS.find((c) => c.slug === countrySlug);
}

export function getLocalContext(countrySlug: string): LocalContext {
  return (
    LOCAL_CONTEXTS[countrySlug] ?? {
      currency: "USD",
      languages: "English",
      timezone: "Asia/Karachi",
      timeDifference: "6 hours behind Pakistan",
    }
  );
}

export function getCity(
  countrySlug: string,
  citySlug: string
): { country: Country; city: string } | undefined {
  const country = getLocation(countrySlug);
  if (!country) return undefined;
  const city = country.cities.find((c) => slugify(c) === citySlug);
  if (!city) return undefined;
  return { country, city };
}

/** Every unique (country, city) pair, in data order. 581 pairs. */
export function allCityPairs(): { country: Country; city: string }[] {
  const out: { country: Country; city: string }[] = [];
  for (const country of LOCATIONS) {
    const seen = new Set<string>();
    for (const city of country.cities) {
      const slug = slugify(city);
      if (seen.has(slug)) continue; // dedupe within a country (e.g. Saint-Denis in France)
      seen.add(slug);
      out.push({ country, city });
    }
  }
  return out;
}

export function totalCities(): number {
  return allCityPairs().length;
}

export function cityHref(countrySlug: string, city: string, lang = "en"): string {
  return `/${lang}/locations/${countrySlug}/${slugify(city)}/`;
}

export function countryHref(countrySlug: string, lang = "en"): string {
  return `/${lang}/locations/${countrySlug}/`;
}
