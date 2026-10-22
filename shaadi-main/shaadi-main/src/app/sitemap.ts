import type { MetadataRoute } from 'next'
import { SITE } from '@/lib/site'

const PUBLIC_PAGES = ['', '/contact', '/signin', '/privacy', '/terms', '/refunds', '/cookies']

export default function sitemap(): MetadataRoute.Sitemap {
  return PUBLIC_PAGES.map((path) => ({
    url: `${SITE.url}${path}`,
    changeFrequency: path === '' ? 'weekly' : 'yearly',
    priority: path === '' ? 1 : 0.5,
  }))
}
