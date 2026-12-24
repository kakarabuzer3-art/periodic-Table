/// <reference types="vitest/config" />
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import { parseProductionSiteUrl } from './src/lib/siteUrl.ts'

interface BuildElementRecord {
  number: number
  symbol: string
  name: string
  period: number
  group: number | null
  block: string
  category: string
  atomicMass:
    | { kind: 'standard'; value: number; uncertainty: number }
    | { kind: 'interval'; value: number; lower: number; upper: number }
    | { kind: 'massNumber'; value: number }
  phase: string | null
  electronConfigurationShort: string
  meltingPointK: number | null
  boilingPointK: number | null
}

const EXACT_HOSTNAME = /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)*$/i

const allowedHosts = [
  'localhost',
  '127.0.0.1',
  'ais-dev-yhix4ndkkxstarhs3utynx-922475401833.asia-northeast1.run.app',
]

const extraPreviewHost = process.env.PREVIEW_ALLOWED_HOST?.trim()
if (extraPreviewHost && EXACT_HOSTNAME.test(extraPreviewHost) && !allowedHosts.includes(extraPreviewHost)) {
  allowedHosts.push(extraPreviewHost)
}

function escapeXml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

function escapeHtml(value: string): string {
  return escapeXml(value).replace(/'/g, '&#39;')
}

function formatElementWeightText(m: BuildElementRecord['atomicMass']): string {
  if (m.kind === 'massNumber') return `[${m.value}] (mass number)`
  if (m.kind === 'interval') return `[${m.lower}, ${m.upper}] u (conventional ${m.value} u)`
  return `${m.value} u (± ${m.uncertainty})`
}

function buildElementSsgHtml(
  templateHtml: string,
  el: BuildElementRecord,
  siteUrl: string | null,
): string {
  const slug = el.name.toLowerCase()
  const title = `${el.name} (${el.symbol}, Z=${el.number}) — Atomic Weight, Isotopes & 3D Atom`
  const weightText = formatElementWeightText(el.atomicMass)
  const desc = `${el.name} (${el.symbol}, atomic number ${el.number}): CIAAW 2024 atomic weight ${weightText}, configuration ${el.electronConfigurationShort}, block ${el.block}, period ${el.period}. Interactive 3D shells, quantum orbitals & isotopes.`
  const pageUrl = siteUrl ? `${siteUrl}/elements/${slug}/` : null
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'DefinedTerm',
        name: `${el.name} (${el.symbol})`,
        termCode: el.symbol,
        description: desc,
        inDefinedTermSet: {
          '@type': 'DefinedTermSet',
          name: 'Periodic Table of the Elements (IUPAC 118)',
          ...(siteUrl ? { url: `${siteUrl}/` } : {}),
        },
        ...(pageUrl ? { url: pageUrl } : {}),
      },
      ...(pageUrl && siteUrl
        ? [
            {
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Periodic Table', item: `${siteUrl}/` },
                { '@type': 'ListItem', position: 2, name: el.name, item: pageUrl },
              ],
            },
          ]
        : []),
    ],
  }

  let html = templateHtml
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(title)}</title>`)
    .replace(
      /<meta\s+name="description"\s+content="[^"]*"\s*\/>/,
      `<meta name="description" content="${escapeHtml(desc)}" />`,
    )
    .replace(
      /<meta\s+property="og:title"\s+content="[^"]*"\s*\/>/,
      `<meta property="og:title" content="${escapeHtml(title)}" />`,
    )
    .replace(
      /<meta\s+property="og:description"\s+content="[^"]*"\s*\/>/,
      `<meta property="og:description" content="${escapeHtml(desc)}" />`,
    )
    .replace(
      /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/>/,
      `<meta name="twitter:title" content="${escapeHtml(title)}" />`,
    )
    .replace(
      /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/>/,
      `<meta name="twitter:description" content="${escapeHtml(desc)}" />`,
    )
    .replace(
      /<script type="application\/ld\+json">[\s\S]*?<\/script>/,
      `<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>`,
    )

  if (pageUrl) {
    html = html
      .replace(/<link rel="canonical" href="[^"]*"\s*\/>/, `<link rel="canonical" href="${escapeHtml(pageUrl)}" />`)
      .replace(/<meta property="og:url" content="[^"]*"\s*\/>/, `<meta property="og:url" content="${escapeHtml(pageUrl)}" />`)
  }

  const prerenderBody =
    `<div id="root"><main style="max-width:760px;margin:2rem auto;padding:1rem;font-family:system-ui,sans-serif;color:#eef3fb">` +
    `<h1>${escapeHtml(el.name)} (${escapeHtml(el.symbol)}) &mdash; Atomic Number ${el.number}</h1>` +
    `<p>${escapeHtml(desc)}</p>` +
    `<ul>` +
    `<li>Atomic weight (CIAAW 2024): ${escapeHtml(weightText)}</li>` +
    `<li>Electron configuration: ${escapeHtml(el.electronConfigurationShort)}</li>` +
    `<li>Period ${el.period}, ${el.group !== null ? `Group ${el.group}` : 'f-block'}, ${escapeHtml(el.block)}-block</li>` +
    `${el.phase ? `<li>Phase at 298 K: ${escapeHtml(el.phase)}</li>` : ''}` +
    `${el.meltingPointK !== null ? `<li>Melting point: ${el.meltingPointK} K</li>` : ''}` +
    `${el.boilingPointK !== null ? `<li>Boiling point: ${el.boilingPointK} K</li>` : ''}` +
    `</ul>` +
    `<p><a href="/">Back to full Periodic Table</a> &middot; &copy; CIAAW 2024 / IUPAC</p>` +
    `</main></div>`

  return html.replace('<div id="root"></div>', prerenderBody)
}

/**
 * Generates deployment-safe SEO metadata, 118 SSG element landing pages, robots.txt, and sitemap.xml strictly from a validated
 * HTTPS site URL (VITE_SITE_URL, or the production alias on Vercel production builds — see resolveSiteUrl).
 * When no site URL resolves (e.g. preview builds), emits noindex/nofollow + Disallow: / and omits
 * canonical/sitemap to prevent indexing preview URLs.
 */
/**
 * v7: the production site URL. VITE_SITE_URL wins when it is set to a valid HTTPS
 * origin. When it is unset (the live Vercel project has no such env var) and this is
 * a Vercel PRODUCTION build, fall back to the known production alias so robots.txt
 * (Allow), sitemap.xml and canonical URLs are always emitted on production. Preview
 * builds still get Disallow: / so preview URLs are never indexed.
 */
const PRODUCTION_ALIAS = 'https://periodic-table-eta-lac.vercel.app'

function resolveSiteUrl(): string | null {
  return (
    parseProductionSiteUrl(process.env.VITE_SITE_URL) ??
    (process.env.VERCEL_ENV === 'production' ? PRODUCTION_ALIAS : null)
  )
}

function seoSiteUrlPlugin(): Plugin {
  const siteUrl = resolveSiteUrl()
  const canonicalUrl = siteUrl ? `${siteUrl}/` : null
  let resolvedOutDir = 'dist'

  return {
    name: 'periodic-table-seo-site-url',
    configResolved(config) {
      resolvedOutDir = path.resolve(config.root, config.build.outDir)
    },
    transformIndexHtml(html) {
      if (!siteUrl || !canonicalUrl) {
        // Preview/local build: never indexable, matching robots.txt Disallow.
        return html.replace(
          /<meta name="robots" content="[^"]*"\s*\/>/,
          '<meta name="robots" content="noindex, nofollow" />',
        )
      }

      const ogImageUrl = `${siteUrl}/og-image.png`
      const next = html
        .replace(
          /<meta name="robots" content="[^"]*"\s*\/>/,
          `<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />\n    <link rel="canonical" href="${canonicalUrl}" />`,
        )
        .replace(
          /<meta property="og:type" content="website"\s*\/>/,
          `<meta property="og:type" content="website" />\n    <meta property="og:url" content="${canonicalUrl}" />`,
        )
        .replace(/<meta property="og:image" content="\/og-image\.png"\s*\/>/, `<meta property="og:image" content="${ogImageUrl}" />`)
        .replace(/<meta name="twitter:image" content="\/og-image\.png"\s*\/>/, `<meta name="twitter:image" content="${ogImageUrl}" />`)
        .replace(
          /"@type": "WebApplication",/,
          `"@type": "WebApplication",\n        "url": "${canonicalUrl}",`,
        )
      return next
    },
    generateBundle() {
      const elementsJson = JSON.parse(readFileSync(new URL('./src/data/elements.json', import.meta.url), 'utf8')) as {
        elements: BuildElementRecord[]
      }

      if (siteUrl && canonicalUrl) {
        const elementUrls = elementsJson.elements
          .map(
            (el) =>
              `  <url>\n` +
              `    <loc>${escapeXml(`${siteUrl}/elements/${el.name.toLowerCase()}/`)}</loc>\n` +
              `    <changefreq>monthly</changefreq>\n` +
              `    <priority>0.8</priority>\n` +
              `  </url>\n`,
          )
          .join('')
        this.emitFile({
          type: 'asset',
          fileName: 'robots.txt',
          source: `User-agent: *\nAllow: /\nSitemap: ${siteUrl}/sitemap.xml\n`,
        })
        this.emitFile({
          type: 'asset',
          fileName: 'sitemap.xml',
          source:
            `<?xml version="1.0" encoding="UTF-8"?>\n` +
            `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
            `  <url>\n` +
            `    <loc>${escapeXml(canonicalUrl)}</loc>\n` +
            `    <changefreq>monthly</changefreq>\n` +
            `    <priority>1.0</priority>\n` +
            `  </url>\n` +
            elementUrls +
            `</urlset>\n`,
        })
      } else {
        this.emitFile({
          type: 'asset',
          fileName: 'robots.txt',
          source:
            `# Indexing is disabled until VITE_SITE_URL is configured to a valid HTTPS production origin.\n` +
            `User-agent: *\n` +
            `Disallow: /\n`,
        })
      }
    },
    closeBundle() {
      const indexPath = path.join(resolvedOutDir, 'index.html')
      if (!existsSync(indexPath)) return
      const templateHtml = readFileSync(indexPath, 'utf8')
      const elementsJson = JSON.parse(readFileSync(new URL('./src/data/elements.json', import.meta.url), 'utf8')) as {
        elements: BuildElementRecord[]
      }
      for (const el of elementsJson.elements) {
        const slug = el.name.toLowerCase()
        const outDir = path.join(resolvedOutDir, 'elements', slug)
        mkdirSync(outDir, { recursive: true })
        writeFileSync(path.join(outDir, 'index.html'), buildElementSsgHtml(templateHtml, el, siteUrl), 'utf8')
      }
    },
  }
}

export default defineConfig(({ command }) => {
  if (command === 'build' && process.env.NODE_ENV !== 'production') {
    process.env.NODE_ENV = 'production'
  }

  return {
    plugins: [react(), tailwindcss(), seoSiteUrlPlugin()],
    build: {
      rolldownOptions: {
        output: {
          codeSplitting: {
            groups: [
              { name: 'vendor-react', test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/, priority: 30 },
              { name: 'vendor-zod', test: /node_modules[\\/]zod[\\/]/, priority: 25 },
              { name: 'elements-data', test: /src[\\/]data[\\/]elements\.json$/, priority: 25 },
              { name: 'vendor-three', test: /node_modules[\\/]three[\\/]/, priority: 20 },
              {
                name: 'vendor-r3f',
                test: /node_modules[\\/](@react-three|react-reconciler|zustand|its-fine|react-use-measure|use-sync-external-store|suspend-react)[\\/]/,
                priority: 20,
              },
            ],
          },
        },
      },
    },
    server: {
      host: '0.0.0.0',
      port: 3000,
      allowedHosts,
      hmr: process.env.DISABLE_HMR !== 'true',
    },
    test: {
      environment: 'jsdom',
      testTimeout: 20_000,
      hookTimeout: 20_000,
      globals: false,
      setupFiles: ['./src/test/setup.ts'],
      include: ['src/**/*.test.{ts,tsx}', 'scripts/**/*.test.ts'],
      css: false,
    },
  }
})
