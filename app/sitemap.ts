import type { MetadataRoute } from 'next'
import { flagSources } from '@/Base/FlagLinks/FlagLinks'

const BASE_URL = 'https://tankindex.eu'
const CATEGORIES = ['techtree', 'premium', 'collectors', 'other']

// Static pages + every nation listing. Vehicle detail pages are reached from these through links.
export default function sitemap(): MetadataRoute.Sitemap {
   const nationPages = CATEGORIES.flatMap((category) =>
      Object.keys(flagSources).map((nation) => ({
         url: `${BASE_URL}/vehicles/${category}/${nation}`,
         changeFrequency: 'weekly' as const,
         priority: category === 'techtree' ? 0.8 : 0.6,
      })),
   )

   return [
      { url: BASE_URL, changeFrequency: 'weekly', priority: 1 },
      { url: `${BASE_URL}/about`, changeFrequency: 'monthly', priority: 0.3 },
      ...nationPages,
   ]
}
