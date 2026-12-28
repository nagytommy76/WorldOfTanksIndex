import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import type { IMoe } from '@/types/MOE/moeTypes'
import type { Params } from '@/types/types'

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

import Moe from '@/components/Moe/Moe'
import NoChartData from '@/Base/LineChart/Includes/NoChartData'
import VehicleJsonLd from '@/VehicleDetails/VehicleJsonLd'

// @next-codemod-ignore Cache Components adoption: this segment temporarily allows blocking.
// Remove this opt-out after verifying the segment passes validation without it.
// See: https://nextjs.org/docs/app/guides/migrating-to-cache-components
export const instant = false;

/**
 * Newest day first, or undefined when Poliroid has no data (below Tier V, or no Wargaming id).
 * generateMetadata and the page both call it: Next.js runs the GET fetch only once per request.
 */
async function getMarks(tank_id: string): Promise<IMoe[] | undefined> {
   if (tank_id === 'null') return undefined
   const marks = (await getPoliroid(Number(tank_id), 'gunmarks')) as IMoe[] | undefined
   return marks?.length ? marks : undefined
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
   const { tank_id, tank_name } = await params
   const [vehicle, marks] = await Promise.all([getHeaderData(tank_name, tank_id), getMarks(tank_id)])
   if (!vehicle) notFound()

   const name = vehicleDisplayName(vehicle)
   const latest = marks?.[0]?.marks
   return pageMetadata({
      title: `${name} Marks of Excellence (MoE) Requirements`,
      description: latest
         ? `Combined damage needed for ${name} Marks of Excellence on EU: 1 mark (65%) ${formatNumber(latest[65])}, 2 marks (85%) ${formatNumber(latest[85])}, 3 marks (95%) ${formatNumber(latest[95])}. Daily history for EU, NA and Asia.`
         : `Marks of Excellence damage requirements for the ${name} (${vehicleSummary(vehicle)}) on the EU, NA and Asia servers.`,
      path: vehiclePath(vehicle, 'gunmarks'),
      image: vehicleImage(vehicle),
      // Nothing to show: keep the empty page out of search results
      noindex: !latest,
   })
}

export default async function page({ params }: { params: Params }) {
   const { tank_id, tank_name } = await params
   const [vehicle, marksOfExcellence] = await Promise.all([getHeaderData(tank_name, tank_id), getMarks(tank_id)])
   if (!vehicle) notFound()

   return (
      <>
         <VehicleJsonLd tank_id={tank_id} tank_name={tank_name} tab='gunmarks' />
         {marksOfExcellence ? (
            <Moe marksOfExcellence={marksOfExcellence} />
         ) : (
            <NoChartData>
               {vehicleDisplayName(vehicle)} has no marks of excellence, only above Tier V
            </NoChartData>
         )}
      </>
   )
}
