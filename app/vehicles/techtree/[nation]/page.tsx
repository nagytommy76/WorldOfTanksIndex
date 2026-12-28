import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import returnVehicles from '@/lib/getVehicles'
import { isNation, listingMetadata } from '@/lib/seo'

import VehiclesTable from '@/componentsVehiclesTable/VehiclesTable'
import OrderContextProvider from '@/componentsVehiclesTable/Context/OrderContext'

// @next-codemod-ignore Cache Components adoption: this segment temporarily allows blocking.
// Remove this opt-out after verifying the segment passes validation without it.
// See: https://nextjs.org/docs/app/guides/migrating-to-cache-components
export const instant = false;

type Props = {
   params: Promise<{ nation: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
   const { nation } = await params
   if (!isNation(nation)) notFound()
   return listingMetadata('techtree', nation)
}

export default async function page({ params }: Props) {
   const { nation } = await params
   if (!isNation(nation)) notFound()
   const allTechTreeVehicles = await returnVehicles(nation)
   return (
      <OrderContextProvider>
         <VehiclesTable allVehicles={allTechTreeVehicles} />
      </OrderContextProvider>
   )
}
