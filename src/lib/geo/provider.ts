import { getServerEnv } from "@/lib/env";
import type { AddressSuggestion, Coordinates } from "@/lib/types";

interface GeoapifyFeature {
  properties: {
    place_id?: string;
    formatted?: string;
    address_line1?: string;
    address_line2?: string;
    city?: string;
    state?: string;
    postcode?: string;
    country?: string;
    lat?: number;
    lon?: number;
  };
}

interface GeoapifyResponse {
  features?: GeoapifyFeature[];
  message?: string;
}

function normalizeFeature(feature: GeoapifyFeature, index: number): AddressSuggestion | null {
  const props = feature.properties;
  if (typeof props.lat !== "number" || typeof props.lon !== "number") {
    return null;
  }

  const label = props.formatted || [props.address_line1, props.address_line2].filter(Boolean).join(", ");
  if (!label) return null;

  return {
    id: props.place_id || `geo-${index}-${props.lat}-${props.lon}`,
    label,
    addressLine1: props.address_line1 || label,
    addressLine2: props.address_line2 || props.city || "",
    city: props.city,
    state: props.state,
    postalCode: props.postcode,
    country: props.country,
    coordinates: { lat: props.lat, lng: props.lon },
    source: "geoapify",
  };
}

export async function autocompleteAddress(query: string): Promise<AddressSuggestion[]> {
  const env = getServerEnv();

  if (!env.isGeoapifyConfigured) {
    throw new Error("GEOAPIFY_API_KEY is not configured in .env.local");
  }

  const url = new URL(`${env.geoapifyBaseUrl}/v1/geocode/autocomplete`);
  url.searchParams.set("text", query);
  url.searchParams.set("limit", "6");
  url.searchParams.set("lang", "en");
  url.searchParams.set("filter", "countrycode:in");
  url.searchParams.set("apiKey", env.geoapifyApiKey);

  const response = await fetch(url.toString(), {
    method: "GET",
    headers: { Accept: "application/json" },
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Geoapify autocomplete failed with status ${response.status}`);
  }

  const data = (await response.json()) as GeoapifyResponse;
  const features = Array.isArray(data.features) ? data.features : [];

  return features
    .map((feature, idx) => normalizeFeature(feature, idx))
    .filter((item): item is AddressSuggestion => item !== null);
}

export async function reverseGeocode(coords: Coordinates): Promise<AddressSuggestion | null> {
  const env = getServerEnv();

  if (!env.isGeoapifyConfigured) {
    throw new Error("GEOAPIFY_API_KEY is not configured in .env.local");
  }

  const url = new URL(`${env.geoapifyBaseUrl}/v1/geocode/reverse`);
  url.searchParams.set("lat", String(coords.lat));
  url.searchParams.set("lon", String(coords.lng));
  url.searchParams.set("lang", "en");
  url.searchParams.set("apiKey", env.geoapifyApiKey);

  const response = await fetch(url.toString(), {
    method: "GET",
    headers: { Accept: "application/json" },
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Geoapify reverse geocode failed with status ${response.status}`);
  }

  const data = (await response.json()) as GeoapifyResponse;
  const first = data.features?.[0];
  return first ? normalizeFeature(first, 0) : null;
}
