import getHeaderData from '@/lib/getHeaderData'
import {
   SITE_URL,
   categoryNames,
   getVehicleCategory,
   nationAdjectives,
   vehicleDisplayName,
   vehiclePath,
   type VehicleTab,
} from '@/lib/seo'

import JsonLd from '@/Base/JsonLd'

const TAB_NAMES: Record<Exclude<VehicleTab, 'modules'>, string> = {
   gunmarks: 'Marks of Excellence',
   mastery: 'Mastery Badge',
}

/**
 * BreadcrumbList structured data, e.g. Home › German Tech Tree › Leopard 1 › Marks of Excellence.
 * Lets Google show this path instead of /5137/G89_Leopard1/gunmarks in search results.
 */
export default async function VehicleJsonLd({
   tank_id,
   tank_name,
   tab,
}: {
   tank_id: string
   tank_name: string
   tab: VehicleTab
}) {
   const vehicle = await getHeaderData(tank_name, tank_id)
   if (!vehicle) return null

   const category = getVehicleCategory(vehicle)
   const crumbs = [
      { name: 'Home', url: SITE_URL },
      {
         name: `${nationAdjectives[vehicle.nation] ?? vehicle.nation} ${categoryNames[category]}`,
         url: `${SITE_URL}/vehicles/${category}/${vehicle.nation}`,
      },
      { name: vehicleDisplayName(vehicle), url: `${SITE_URL}${vehiclePath(vehicle, 'modules')}` },
   ]
   if (tab !== 'modules') crumbs.push({ name: TAB_NAMES[tab], url: `${SITE_URL}${vehiclePath(vehicle, tab)}` })

   return (
      <JsonLd
         data={{
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: crumbs.map((crumb, index) => ({
               '@type': 'ListItem',
               position: index + 1,
               name: crumb.name,
               item: crumb.url,
            })),
         }}
      />
   )
}
