import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { getVehicleDetails } from '@/lib/queries/vehicles'
import { getT11ModificationTree } from '@/lib/queries/t11Modifications'
import getHeaderData from '@/lib/getHeaderData'
import { pageMetadata, vehicleDisplayName, vehicleImage, vehiclePath, vehicleSummary } from '@/lib/seo'

import VehicleJsonLd from '@/VehicleDetails/VehicleJsonLd'
import ModuleSelect from '@/VehicleDetails/Modules/ModuleSelect/ModuleSelect'
import DetailsTable from '@/VehicleDetails/Modules/DetailsTable/DetailsTable'

import VehicleContextProvider from '@/VehicleContext/VehicleContext'
import DeviceContextProvider from '@/VehicleContext/DevicesContext/DeviceContext'
import CrewContextProvider from '@/VehicleContext/CrewContext/CrewContext'
import FieldModificationContextProvider from '@/VehicleContext/FieldModificationContext/FieldModificationContext'
import T11ModificationContextProvider from '@/VehicleContext/T11ModificationContext/T11ModificationContext'

// @next-codemod-ignore Cache Components adoption: this segment temporarily allows blocking.
// Remove this opt-out after verifying the segment passes validation without it.
// See: https://nextjs.org/docs/app/guides/migrating-to-cache-components
export const instant = false;

type Params = Promise<{ tank_id: string; tank_name: string }>

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
   const { tank_id, tank_name } = await params
   // Cached: the layout's Header runs the same query
   const vehicle = await getHeaderData(tank_name, tank_id)
   if (!vehicle) notFound()

   const name = vehicleDisplayName(vehicle)
   const summary = vehicleSummary(vehicle)
   return pageMetadata({
      title: `${name} – ${summary} Stats & Modules`,
      description: `${name} (${summary}) stats from the game files: penetration, damage, armor, mobility, view range and camo for every module, crew skill and equipment.`,
      path: vehiclePath(vehicle, 'modules'),
      image: vehicleImage(vehicle),
   })
}

// Big tank image: Vehicle tag: "tag": "G89_Leopard1" -> .toLocaleLowerCase() method needed
// https://eu-wotp.wgcdn.co/dcont/tankopedia_images/g89_leopard1/g89_leopard1_image.png

export default async function page({ params }: { params: Params }) {
   const { tank_id, tank_name } = await params
   const tankStats = await getVehicleDetails(tank_id, tank_name)
   if (!tankStats) notFound()

   const upgradeTree = tankStats.tier === 11 ? await getT11ModificationTree(tankStats.xmlId) : null

   return (
      <>
         <VehicleJsonLd tank_id={tank_id} tank_name={tank_name} tab='modules' />
         <VehicleContextProvider tankDetails={tankStats}>
            <DeviceContextProvider>
               <CrewContextProvider crewMembers={tankStats.crew}>
                  <FieldModificationContextProvider>
                     <T11ModificationContextProvider tree={upgradeTree}>
                        <section
                           className={`
                  flex w-full min-h-screen flex-col gap-0 p-2 xl:flex-row xl:gap-5
                  xl:justify-between bg-neutral-900 rounded-lg xl:p-3
                  `}
                        >
                           <ModuleSelect />
                           <DetailsTable />
                        </section>
                     </T11ModificationContextProvider>
                  </FieldModificationContextProvider>
               </CrewContextProvider>
            </DeviceContextProvider>
         </VehicleContextProvider>
      </>
   )
}
