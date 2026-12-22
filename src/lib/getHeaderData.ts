import { cache } from 'react'

import dbConnect from '@/lib/ConnectDB'
import { VehicleModel } from '@Models/TankModel'
import type { ITankData } from '@/types/VehicleDetails/Vehicle'

type HeaderBase = Pick<ITankData, 'id' | 'xmlId' | 'name' | 'type' | 'tier' | 'nation' | 'tags' | 'mechanics'>

type HeaderWithDetails = HeaderBase & {
   tankDetails: ITankData['tankDetails']
}

type HeaderWithoutDetails = HeaderBase & {
   tankDetails?: never
}

export type HeaderData = HeaderWithDetails | HeaderWithoutDetails

const BASE_FIELDS = ['id', 'xmlId', 'name', 'type', 'tier', 'nation', 'tags', 'mechanics']

async function getHeaderData(tank_name: string, tank_id: string): Promise<HeaderData | null | undefined> {
   try {
      await dbConnect()
      if (tank_id === 'null') {
         return await VehicleModel.findOne({
            xmlId: tank_name,
         })
            .select(BASE_FIELDS)
            .lean<HeaderWithoutDetails>()
      }
      return await VehicleModel.findOne({
         id: Number(tank_id),
         xmlId: tank_name,
      })
         .select([
            ...BASE_FIELDS,
            'tankDetails.name',
            'tankDetails.short_name',
            'tankDetails.images',
            'tankDetails.description',
            // Needed to work out the vehicle's category (tech tree / premium / collector) for SEO
            'tankDetails.is_premium',
            'tankDetails.is_gift',
            'tankDetails.prices_xp',
         ])
         .lean<HeaderWithDetails>()
   } catch (error) {
      console.log(error)
   }
}

/**
 * Cached per request: the vehicle layout's Header, generateMetadata and the pages
 * all call it, and the database is queried only once.
 */
export default cache(getHeaderData)
