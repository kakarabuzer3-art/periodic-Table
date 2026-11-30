/**
 * Validates and normalizes an optional public production site URL (VITE_SITE_URL).
 * Rejects non-HTTPS URLs, credentials, query/hash fragments, localhost, placeholder
 * domains, and temporary preview hostnames (e.g. Cloud Run / AI Studio *.run.app)
 * so preview origins can never accidentally become public canonical or sitemap URLs.
 */
const BLOCKED_HOST_SUFFIXES = [
  '.run.app',
  '.aistudio.google.com',
  '.local',
  '.localhost',
  '.example',
  '.invalid',
  '.test',
]

const BLOCKED_EXACT_HOSTS = new Set([
  'localhost',
  '127.0.0.1',
  '0.0.0.0',
  '[::1]',
  '::1',
  'example.com',
  'example.org',
  'example.net',
])

export function parseProductionSiteUrl(raw: string | undefined): string | null {
  const trimmed = raw?.trim()
  if (!trimmed) return null

  let parsed: URL
  try {
    parsed = new URL(trimmed)
  } catch {
    return null
  }

  if (parsed.protocol !== 'https:') return null
  if (parsed.username || parsed.password) return null
  if (parsed.search || parsed.hash) return null

  const host = parsed.hostname.toLowerCase()
  if (!host || !host.includes('.')) return null
  if (BLOCKED_EXACT_HOSTS.has(host)) return null
  if (BLOCKED_HOST_SUFFIXES.some((suffix) => host.endsWith(suffix))) return null

  const cleanPath = parsed.pathname.replace(/\/+$/, '')
  return `${parsed.origin}${cleanPath}`
}
