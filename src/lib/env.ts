const toPositiveInt = (value: string | undefined, fallback: number): number => {
  if (!value) return fallback;
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
};

export function getServerEnv() {
  const apiKey = process.env.GEOAPIFY_API_KEY?.trim() ?? "";
  const isRealApiKeyConfigured =
    apiKey.length > 0 && apiKey !== "your_geoapify_sandbox_api_key_here";

  return {
    geoapifyApiKey: apiKey,
    isGeoapifyConfigured: isRealApiKeyConfigured,
    geoapifyBaseUrl: (process.env.GEOAPIFY_BASE_URL?.trim() || "https://api.geoapify.com").replace(
      /\/+$/,
      ""
    ),
    geoApiTimeoutMs: toPositiveInt(process.env.GEO_API_TIMEOUT_MS, 4000),
    geoApiMaxRetries: toPositiveInt(process.env.GEO_API_MAX_RETRIES, 2),
    webhookSecret:
      process.env.WEBHOOK_SECRET?.trim() || "dev_sandbox_webhook_secret_change_me",
    webhookMaxAgeSeconds: toPositiveInt(process.env.WEBHOOK_MAX_AGE_SECONDS, 300),
    simulateGeoFailure: process.env.GEO_SIMULATE_FAILURE === "true",
    siteUrl: (process.env.NEXT_PUBLIC_SITE_URL?.trim() || "http://localhost:3000").replace(
      /\/+$/,
      ""
    ),
  };
}
