import type { MetadataRoute } from 'next'
import { io } from 'next/cache'
import type { ITankData } from '@/types/VehicleDetails/Vehicle'
import type { VehicleCategory } from '@/lib/queries/vehicles'

import dbConnect from '@/lib/ConnectDB'
import { VehicleModel } from '@Models/TankModel'
import { SITE_URL, hasWargamingId, nationAdjectives, vehiclePath } from '@/lib/seo'

const CATEGORIES: VehicleCategory[] = ['techtree', 'premium', 'collectors', 'other']

/**
 * Every vehicle's tabs. Uses the same rules as the pages' noindex:
 * Marks of Excellence and Mastery need a Wargaming id, and Marks of Excellence start at Tier V.
 */
async function getVehiclePages(): Promise<MetadataRoute.Sitemap> {
   try {
      await dbConnect()
      const vehicles = await VehicleModel.find({})
         .select(['id', 'xmlId', 'tier'])
         .lean<Pick<ITankData, 'id' | 'xmlId' | 'tier'>[]>()

      return vehicles.flatMap((vehicle) => {
         const pages: MetadataRoute.Sitemap = [
            {
               url: `${SITE_URL}${vehiclePath(vehicle, 'modules')}`,
               changeFrequency: 'monthly',
               priority: 0.7,
            },
         ]
         if (hasWargamingId(vehicle)) {
            if (vehicle.tier >= 5)
               pages.push({
                  url: `${SITE_URL}${vehiclePath(vehicle, 'gunmarks')}`,
                  changeFrequency: 'daily',
                  priority: 0.6,
               })
            pages.push({
               url: `${SITE_URL}${vehiclePath(vehicle, 'mastery')}`,
               changeFrequency: 'daily',
               priority: 0.5,
            })
         }
         return pages
      })
   } catch (error) {
      // Still serve the static part of the sitemap if the database is unreachable
      console.error(error)
      return []
   }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
   // Generated on every request: the database is not available during the Docker build,
   // so a build-time sitemap would list no vehicles. Only crawlers request it, and the query is small.
   await io()

   const nationPages = CATEGORIES.flatMap((category) =>
      Object.keys(nationAdjectives).map((nation) => ({
         url: `${SITE_URL}/vehicles/${category}/${nation}`,
         changeFrequency: 'weekly' as const,
         priority: category === 'techtree' ? 0.8 : 0.6,
      })),
   )

   return [
      { url: SITE_URL, changeFrequency: 'weekly', priority: 1 },
      { url: `${SITE_URL}/about`, changeFrequency: 'monthly', priority: 0.3 },
      ...nationPages,
      ...(await getVehiclePages()),
   ]
}
