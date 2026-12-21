import type { Metadata } from 'next'
import dynamic from 'next/dynamic'
import { notFound } from 'next/navigation'

import returnVehicles from '@/lib/getVehicles'
import { isNation, listingMetadata } from '@/lib/seo'

import OrderContextProvider from '@/componentsVehiclesTable/Context/OrderContext'

const VehiclesTable = dynamic(() => import('@/componentsVehiclesTable/VehiclesTable'))

type Props = {
   params: Promise<{ nation: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
   const { nation } = await params
   if (!isNation(nation)) notFound()
   return listingMetadata('other', nation)
}

export default async function page({ params }: Props) {
   const { nation } = await params
   if (!isNation(nation)) notFound()
   const allSupertestVehicles = await returnVehicles(nation, 'other')

   return (
      <OrderContextProvider>
         <VehiclesTable allVehicles={allSupertestVehicles} />
      </OrderContextProvider>
   )
}
