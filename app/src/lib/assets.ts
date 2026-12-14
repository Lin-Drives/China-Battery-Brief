declare const __BUILD_ID__: string | undefined

const BUILD_VERSION =
  typeof __BUILD_ID__ === 'string' && __BUILD_ID__ ? __BUILD_ID__ : 'dev'

/**
 * Append a build version to cover/figure URLs. Browsers and the Cloudflare edge
 * both key their caches on the full URL, so replacing an image under the same
 * filename takes effect as soon as the rebuilt site is deployed.
 */
export function versionedAsset(
  url: string | null | undefined,
  version: string = BUILD_VERSION,
): string | undefined {
  if (!url) return undefined
  if (!url.startsWith('/figures/') && !url.startsWith('/cover-')) return url
  if (/[?&]v=/.test(url)) return url
  const sep = url.includes('?') ? '&' : '?'
  return `${url}${sep}v=${version}`
}
