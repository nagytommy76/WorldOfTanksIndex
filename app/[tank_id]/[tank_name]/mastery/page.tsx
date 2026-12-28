import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import type { Params } from '@/types/types'
import type { IMastery } from '@/types/MOE/moeTypes'

import getPoliroid from '@/lib/getPoliroid'
import getHeaderData from '@/lib/getHeaderData'
import {
   formatNumber,
   pageMetadata,
   vehicleDisplayName,
   vehicleImage,
   vehiclePath,
   vehicleSummary,
} from '@/lib/seo'

import Mastery from '@/components/Mastery/Mastery'
import NoChartData from '@/Base/LineChart/Includes/NoChartData'
import VehicleJsonLd from '@/VehicleDetails/VehicleJsonLd'

// @next-codemod-ignore Cache Components adoption: this segment temporarily allows blocking.
// Remove this opt-out after verifying the segment passes validation without it.
// See: https://nextjs.org/docs/app/guides/migrating-to-cache-components
export const instant = false;

/**
 * Newest day first, or undefined when Poliroid has no data (e.g. no Wargaming id).
 * generateMetadata and the page both call it: Next.js runs the GET fetch only once per request.
 */
async function getMastery(tank_id: string): Promise<IMastery[] | undefined> {
   if (tank_id === 'null') return undefined
   const mastery = (await getPoliroid(Number(tank_id), 'mastery')) as IMastery[] | undefined
   return mastery?.length ? mastery : undefined
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
   const { tank_id, tank_name } = await params
   const [vehicle, mastery] = await Promise.all([getHeaderData(tank_name, tank_id), getMastery(tank_id)])
   if (!vehicle) notFound()

   const name = vehicleDisplayName(vehicle)
   // [3rd Class, 2nd Class, 1st Class, Ace Tanker]
   const latest = mastery?.[0]?.mastery
   return pageMetadata({
      title: `${name} Mastery Badge (Ace Tanker) XP Requirements`,
      description: latest
         ? `Base XP needed for ${name} Mastery Badges on EU: Ace Tanker ${formatNumber(latest[3])}, 1st Class ${formatNumber(latest[2])}, 2nd Class ${formatNumber(latest[1])}, 3rd Class ${formatNumber(latest[0])}. Daily history for EU, NA and Asia.`
         : `Ace Tanker and Mastery Badge experience requirements for the ${name} (${vehicleSummary(vehicle)}) on the EU, NA and Asia servers.`,
      path: vehiclePath(vehicle, 'mastery'),
      image: vehicleImage(vehicle),
      // Nothing to show: keep the empty page out of search results
      noindex: !latest,
   })
}

export default async function page({ params }: { params: Params }) {
   const { tank_id, tank_name } = await params
   const [vehicle, mastery] = await Promise.all([getHeaderData(tank_name, tank_id), getMastery(tank_id)])
   if (!vehicle) notFound()

   return (
      <>
         <VehicleJsonLd tank_id={tank_id} tank_name={tank_name} tab='mastery' />
         {mastery ? (
            <Mastery mastery={mastery} />
         ) : (
            <NoChartData>There is no Mastery Badge data for the {vehicleDisplayName(vehicle)}</NoChartData>
         )}
      </>
   )
}
